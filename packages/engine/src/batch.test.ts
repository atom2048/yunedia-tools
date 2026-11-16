import { beforeAll, describe, expect, it, vi } from "vitest";
import { WorkflowBatchRunner, type BatchEvent } from "./batch.js";
import { registerSteps } from "./registry.js";
import type { Artifact, StepDef } from "./types.js";
import { textArtifact } from "./types.js";

function textOf(artifact: Artifact | undefined): string {
  if (artifact === undefined || artifact.kind !== "text") throw new Error("expected text");
  return artifact.text;
}

/* ------------------------------ test steps ------------------------------- */

const callCounts = new Map<string, number>();
function countCall(key: string): number {
  const next = (callCounts.get(key) ?? 0) + 1;
  callCounts.set(key, next);
  return next;
}

/** Uppercases text; throws for the input "bad". Records per-input calls. */
const processStep: StepDef = {
  id: "batch.process",
  title: "Process",
  input: "text",
  output: "text",
  privacy: "local",
  run: async (input) => {
    if (input.kind !== "text") throw new Error("text expected");
    countCall(`process:${input.text}`);
    if (input.text === "bad") throw new Error("boom");
    return textArtifact(input.text.toUpperCase());
  },
};

/** Fails the first time it sees "flaky"; succeeds from the second attempt on. */
const flakyStep: StepDef = {
  id: "batch.flaky",
  title: "Flaky",
  input: "text",
  output: "text",
  privacy: "local",
  run: async (input) => {
    if (input.kind !== "text") throw new Error("text expected");
    const attempt = countCall(`flaky:${input.text}`);
    if (input.text === "flaky" && attempt === 1) throw new Error("first attempt fails");
    return textArtifact(`${input.text}#${attempt}`);
  },
};

/** Step with a 4-byte input limit, for size-limit enforcement checks. */
const limitedStep: StepDef = {
  id: "batch.limited",
  title: "Limited",
  input: "text",
  output: "text",
  privacy: "local",
  limits: { maxInputBytes: 4 },
  run: async (input) => {
    if (input.kind !== "text") throw new Error("text expected");
    return textArtifact(input.text);
  },
};

/** Resolves after a short delay; records the peak number of concurrent runs. */
let activeRuns = 0;
let peakActiveRuns = 0;
const slowStep: StepDef = {
  id: "batch.slow",
  title: "Slow",
  input: "text",
  output: "text",
  privacy: "local",
  run: async (input) => {
    if (input.kind !== "text") throw new Error("text expected");
    activeRuns += 1;
    peakActiveRuns = Math.max(peakActiveRuns, activeRuns);
    // Later inputs finish sooner, so completion order differs from
    // input order on purpose.
    const delay = Math.max(1, 30 - input.text.length * 5);
    await new Promise((resolve) => setTimeout(resolve, delay));
    activeRuns -= 1;
    return textArtifact(input.text.toUpperCase());
  },
};

/** Blocks until the test releases the gate for its input text; rejects on abort. */
const gates = new Map<string, () => void>();
const gatedStep: StepDef = {
  id: "batch.gated",
  title: "Gated",
  input: "text",
  output: "text",
  privacy: "local",
  run: (input, _config, ctx) =>
    new Promise<Artifact>((resolve, reject) => {
      if (input.kind !== "text") {
        reject(new Error("text expected"));
        return;
      }
      const text = input.text;
      const onAbort = (): void => {
        const error = new Error("The operation was aborted");
        error.name = "AbortError";
        reject(error);
      };
      if (ctx.signal.aborted) {
        onAbort();
        return;
      }
      ctx.signal.addEventListener("abort", onAbort, { once: true });
      gates.set(text, () => {
        ctx.signal.removeEventListener("abort", onAbort);
        resolve(textArtifact(text.toUpperCase()));
      });
    }),
};

beforeAll(() => {
  registerSteps([processStep, flakyStep, limitedStep, slowStep, gatedStep]);
});

const items = (...texts: string[]): Artifact[] => texts.map((text) => textArtifact(text));

/* --------------------------------- tests --------------------------------- */

describe("WorkflowBatchRunner", () => {
  it("preserves input order in results even when items finish out of order", async () => {
    const batch = new WorkflowBatchRunner();
    const summary = await batch.runBatch(
      [{ stepId: "batch.slow" }],
      items("aaaa", "bb", "cccccc", "d"),
      { concurrency: 4 },
    );
    expect(summary.cancelled).toBe(false);
    expect(summary.results.map((r) => r.index)).toEqual([0, 1, 2, 3]);
    expect(summary.results.map((r) => r.status)).toEqual(["done", "done", "done", "done"]);
    expect(summary.results.map((r) => textOf(r.output))).toEqual(["AAAA", "BB", "CCCCCC", "D"]);
  });

  it("isolates a failing item: the others still complete", async () => {
    const batch = new WorkflowBatchRunner();
    const summary = await batch.runBatch(
      [{ stepId: "batch.process" }],
      items("a", "bad", "b"),
    );
    expect(summary.results.map((r) => r.status)).toEqual(["done", "error", "done"]);
    expect(textOf(summary.results[0]?.output)).toBe("A");
    expect(textOf(summary.results[2]?.output)).toBe("B");
    const failed = summary.results[1];
    expect(failed?.error).toBeInstanceOf(Error);
    expect((failed?.error as Error).message).toBe("boom");
    expect(failed?.failedStepIndex).toBe(0);
    expect(failed?.output).toBeUndefined();
  });

  it("enforces the step's declared input size limit per item", async () => {
    const batch = new WorkflowBatchRunner();
    const summary = await batch.runBatch(
      [{ stepId: "batch.limited" }],
      items("ab", "toolong", "cd"),
    );
    expect(summary.results.map((r) => r.status)).toEqual(["done", "error", "done"]);
    expect((summary.results[1]?.error as Error).message).toMatch(/exceeds its 4-byte limit/);
  });

  it("respects the concurrency cap while still running items in parallel", async () => {
    activeRuns = 0;
    peakActiveRuns = 0;
    const batch = new WorkflowBatchRunner();
    const summary = await batch.runBatch(
      [{ stepId: "batch.slow" }],
      items("a", "b", "c", "d", "e", "f"),
      { concurrency: 2 },
    );
    expect(summary.results.every((r) => r.status === "done")).toBe(true);
    expect(peakActiveRuns).toBe(2);
  });

  it("emits per-item events and whole-chain progress", async () => {
    const events: BatchEvent[] = [];
    const batch = new WorkflowBatchRunner();
    await batch.runBatch([{ stepId: "batch.process" }], items("a", "b"), {
      onBatchEvent: (event) => events.push(event),
    });
    const types = events.map((e) => e.type);
    expect(types.filter((t) => t === "item-start")).toHaveLength(2);
    expect(types.filter((t) => t === "item-done")).toHaveLength(2);
    expect(types[types.length - 1]).toBe("batch-done");
    const progresses = events.filter(
      (e): e is Extract<BatchEvent, { type: "item-progress" }> => e.type === "item-progress",
    );
    expect(progresses.some((e) => e.index === 0 && e.fraction === 1)).toBe(true);
    expect(progresses.some((e) => e.index === 1 && e.fraction === 1)).toBe(true);
  });

  it("retryFailed re-runs only the failed items", async () => {
    callCounts.clear();
    const batch = new WorkflowBatchRunner();
    const first = await batch.runBatch([{ stepId: "batch.flaky" }], items("flaky", "steady"));
    expect(first.results.map((r) => r.status)).toEqual(["error", "done"]);
    expect(callCounts.get("flaky:steady")).toBe(1);

    const second = await batch.retryFailed();
    expect(second.results.map((r) => r.status)).toEqual(["done", "done"]);
    expect(textOf(second.results[0]?.output)).toBe("flaky#2");
    // The previously successful item was not recomputed.
    expect(callCounts.get("flaky:steady")).toBe(1);
    expect(callCounts.get("flaky:flaky")).toBe(2);
  });

  it("retryItem re-runs one failed item and never recomputes a done one", async () => {
    callCounts.clear();
    const batch = new WorkflowBatchRunner();
    const first = await batch.runBatch(
      [{ stepId: "batch.process" }],
      items("bad", "ok", "bad"),
    );
    expect(first.results.map((r) => r.status)).toEqual(["error", "done", "error"]);

    const retried = await batch.retryItem(0);
    expect(retried.results.map((r) => r.status)).toEqual(["error", "done", "error"]);
    expect(callCounts.get("process:bad")).toBe(3); // 2 initial + 1 retry of item 0 only

    const untouched = await batch.retryItem(1);
    expect(untouched.results.map((r) => r.status)).toEqual(["error", "done", "error"]);
    expect(callCounts.get("process:ok")).toBe(1);
  });

  it("cancellation keeps finished results, cancels the in-flight item and skips the rest", async () => {
    gates.clear();
    const batch = new WorkflowBatchRunner();
    const controller = new AbortController();
    const pending = batch.runBatch([{ stepId: "batch.gated" }], items("a", "b", "c"), {
      concurrency: 1,
      signal: controller.signal,
    });
    await vi.waitFor(() => expect(gates.has("a")).toBe(true));
    gates.get("a")?.();
    await vi.waitFor(() => expect(gates.has("b")).toBe(true));
    controller.abort();
    const summary = await pending;
    expect(summary.cancelled).toBe(true);
    expect(summary.results.map((r) => r.status)).toEqual(["done", "cancelled", "skipped"]);
    expect(textOf(summary.results[0]?.output)).toBe("A");
    expect(gates.has("c")).toBe(false);
  });

  it("an already-aborted signal runs nothing and reports every item skipped", async () => {
    const controller = new AbortController();
    controller.abort();
    const batch = new WorkflowBatchRunner();
    const summary = await batch.runBatch([{ stepId: "batch.process" }], items("a", "b"), {
      signal: controller.signal,
    });
    expect(summary.cancelled).toBe(true);
    expect(summary.results.map((r) => r.status)).toEqual(["skipped", "skipped"]);
  });

  it("retry methods throw before the first runBatch", async () => {
    const batch = new WorkflowBatchRunner();
    await expect(batch.retryFailed()).rejects.toThrow(/before any runBatch/);
    await expect(batch.retryItem(0)).rejects.toThrow(/before any runBatch/);
  });
});
