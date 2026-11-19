import { afterEach, describe, expect, it, vi } from "vitest";
import {
  STARTED_FLUSH_DELAY_MS,
  buildEnvelope,
  createToolTracker,
  deviceClassForWidth,
  getEpisodeId,
  isAutomationUserAgent,
  isValidToolId,
  resetEpisodeId,
  resolveAnalyticsConfig,
  type AnalyticsEnvelope,
} from "./analytics";

const EP = "0123456789abcdef0123456789abcdef";
const ENV = { ep: EP, locale: "en", device: "desktop" as const };

function makeTracker(toolId = "calculator") {
  const sent: AnalyticsEnvelope[] = [];
  const timers: Array<{ fn: () => void; ms: number }> = [];
  const tracker = createToolTracker(toolId, {
    send: (envelope) => sent.push(envelope),
    environment: () => ENV,
    setTimer: (fn, ms) => {
      const entry = { fn, ms };
      timers.push(entry);
      return entry;
    },
    clearTimer: (handle) => {
      const index = timers.indexOf(handle as { fn: () => void; ms: number });
      if (index >= 0) timers.splice(index, 1);
    },
  });
  const runTimers = (): void => {
    for (const entry of timers.splice(0)) entry.fn();
  };
  return { tracker, sent, timers, runTimers };
}

function eventsOf(sent: AnalyticsEnvelope[]): string[] {
  return sent.flatMap((envelope) =>
    envelope.events.map((e) => `${e.tool}:${e.event}`),
  );
}

describe("resolveAnalyticsConfig — disabled by default, first-party only", () => {
  it("rejects absent and empty configuration", () => {
    expect(resolveAnalyticsConfig(undefined)).toBeNull();
    expect(resolveAnalyticsConfig(null)).toBeNull();
    expect(resolveAnalyticsConfig("")).toBeNull();
    expect(resolveAnalyticsConfig(42)).toBeNull();
  });

  it("rejects non-https and third-party endpoints", () => {
    expect(resolveAnalyticsConfig("http://collect.yunedia.com/e")).toBeNull();
    expect(resolveAnalyticsConfig("https://example.com/e")).toBeNull();
    expect(
      resolveAnalyticsConfig("https://yunedia.com.evil.example/e"),
    ).toBeNull();
    expect(resolveAnalyticsConfig("not a url")).toBeNull();
  });

  it("accepts the platform's own https hosts", () => {
    expect(
      resolveAnalyticsConfig("https://collect.yunedia.com/e")?.endpoint,
    ).toBe("https://collect.yunedia.com/e");
    expect(
      resolveAnalyticsConfig(
        "https://yunedia-tools-collect-staging.example.workers.dev/e",
      )?.endpoint,
    ).toContain(".workers.dev");
  });
});

describe("payload allowlist — no slot for user content", () => {
  it("envelope carries exactly the allowlisted keys", () => {
    const envelope = buildEnvelope(
      [{ tool: "calculator", event: "tool_completed" }],
      ENV,
    );
    expect(envelope).not.toBeNull();
    expect(Object.keys(envelope!).sort()).toEqual(
      ["device", "ep", "events", "locale", "v"].sort(),
    );
    expect(Object.keys(envelope!.events[0]!).sort()).toEqual([
      "event",
      "tool",
    ]);
  });

  it("serialized payload contains nothing beyond the allowlist, even with hostile input", () => {
    const secret = "WIFI password hunter2 / file name taxes-2026.pdf";
    const envelope = buildEnvelope(
      [
        // A caller bug (or worse) trying to smuggle content through
        // the tool id or extra fields must not survive validation.
        { tool: secret, event: "tool_completed" } as never,
        {
          tool: "calculator",
          event: "tool_completed",
          extra: secret,
        } as never,
      ],
      ENV,
    );
    expect(envelope).not.toBeNull();
    const wire = JSON.stringify(envelope);
    expect(wire).not.toContain("hunter2");
    expect(wire).not.toContain("taxes-2026");
    expect(envelope!.events).toEqual([
      { tool: "calculator", event: "tool_completed" },
    ]);
  });

  it("drops events with unknown types and bad tool ids", () => {
    const envelope = buildEnvelope(
      [
        { tool: "calculator", event: "tool_open" as never },
        { tool: "Bad Tool!", event: "tool_started" },
        { tool: "", event: "tool_started" },
      ],
      ENV,
    );
    expect(envelope).toBeNull();
  });

  it("rejects a malformed episode key and sanitizes the locale", () => {
    expect(
      buildEnvelope([{ tool: "calculator", event: "tool_started" }], {
        ep: "not-a-key",
        locale: "en",
        device: "desktop",
      }),
    ).toBeNull();
    const envelope = buildEnvelope(
      [{ tool: "calculator", event: "tool_started" }],
      { ep: EP, locale: "en-US-x-../../etc", device: "mobile" },
    );
    expect(envelope!.locale).toBe("en");
    expect(envelope!.device).toBe("mobile");
  });

  it("tool id validation matches the registry id shape", () => {
    expect(isValidToolId("pdf-tools")).toBe(true);
    expect(isValidToolId("qr-generator")).toBe(true);
    expect(isValidToolId("PDF Tools")).toBe(false);
    expect(isValidToolId("-leading-dash")).toBe(false);
    expect(isValidToolId("a".repeat(65))).toBe(false);
  });
});

describe("automation separation (METRICS_DEFINITIONS §4 rule 2)", () => {
  it("flags the project's own check scripts and Playwright", () => {
    expect(isAutomationUserAgent("yunedia-tools-link-check/1.0")).toBe(true);
    expect(isAutomationUserAgent("yunedia-tools-audit")).toBe(true);
    expect(
      isAutomationUserAgent("Mozilla/5.0 Playwright/1.49 Chromium/130"),
    ).toBe(true);
    expect(
      isAutomationUserAgent(
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/130.0 Safari/537.36",
      ),
    ).toBe(false);
  });
});

describe("device class", () => {
  it("buckets widths coarsely", () => {
    expect(deviceClassForWidth(390)).toBe("mobile");
    expect(deviceClassForWidth(800)).toBe("tablet");
    expect(deviceClassForWidth(1440)).toBe("desktop");
  });
});

describe("tracker counting rules (METRICS_DEFINITIONS §3)", () => {
  it("emits tool_started once, flushed after the started delay", () => {
    const { tracker, sent, timers, runTimers } = makeTracker();
    tracker.started();
    tracker.started();
    expect(sent).toHaveLength(0);
    expect(timers).toHaveLength(1);
    expect(timers[0]!.ms).toBe(STARTED_FLUSH_DELAY_MS);
    runTimers();
    expect(eventsOf(sent)).toEqual(["calculator:tool_started"]);
  });

  it("drops a completion with no open operation (restored state, passive render)", () => {
    const { tracker, sent } = makeTracker();
    tracker.completed();
    tracker.failed();
    tracker.cancelled();
    expect(sent).toHaveLength(0);
  });

  it("collapses a double-submit inside one operation, then re-arms on the next start", () => {
    const { tracker, sent } = makeTracker();
    tracker.started();
    tracker.completed();
    tracker.completed();
    expect(eventsOf(sent)).toEqual([
      "calculator:tool_started",
      "calculator:tool_completed",
    ]);
    // A new operation: started() does not re-emit tool_started but
    // does re-open the latch, so the next completion counts.
    tracker.started();
    tracker.completed();
    expect(eventsOf(sent)).toEqual([
      "calculator:tool_started",
      "calculator:tool_completed",
      "calculator:tool_completed",
    ]);
  });

  it("batches started + terminal into one envelope on the terminal event", () => {
    const { tracker, sent } = makeTracker();
    tracker.started();
    tracker.failed();
    expect(sent).toHaveLength(1);
    expect(sent[0]!.events).toEqual([
      { tool: "calculator", event: "tool_started" },
      { tool: "calculator", event: "tool_failed" },
    ]);
    expect(sent[0]!.ep).toBe(EP);
  });

  it("latches operations independently when keyed (multi-timer)", () => {
    const { tracker, sent } = makeTracker("timer");
    tracker.started("timer-a");
    tracker.started("timer-b");
    tracker.completed("timer-a");
    tracker.completed("timer-b");
    tracker.completed("timer-a");
    expect(eventsOf(sent)).toEqual([
      "timer:tool_started",
      "timer:tool_completed",
      "timer:tool_completed",
    ]);
  });

  it("cancelled closes the operation without a completion", () => {
    const { tracker, sent } = makeTracker("workspace");
    tracker.started();
    tracker.cancelled();
    tracker.completed();
    expect(eventsOf(sent)).toEqual([
      "workspace:tool_started",
      "workspace:tool_cancelled",
    ]);
  });

  it("flush sends a buffered started immediately (pagehide path)", () => {
    const { tracker, sent } = makeTracker();
    tracker.started();
    tracker.flush();
    expect(eventsOf(sent)).toEqual(["calculator:tool_started"]);
    tracker.flush();
    expect(sent).toHaveLength(1);
  });
});

describe("episode key", () => {
  afterEach(() => {
    resetEpisodeId();
    vi.unstubAllGlobals();
  });

  it("is 32 hex chars and stable within the page view", () => {
    const first = getEpisodeId();
    expect(first).toMatch(/^[0-9a-f]{32}$/);
    expect(getEpisodeId()).toBe(first);
    // The key lives only in a module variable: the module never
    // touches localStorage/sessionStorage (no storage API appears
    // in its source), so a new page view always means a new key.
  });
});
