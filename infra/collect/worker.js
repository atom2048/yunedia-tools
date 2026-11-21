// Yunedia Tools analytics collector Worker.
// Design: docs/growth/ANALYTICS_PRIVACY.md §4.2 and §5.
// Always answers 204, validates against strict allowlists, folds events
// into daily aggregates in D1, and stores only a hashed episode key.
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

  const statements = validEvents.map(({ tool, event }) =>
    env.DB.prepare(DAILY_EVENTS_SQL).bind(
      day,
      tool,
      TOOL_APP[tool],
      event,
      locale,
      device,
    ),
  );

  const epHash = await sha256Hex(day + ep);
  const successful = validEvents.some(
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
