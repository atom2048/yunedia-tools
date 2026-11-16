import { describe, expect, it } from "vitest";
import { registerStep } from "./registry.js";
import { MAX_CACHE_ENTRIES, WorkflowRunner } from "./runner.js";
import type { StepEvent } from "./runner.js";
import type { Artifact, StepDef } from "./types.js";
import { dataArtifact, textArtifact } from "./types.js";

let upperCalls = 0;
let appendCalls = 0;
let failCalls = 0;

const upperStep: StepDef = {
  id: "test.upper",
  title: "Uppercase",
  input: "text",
  output: "text",
  privacy: "local",
  run: async (input, _config, ctx) => {
    upperCalls += 1;
    ctx.onProgress?.(0.5);
    if (input.kind !== "text") throw new Error("text expected");
    return textArtifact(input.text.toUpperCase());
  },
};

const appendStep: StepDef = {
  id: "test.append",
  title: "Append suffix",
  input: "text",
  output: "text",
  privacy: "local",
  limits: { maxInputBytes: 10 },
  config: [{ key: "suffix", label: "Suffix", type: "text", default: "" }],
  run: async (input, config) => {
    appendCalls += 1;
    if (input.kind !== "text") throw new Error("text expected");
    return textArtifact(input.text + String(config.suffix ?? ""));
  },
};

const failStep: StepDef = {
  id: "test.fail",
  title: "Always fails",
  input: "text",
  output: "text",
  privacy: "local",
  run: async () => {
    failCalls += 1;
    throw new Error("boom");
  },
};

const waitStep: StepDef = {
  id: "test.wait",
  title: "Waits until aborted",
  input: "text",
  output: "text",
  privacy: "local",
  run: (_input, _config, ctx) =>
    new Promise((_resolve, reject) => {
      if (ctx.signal.aborted) {
        reject(new DOMException("The operation was aborted", "AbortError"));
        return;
      }
      ctx.signal.addEventListener(
        "abort",
        () => reject(new DOMException("The operation was aborted", "AbortError")),
        { once: true },
      );
    }),
};

registerStep(upperStep);
registerStep(appendStep);
registerStep(failStep);
registerStep(waitStep);

function resetCounts(): void {
  upperCalls = 0;
  appendCalls = 0;
  failCalls = 0;
}

describe("runner: sequential execution", () => {
  it("feeds each output into the next step and emits ordered events", async () => {
    resetCounts();
    const runner = new WorkflowRunner();
    const events: StepEvent[] = [];
    const result = await runner.run(
      [{ stepId: "test.upper" }, { stepId: "test.append", config: { suffix: "!" } }],
      textArtifact("abc"),
      { onStepEvent: (e) => events.push(e) },
    );
    expect(result.status).toBe("done");
    expect(result.output).toEqual(textArtifact("ABC!"));
    expect(result.outputs).toHaveLength(2);
    expect(upperCalls).toBe(1);
    expect(appendCalls).toBe(1);
    expect(events.map((e) => e.type)).toEqual([
      "step-start",
      "step-progress",
      "step-done",
      "step-start",
      "step-done",
      "run-done",
    ]);
    const progress = events.find((e) => e.type === "step-progress");
    expect(progress).toMatchObject({ index: 0, stepId: "test.upper", fraction: 0.5 });
  });

  it("applies config defaults when a step ref omits config", async () => {
    const runner = new WorkflowRunner();
    const result = await runner.run([{ stepId: "test.append" }], textArtifact("x"));
    expect(result.status).toBe("done");
    expect(result.output).toEqual(textArtifact("x"));
  });
});

describe("runner: result cache", () => {
  it("reuses an unchanged prefix and recomputes only what changed", async () => {
    resetCounts();
    const runner = new WorkflowRunner();
    const initial = textArtifact("abc");
    const chain = [
      { stepId: "test.upper" },
      { stepId: "test.append", config: { suffix: "!" } },
    ];

    const first = await runner.run(chain, initial);
    expect(first.status).toBe("done");
    expect(upperCalls).toBe(1);
    expect(appendCalls).toBe(1);

    // Identical re-run: everything is served from the cache.
    const events: StepEvent[] = [];
    const second = await runner.run(chain, initial, {
      onStepEvent: (e) => events.push(e),
    });
    expect(second.status).toBe("done");
    expect(second.output).toEqual(textArtifact("ABC!"));
    expect(upperCalls).toBe(1);
    expect(appendCalls).toBe(1);
    const doneEvents = events.filter((e) => e.type === "step-done");
    expect(doneEvents).toHaveLength(2);
    expect(doneEvents.every((e) => e.type === "step-done" && e.cached)).toBe(true);

    // Changing only the last step's config recomputes only that step:
    // the cached first step returns the identical output object, so the
    // second step's input identity is unchanged apart from its config.
    const third = await runner.run(
      [{ stepId: "test.upper" }, { stepId: "test.append", config: { suffix: "?" } }],
      initial,
    );
    expect(third.status).toBe("done");
    expect(third.output).toEqual(textArtifact("ABC?"));
    expect(upperCalls).toBe(1);
    expect(appendCalls).toBe(2);

    // A new artifact object with identical content is a different
    // input identity and recomputes.
    const fourth = await runner.run(chain, textArtifact("abc"));
    expect(fourth.status).toBe("done");
    expect(upperCalls).toBe(2);
  });
});

describe("runner: bounded cache", () => {
  /** Distinct artifact objects (each is a distinct cache identity). */
  function makeInputs(count: number): Artifact[] {
    return Array.from({ length: count }, (_, i) => textArtifact(`item-${i}`));
  }

  it("still serves cache hits while the entry count is under the cap", async () => {
    resetCounts();
    const runner = new WorkflowRunner();
    const inputs = makeInputs(MAX_CACHE_ENTRIES);
    for (const input of inputs) {
      const result = await runner.run([{ stepId: "test.upper" }], input);
      expect(result.status).toBe("done");
    }
    expect(upperCalls).toBe(MAX_CACHE_ENTRIES);

    // Every entry fits under the cap, so even the oldest still hits.
    const events: StepEvent[] = [];
    const again = await runner.run([{ stepId: "test.upper" }], inputs[0] as Artifact, {
      onStepEvent: (e) => events.push(e),
    });
    expect(again.status).toBe("done");
    expect(upperCalls).toBe(MAX_CACHE_ENTRIES);
    const done = events.find((e) => e.type === "step-done");
    expect(done).toMatchObject({ cached: true });
  });

  it("evicts oldest-inserted entries once the cap is exceeded", async () => {
    resetCounts();
    const runner = new WorkflowRunner();
    const total = MAX_CACHE_ENTRIES + 5;
    const inputs = makeInputs(total);
    for (const input of inputs) {
      await runner.run([{ stepId: "test.upper" }], input);
    }
    expect(upperCalls).toBe(total);

    // The five oldest entries were evicted: re-running them recomputes.
    for (let i = 0; i < 5; i += 1) {
      await runner.run([{ stepId: "test.upper" }], inputs[i] as Artifact);
    }
    expect(upperCalls).toBe(total + 5);

    // The most recent entry survived and still hits.
    const last = await runner.run(
      [{ stepId: "test.upper" }],
      inputs[total - 1] as Artifact,
    );
    expect(last.status).toBe("done");
    expect(upperCalls).toBe(total + 5);
  });
});

describe("runner: cache invalidation and bypass", () => {
  it("invalidateStepIds drops only the named steps' entries", async () => {
    resetCounts();
    const runner = new WorkflowRunner();
    const initial = textArtifact("abc");
    const chain = [
      { stepId: "test.upper" },
      { stepId: "test.append", config: { suffix: "!" } },
    ];
    await runner.run(chain, initial);
    expect(upperCalls).toBe(1);
    expect(appendCalls).toBe(1);

    // Invalidating a step that never ran removes nothing.
    expect(runner.invalidateStepIds(["test.fail"])).toBe(0);

    // Drop the second step's entry: the prefix still hits, the
    // invalidated step recomputes (its input identity is unchanged,
    // because the cached prefix returns the identical object).
    expect(runner.invalidateStepIds(["test.append"])).toBe(1);
    const second = await runner.run(chain, initial);
    expect(second.status).toBe("done");
    expect(upperCalls).toBe(1);
    expect(appendCalls).toBe(2);

    // Drop the first step's entry: it recomputes, and its fresh output
    // object changes the second step's input identity, so the second
    // step recomputes too even though its own entry survived.
    expect(runner.invalidateStepIds(["test.upper"])).toBe(1);
    const third = await runner.run(chain, initial);
    expect(third.status).toBe("done");
    expect(upperCalls).toBe(2);
    expect(appendCalls).toBe(3);

    // Several ids at once: the cache now holds one "test.upper" entry
    // plus two "test.append" entries (keyed by the two distinct upper
    // output objects), so three entries go. An empty iterable is a
    // no-op.
    expect(runner.invalidateStepIds(["test.upper", "test.append"])).toBe(3);
    expect(runner.invalidateStepIds([])).toBe(0);
  });

  it("bypassCacheIndexes recomputes the listed step and everything downstream", async () => {
    resetCounts();
    const runner = new WorkflowRunner();
    const initial = textArtifact("abc");
    const chain = [
      { stepId: "test.upper" },
      { stepId: "test.append", config: { suffix: "!" } },
    ];
    await runner.run(chain, initial);
    expect(upperCalls).toBe(1);
    expect(appendCalls).toBe(1);

    // Bypassing the last step: the prefix is served from the cache
    // (cached flag set), the bypassed step recomputes.
    const events: StepEvent[] = [];
    const second = await runner.run(chain, initial, {
      bypassCacheIndexes: new Set([1]),
      onStepEvent: (e) => events.push(e),
    });
    expect(second.status).toBe("done");
    expect(second.output).toEqual(textArtifact("ABC!"));
    expect(upperCalls).toBe(1);
    expect(appendCalls).toBe(2);
    const doneEvents = events.filter((e) => e.type === "step-done");
    expect(doneEvents[0]).toMatchObject({ cached: true });
    expect(doneEvents[1]).toMatchObject({ cached: false });

    // Bypassing the first step recomputes the whole chain: its fresh
    // output object changes the second step's cache key.
    const third = await runner.run(chain, initial, {
      bypassCacheIndexes: new Set([0]),
    });
    expect(third.status).toBe("done");
    expect(upperCalls).toBe(2);
    expect(appendCalls).toBe(3);

    // The bypassed run still wrote fresh cache entries.
    const fourth = await runner.run(chain, initial);
    expect(fourth.status).toBe("done");
    expect(upperCalls).toBe(2);
    expect(appendCalls).toBe(3);
  });
});

describe("runner: cancellation", () => {
  it("marks the run cancelled when a step aborts and stops the chain", async () => {
    resetCounts();
    const runner = new WorkflowRunner();
    const controller = new AbortController();
    const events: StepEvent[] = [];
    const pending = runner.run(
      [{ stepId: "test.wait" }, { stepId: "test.upper" }],
      textArtifact("abc"),
      { signal: controller.signal, onStepEvent: (e) => events.push(e) },
    );
    controller.abort();
    const result = await pending;
    expect(result.status).toBe("cancelled");
    expect(result.failedIndex).toBe(0);
    expect(result.output).toBeUndefined();
    expect(upperCalls).toBe(0);
    expect(events.map((e) => e.type)).toContain("run-cancelled");
  });

  it("does not start any step when the signal is already aborted", async () => {
    resetCounts();
    const runner = new WorkflowRunner();
    const controller = new AbortController();
    controller.abort();
    const result = await runner.run([{ stepId: "test.upper" }], textArtifact("abc"), {
      signal: controller.signal,
    });
    expect(result.status).toBe("cancelled");
    expect(upperCalls).toBe(0);
  });
});

describe("runner: errors", () => {
  it("stops at the failing step, keeps earlier outputs, and reports the error", async () => {
    resetCounts();
    const runner = new WorkflowRunner();
    const events: StepEvent[] = [];
    const result = await runner.run(
      [
        { stepId: "test.upper" },
        { stepId: "test.fail" },
        { stepId: "test.append", config: { suffix: "!" } },
      ],
      textArtifact("abc"),
      { onStepEvent: (e) => events.push(e) },
    );
    expect(result.status).toBe("error");
    expect(result.failedIndex).toBe(1);
    expect(result.error).toBeInstanceOf(Error);
    expect((result.error as Error).message).toBe("boom");
    expect(result.outputs[0]).toEqual(textArtifact("ABC"));
    expect(result.outputs[1]).toBeUndefined();
    expect(result.outputs[2]).toBeUndefined();
    expect(failCalls).toBe(1);
    expect(appendCalls).toBe(0);
    expect(events.map((e) => e.type)).toContain("step-error");
  });

  it("fails on an unknown step id", async () => {
    const runner = new WorkflowRunner();
    const result = await runner.run([{ stepId: "test.nope" }], textArtifact("abc"));
    expect(result.status).toBe("error");
    expect((result.error as Error).message).toMatch(/Unknown step/);
  });

  it("fails on an input kind the step does not accept, without running it", async () => {
    resetCounts();
    const runner = new WorkflowRunner();
    const result = await runner.run([{ stepId: "test.upper" }], dataArtifact({ a: 1 }));
    expect(result.status).toBe("error");
    expect((result.error as Error).message).toMatch(/does not accept/);
    expect(upperCalls).toBe(0);
  });

  it("enforces a step's maxInputBytes limit", async () => {
    resetCounts();
    const runner = new WorkflowRunner();
    const tooBig = await runner.run(
      [{ stepId: "test.append", config: { suffix: "" } }],
      textArtifact("0123456789x"),
    );
    expect(tooBig.status).toBe("error");
    expect((tooBig.error as Error).message).toMatch(/exceeds its 10-byte limit/);
    expect(appendCalls).toBe(0);

    const ok = await runner.run(
      [{ stepId: "test.append", config: { suffix: "" } }],
      textArtifact("0123456789"),
    );
    expect(ok.status).toBe("done");
    expect(appendCalls).toBe(1);
  });
});
