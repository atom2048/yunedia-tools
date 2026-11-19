/**
 * Privacy-preserving product analytics (6.0 Phase G1).
 *
 * The client half of the measurement contract in
 * `docs/growth/METRICS_DEFINITIONS.md` and
 * `docs/growth/ANALYTICS_PRIVACY.md`. It exists to count
 * Successful Tool Sessions and the Tool Completion Rate without
 * collecting anything about the user or their work:
 *
 * - The payload is a closed allowlist — tool id, event type,
 *   locale, coarse device class, and an ephemeral per-episode
 *   random key. There is no parameter, field or code path that
 *   could carry input text, a file name, a QR payload, a
 *   password or any other user content; the API surface simply
 *   has no slot for it.
 * - The episode key is generated in memory at page load, kept
 *   only in memory, and sent only to the first-party collector.
 *   It identifies one page view (the unit the North Star
 *   counts), never a person or a device, and the collector
 *   stores only its hash, purged within 48 hours.
 * - Nothing is sent unless the page itself opted in: the
 *   BaseLayout emits `window.__YT_ANALYTICS__ = { endpoint }`
 *   only for builds made with PUBLIC_ANALYTICS_ENABLED=true and
 *   a PUBLIC_ANALYTICS_ENDPOINT. Every other build — including
 *   production until the operator approves the collector — is a
 *   permanent no-op.
 * - Automation never emits: `navigator.webdriver` and the
 *   project's own check-script user agents are filtered here,
 *   per METRICS_DEFINITIONS §4 (the collector repeats the check
 *   server-side as defence in depth).
 */

export const TOOL_EVENT_TYPES = [
  "tool_started",
  "tool_completed",
  "tool_failed",
  "tool_cancelled",
] as const;

export type ToolEventType = (typeof TOOL_EVENT_TYPES)[number];

export type DeviceClass = "mobile" | "tablet" | "desktop";

export interface AnalyticsEvent {
  tool: string;
  event: ToolEventType;
}

export interface AnalyticsEnvelope {
  v: 1;
  ep: string;
  locale: string;
  device: DeviceClass;
  events: AnalyticsEvent[];
}

export interface AnalyticsConfig {
  endpoint: string;
}

const TOOL_ID_PATTERN = /^[a-z0-9][a-z0-9-]{0,63}$/;
const LOCALE_PATTERN = /^[a-z]{2,3}(-[A-Za-z]{2,8})?$/;
const EPISODE_PATTERN = /^[0-9a-f]{32}$/;
const MAX_EVENTS_PER_ENVELOPE = 20;
/** Delay before a buffer holding only `tool_started` is flushed. */
export const STARTED_FLUSH_DELAY_MS = 1000;

export function isValidToolId(toolId: unknown): toolId is string {
  return typeof toolId === "string" && TOOL_ID_PATTERN.test(toolId);
}

export function isToolEventType(value: unknown): value is ToolEventType {
  return (
    typeof value === "string" &&
    (TOOL_EVENT_TYPES as readonly string[]).includes(value)
  );
}

/**
 * Validate a configured endpoint. Only https URLs on the
 * platform's own hosts are accepted (the production collector
 * host or a workers.dev staging host), so a misconfigured build
 * can never ship events to a third party.
 */
export function resolveAnalyticsConfig(raw: unknown): AnalyticsConfig | null {
  if (typeof raw !== "string" || raw === "") return null;
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    return null;
  }
  if (url.protocol !== "https:") return null;
  const host = url.hostname;
  const own =
    host === "yunedia.com" ||
    host.endsWith(".yunedia.com") ||
    host.endsWith(".workers.dev");
  if (!own) return null;
  return { endpoint: url.toString() };
}

/** True for the project's own automation (METRICS_DEFINITIONS §4 rule 2). */
export function isAutomationUserAgent(userAgent: string): boolean {
  return /yunedia-tools-[a-z-]+|Playwright/i.test(userAgent);
}

export function deviceClassForWidth(width: number): DeviceClass {
  if (width < 640) return "mobile";
  if (width < 1024) return "tablet";
  return "desktop";
}

export function isValidEpisodeKey(ep: unknown): ep is string {
  return typeof ep === "string" && EPISODE_PATTERN.test(ep);
}

/**
 * Build the wire envelope from raw event candidates. Every event
 * is re-validated here; anything that is not exactly
 * `{tool, event}` with an allowlisted tool id and event type is
 * dropped, so a caller bug can never widen the payload.
 */
export function buildEnvelope(
  events: readonly AnalyticsEvent[],
  context: { ep: string; locale: string; device: DeviceClass },
): AnalyticsEnvelope | null {
  if (!isValidEpisodeKey(context.ep)) return null;
  const locale = LOCALE_PATTERN.test(context.locale) ? context.locale : "en";
  const clean: AnalyticsEvent[] = [];
  for (const candidate of events) {
    if (clean.length >= MAX_EVENTS_PER_ENVELOPE) break;
    if (
      candidate &&
      isValidToolId(candidate.tool) &&
      isToolEventType(candidate.event)
    ) {
      clean.push({ tool: candidate.tool, event: candidate.event });
    }
  }
  if (clean.length === 0) return null;
  return { v: 1, ep: context.ep, locale, device: context.device, events: clean };
}

export interface ToolTracker {
  readonly toolId: string;
  /** First meaningful input/action. Emits `tool_started` once per page view; every call (re)opens an operation. */
  started: (operationKey?: string) => void;
  /** The tool's own success signal fired. Emitted only for an open operation. */
  completed: (operationKey?: string) => void;
  /** An error state was shown to the user. Emitted only for an open operation. */
  failed: (operationKey?: string) => void;
  /** The user intentionally aborted. Emitted only for an open operation. */
  cancelled: (operationKey?: string) => void;
  /** Send anything buffered right now (pagehide, unmount). */
  flush: () => void;
}

export interface TrackerEnvironment {
  ep: string;
  locale: string;
  device: DeviceClass;
}

export interface TrackerDeps {
  send: (envelope: AnalyticsEnvelope) => void;
  environment: () => TrackerEnvironment;
  setTimer?: (fn: () => void, ms: number) => unknown;
  clearTimer?: (handle: unknown) => void;
}

const DEFAULT_OPERATION = "";

/**
 * A per-tool, per-page-view tracker implementing the counting
 * rules of METRICS_DEFINITIONS §3:
 *
 * - `tool_started` is emitted at most once per tracker (one
 *   page view of one tool = one episode).
 * - A terminal event (completed / failed / cancelled) is
 *   emitted only while an operation is open — `started()` opens
 *   one, a terminal event closes it. Passive re-renders and
 *   restored state cannot fire completions, and a double-submit
 *   inside one operation collapses to a single event.
 * - Tools that run several operations side by side (the
 *   multi-timer) pass an operation key so each operation is
 *   latched independently.
 * - Events are buffered and flushed as one envelope: terminal
 *   events flush immediately, a lone `tool_started` flushes
 *   after STARTED_FLUSH_DELAY_MS, and `flush()` covers
 *   pagehide. One episode therefore costs the collector one or
 *   two requests, not one per event.
 */
export function createToolTracker(
  toolId: string,
  deps: TrackerDeps,
): ToolTracker {
  const setTimer =
    deps.setTimer ?? ((fn, ms) => setTimeout(fn, ms) as unknown);
  const clearTimer =
    deps.clearTimer ??
    ((handle) => clearTimeout(handle as ReturnType<typeof setTimeout>));

  let startedEmitted = false;
  const openOperations = new Set<string>();
  let buffer: AnalyticsEvent[] = [];
  let timer: unknown = null;

  const flush = (): void => {
    if (timer !== null) {
      clearTimer(timer);
      timer = null;
    }
    if (buffer.length === 0) return;
    const envelope = buildEnvelope(buffer, deps.environment());
    buffer = [];
    if (envelope) deps.send(envelope);
  };

  const push = (event: ToolEventType, immediate: boolean): void => {
    buffer.push({ tool: toolId, event });
    if (immediate) {
      flush();
    } else if (timer === null) {
      timer = setTimer(flush, STARTED_FLUSH_DELAY_MS);
    }
  };

  const terminal =
    (event: ToolEventType) =>
    (operationKey: string = DEFAULT_OPERATION): void => {
      if (!openOperations.has(operationKey)) return;
      openOperations.delete(operationKey);
      push(event, true);
    };

  return {
    toolId,
    started: (operationKey: string = DEFAULT_OPERATION): void => {
      openOperations.add(operationKey);
      if (startedEmitted) return;
      startedEmitted = true;
      push("tool_started", false);
    },
    completed: terminal("tool_completed"),
    failed: terminal("tool_failed"),
    cancelled: terminal("tool_cancelled"),
    flush,
  };
}

/** A tracker that never sends anything (analytics disabled). */
export function createNoopTracker(toolId: string): ToolTracker {
  const noop = (): void => {};
  return {
    toolId,
    started: noop,
    completed: noop,
    failed: noop,
    cancelled: noop,
    flush: noop,
  };
}

/* ------------------------------------------------------------------ */
/* Browser wiring                                                      */
/* ------------------------------------------------------------------ */

interface AnalyticsWindow {
  __YT_ANALYTICS__?: { endpoint?: unknown };
}

let episodeId: string | null = null;

/**
 * The per-page-view episode key: random, memory-only, shared by
 * every tracker on the page. Never written to any storage.
 */
export function getEpisodeId(): string {
  if (episodeId !== null) return episodeId;
  const bytes = new Uint8Array(16);
  if (typeof crypto !== "undefined" && crypto.getRandomValues) {
    crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < bytes.length; i += 1) {
      bytes[i] = Math.floor(Math.random() * 256);
    }
  }
  episodeId = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join(
    "",
  );
  return episodeId;
}

/** Test hook: forget the generated episode key. */
export function resetEpisodeId(): void {
  episodeId = null;
}

function browserConfig(): AnalyticsConfig | null {
  if (typeof window === "undefined" || typeof navigator === "undefined") {
    return null;
  }
  if ((navigator as { webdriver?: boolean }).webdriver) return null;
  if (isAutomationUserAgent(navigator.userAgent)) return null;
  const raw = (window as unknown as AnalyticsWindow).__YT_ANALYTICS__?.endpoint;
  return resolveAnalyticsConfig(raw);
}

function sendEnvelope(endpoint: string, envelope: AnalyticsEnvelope): void {
  const body = JSON.stringify(envelope);
  try {
    if (typeof navigator !== "undefined" && navigator.sendBeacon) {
      const blob = new Blob([body], { type: "text/plain" });
      if (navigator.sendBeacon(endpoint, blob)) return;
    }
    void fetch(endpoint, {
      method: "POST",
      body,
      headers: { "Content-Type": "text/plain" },
      credentials: "omit",
      keepalive: true,
    }).catch(() => {
      /* analytics must never surface an error to the user */
    });
  } catch {
    /* analytics must never break the tool */
  }
}

/**
 * The tracker components actually use. Returns a no-op tracker
 * unless the page opted in via `window.__YT_ANALYTICS__` and the
 * browser is not automation-controlled.
 */
export function createToolTrackerForBrowser(toolId: string): ToolTracker {
  if (!isValidToolId(toolId)) return createNoopTracker(toolId);
  const config = browserConfig();
  if (!config) return createNoopTracker(toolId);
  const tracker = createToolTracker(toolId, {
    send: (envelope) => sendEnvelope(config.endpoint, envelope),
    environment: () => ({
      ep: getEpisodeId(),
      locale: document.documentElement.lang || "en",
      device: deviceClassForWidth(window.innerWidth),
    }),
  });
  if (typeof window !== "undefined") {
    window.addEventListener("pagehide", tracker.flush);
  }
  return tracker;
}
