// Yunedia Tools analytics collector Worker.
// Design: docs/growth/ANALYTICS_PRIVACY.md §4.2 and §5.
// Always answers 204, validates against strict allowlists, folds events
// into daily aggregates in D1, and stores only a hashed episode key.
// Soft rate limits (§14 of the design doc) bound what one episode key
// or one tool dimension can store; they live in isolate memory only.
// Never reads the client IP or request.cf; never logs payloads or headers.

import { TOOL_APP } from "./tools.generated.js";

const MAX_BODY_BYTES = 4096;
const MAX_EVENTS = 20;

const EP_RE = /^[0-9a-f]{32}$/;
const TOOL_RE = /^[a-z0-9][a-z0-9-]{0,63}$/;
// Case-insensitive so that e.g. "JA" validates and canonicalises to "ja".
const LOCALE_RE = /^[a-z]{2,3}(-[A-Za-z]{2,8})?$/i;
const AUTOMATION_UA_RE = /yunedia-tools-[a-z-]+|Playwright/i;

const DEVICES = new Set(["mobile", "tablet", "desktop"]);
const EVENT_TYPES = new Set([
  "tool_started",
  "tool_completed",
  "tool_failed",
  "tool_cancelled",
]);

// The 12 site locales, in their canonical forms.
const SITE_LOCALES = [
  "en",
  "ja",
  "es",
  "fr",
  "de",
  "pt-BR",
  "ko",
  "zh-Hans",
  "zh-Hant",
  "hi",
  "ar",
  "id",
];
// Primary subtags that may be used on their own (aggregation fallback).
const PRIMARY_LOCALES = new Set([
  "en",
  "ja",
  "es",
  "fr",
  "de",
  "ko",
  "hi",
  "ar",
  "id",
]);

const DAILY_EVENTS_SQL =
  "INSERT INTO daily_events (day, tool, app, event, locale, device, count) VALUES (?, ?, ?, ?, ?, ?, 1) ON CONFLICT (day, tool, app, event, locale, device) DO UPDATE SET count = count + 1";
const EPISODE_DAYS_SQL =
  "INSERT INTO episode_days (day, ep_hash, successful) VALUES (?, ?, ?) ON CONFLICT (day, ep_hash) DO UPDATE SET successful = MAX(successful, excluded.successful)";
const PURGE_SQL = "DELETE FROM episode_days WHERE day < date('now')";

// ---------------------------------------------------------------------------
// Soft rate limits (ANALYTICS_PRIVACY.md §14). The collector never reads
// the client IP, so per-source limits are impossible by design; what can
// be bounded without storing anything new is the damage one episode key
// or one tool dimension can do to the aggregates and the D1 write quota:
//
// 1. Per (episode, tool) daily cap of 8 stored events. A real client
//    emits at most one tool_started per episode and tool (the tracker
//    latches it) plus one terminal event per operation, and flushes
//    immediately on a terminal event, so a legitimate page view stores
//    a handful of events per tool — 8 is four full started+terminal
//    operation pairs, well above the one operation a page view
//    normally runs. A replayed or looping envelope with a fixed
//    episode key stops inflating the counts once the budget is spent.
// 2. Per-tool surge cap of 600 stored events per minute. Legitimate
//    volume is a few hundred events per day across all 144 tools, so
//    this only clips flood traffic and bounds the D1 rows one tool
//    dimension can write per minute.
//
// Both budgets live only in this isolate's memory, keyed by the
// episode hash (which already embeds the UTC day, so budgets reset
// daily by construction). Nothing is persisted, nothing is logged, and
// no new identifier is derived or stored. They are best-effort per
// isolate, not a global guarantee: post-deployment measurement
// (2026-11-21) sent 36 identical envelopes over the real network and
// 35 were stored, because a low-traffic Worker's requests land on a
// fresh isolate almost every time. The isolate-independent guard is
// the dimension ceiling below; these two remain as a cheap first
// filter that does bind when traffic concentrates on warm isolates.
// An attacker who mints a fresh episode key per request is not
// stopped by either layer, and the Workers invocation itself is
// already spent when this code runs. Counts remain lower bounds, as
// §5 of the design doc states.
// ---------------------------------------------------------------------------
const EPISODE_TOOL_DAILY_CAP = 8;
const TOOL_MINUTE_CAP = 600;
const TOOL_MINUTE_WINDOW_MS = 60_000;
const EPISODE_BUDGET_MAX_KEYS = 4096;

let budgetDay = null;
const episodeToolCounts = new Map(); // epHash -> Map<tool, storedCount>
let surgeWindowStartMs = 0;
const toolMinuteCounts = new Map(); // tool -> storedCount in current window

function resetRateLimitStateIfNeeded(day, nowMs) {
  if (budgetDay !== day) {
    budgetDay = day;
    episodeToolCounts.clear();
  }
  if (nowMs - surgeWindowStartMs >= TOOL_MINUTE_WINDOW_MS) {
    surgeWindowStartMs = nowMs;
    toolMinuteCounts.clear();
  }
}

// Filters `events` down to those inside both budgets, charging the
// budgets for every event it lets through. Dropped events are silent,
// like every other rejection on this endpoint.
function applyRateLimits(epHash, events, day, nowMs) {
  resetRateLimitStateIfNeeded(day, nowMs);
  let perTool = episodeToolCounts.get(epHash);
  if (perTool === undefined) {
    if (episodeToolCounts.size >= EPISODE_BUDGET_MAX_KEYS) {
      // Bound memory: evict the oldest episode budget (Map iteration
      // order is insertion order).
      episodeToolCounts.delete(episodeToolCounts.keys().next().value);
    }
    perTool = new Map();
    episodeToolCounts.set(epHash, perTool);
  }
  const accepted = [];
  for (const { tool, event } of events) {
    const episodeUsed = perTool.get(tool) ?? 0;
    if (episodeUsed >= EPISODE_TOOL_DAILY_CAP) continue;
    const minuteUsed = toolMinuteCounts.get(tool) ?? 0;
    if (minuteUsed >= TOOL_MINUTE_CAP) continue;
    perTool.set(tool, episodeUsed + 1);
    toolMinuteCounts.set(tool, minuteUsed + 1);
    accepted.push({ tool, event });
  }
  return accepted;
}

/** Test hook: forget all in-memory rate-limit budgets. */
export function resetRateLimitState() {
  budgetDay = null;
  episodeToolCounts.clear();
  surgeWindowStartMs = 0;
  toolMinuteCounts.clear();
}

// ---------------------------------------------------------------------------
// Dimension ceiling (ANALYTICS_PRIVACY.md §14): the isolate-independent
// layer. Before writing, the collector reads today's stored count for
// each (tool, app, event, locale, device) dimension the envelope would
// increment and drops events whose dimension has already reached
// DIMENSION_DAILY_CAP. Legitimate volume for the hottest single
// dimension is at most a few hundred events per day at the current
// scale (~100 visitors/day across the whole platform), so 1,000 is an
// order of magnitude of headroom, while a replayed envelope or a flood
// aimed at one dimension stops adding counts — and D1 write rows —
// once the ceiling is hit. The read is one indexed SELECT per envelope
// against the primary key. Concurrent envelopes can both pass the
// check just below the ceiling, so the cap is soft by a few events;
// it is a bound on damage, not an exact quota.
// ---------------------------------------------------------------------------
const DIMENSION_DAILY_CAP = 1000;
const DIMENSION_COUNT_SQL_HEAD =
  "SELECT tool, app, event, locale, device, count FROM daily_events WHERE ";
const DIMENSION_CLAUSE =
  "(day = ? AND tool = ? AND app = ? AND event = ? AND locale = ? AND device = ?)";

function dimensionKey({ tool, app, event, locale, device }) {
  return [tool, app, event, locale, device].join("\0");
}

async function applyDimensionCeiling(db, day, events, locale, device) {
  const distinct = new Map();
  for (const { tool, event } of events) {
    const dim = { tool, app: TOOL_APP[tool], event, locale, device };
    distinct.set(dimensionKey(dim), dim);
  }
  const dims = [...distinct.values()];
  const sql =
    DIMENSION_COUNT_SQL_HEAD +
    dims.map(() => DIMENSION_CLAUSE).join(" OR ");
  const params = [];
  for (const dim of dims) {
    params.push(day, dim.tool, dim.app, dim.event, dim.locale, dim.device);
  }
  const { results } = await db.prepare(sql).bind(...params).all();
  const storedCounts = new Map();
  for (const row of results ?? []) {
    storedCounts.set(dimensionKey(row), row.count);
  }
  const accepted = [];
  for (const { tool, event } of events) {
    const key = dimensionKey({
      tool,
      app: TOOL_APP[tool],
      event,
      locale,
      device,
    });
    const projected = storedCounts.get(key) ?? 0;
    if (projected >= DIMENSION_DAILY_CAP) continue;
    storedCounts.set(key, projected + 1);
    accepted.push({ tool, event });
  }
  return accepted;
}

function canonicaliseLocale(locale) {
  for (const siteLocale of SITE_LOCALES) {
    if (locale.toLowerCase() === siteLocale.toLowerCase()) {
      return siteLocale;
    }
  }
  const primary = locale.split("-")[0].toLowerCase();
  if (PRIMARY_LOCALES.has(primary)) {
    return primary;
  }
  return null;
}

async function sha256Hex(text) {
  const digest = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(text),
  );
  let hex = "";
  for (const byte of new Uint8Array(digest)) {
    hex += byte.toString(16).padStart(2, "0");
  }
  return hex;
}

async function processRequest(request, env) {
  if (request.method !== "POST") return;

  let url;
  try {
    url = new URL(request.url);
  } catch {
    return;
  }
  if (url.pathname !== "/e") return;

  const contentType = request.headers.get("content-type");
  if (!contentType || !contentType.toLowerCase().startsWith("text/plain")) {
    return;
  }

  const userAgent = request.headers.get("user-agent") || "";
  if (AUTOMATION_UA_RE.test(userAgent)) return;

  const contentLength = request.headers.get("content-length");
  if (contentLength !== null) {
    const declared = Number(contentLength);
    if (Number.isFinite(declared) && declared > MAX_BODY_BYTES) return;
  }

  // Read only after the content-length check above; the actual body is
  // still size-checked below, so a lying or absent header cannot force
  // an oversized payload through.
  const body = await request.text();
  if (body.length > MAX_BODY_BYTES) return;
  if (new TextEncoder().encode(body).length > MAX_BODY_BYTES) return;

  let envelope;
  try {
    envelope = JSON.parse(body);
  } catch {
    return;
  }

  if (
    envelope === null ||
    typeof envelope !== "object" ||
    Array.isArray(envelope)
  ) {
    return;
  }
  if (envelope.v !== 1) return;

  const ep = envelope.ep;
  if (typeof ep !== "string" || !EP_RE.test(ep)) return;

  if (!DEVICES.has(envelope.device)) return;
  const device = envelope.device;

  if (typeof envelope.locale !== "string" || !LOCALE_RE.test(envelope.locale)) {
    return;
  }
  const locale = canonicaliseLocale(envelope.locale);
  if (locale === null) return;

  if (!Array.isArray(envelope.events)) return;

  const validEvents = [];
  for (const entry of envelope.events.slice(0, MAX_EVENTS)) {
    if (entry === null || typeof entry !== "object" || Array.isArray(entry)) {
      continue;
    }
    const tool = entry.tool;
    const event = entry.event;
    if (typeof tool !== "string" || !TOOL_RE.test(tool)) continue;
    if (!Object.prototype.hasOwnProperty.call(TOOL_APP, tool)) continue;
    if (!EVENT_TYPES.has(event)) continue;
    validEvents.push({ tool, event });
  }
  if (validEvents.length === 0) return;

  if (!env || !env.DB) return;

  const day = new Date().toISOString().slice(0, 10);
  const epHash = await sha256Hex(day + ep);

  const acceptedEvents = applyRateLimits(
    epHash,
    validEvents,
    day,
    Date.now(),
  );
  if (acceptedEvents.length === 0) return;

  const withinCeiling = await applyDimensionCeiling(
    env.DB,
    day,
    acceptedEvents,
    locale,
    device,
  );
  if (withinCeiling.length === 0) return;

  const statements = withinCeiling.map(({ tool, event }) =>
    env.DB.prepare(DAILY_EVENTS_SQL).bind(
      day,
      tool,
      TOOL_APP[tool],
      event,
      locale,
      device,
    ),
  );

  const successful = withinCeiling.some(
    ({ event }) => event === "tool_completed",
  )
    ? 1
    : 0;
  statements.push(
    env.DB.prepare(EPISODE_DAYS_SQL).bind(day, epHash, successful),
  );

  await env.DB.batch(statements);
}

async function handleFetch(request, env) {
  try {
    await processRequest(request, env);
  } catch {
    // Drop silently: the endpoint offers no oracle.
  }
  return new Response(null, { status: 204 });
}

async function handleScheduled(env, ctx) {
  try {
    if (!env || !env.DB) return;
    const promise = Promise.resolve(env.DB.prepare(PURGE_SQL).run());
    // Receipt-day stamping makes cross-day dedup unnecessary, so deleting
    // every row stamped before today bounds retention to under ~25 hours,
    // inside the 48-hour limit.
    if (ctx && typeof ctx.waitUntil === "function") {
      ctx.waitUntil(promise);
    }
    await promise;
  } catch {
    // Purge failures are silent here; the next scheduled run retries.
  }
}

export default {
  fetch: handleFetch,
  scheduled(event, env, ctx) {
    return handleScheduled(env, ctx);
  },
};
