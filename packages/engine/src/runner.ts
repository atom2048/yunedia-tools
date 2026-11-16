/**
 * Serial workflow runner.
 *
 * Executes a chain of registered steps, feeding each step's output
 * artifact into the next. Results are cached per step: the cache key is
 * the step id + the input artifact's identity (a WeakMap-assigned id —
 * artifacts are immutable values, so object identity is the honest
 * "unchanged" test) and byte size + the resolved config. Re-running a
 * workflow after editing a later step therefore reuses every unchanged
 * prefix step instead of recomputing it; a new artifact object with
 * identical content is a different input and does recompute.
 *
 * The cache is bounded (see MAX_CACHE_ENTRIES): inserting beyond the
 * cap evicts the oldest-inserted entries first, so a long session
 * chaining large artifacts cannot grow memory without limit. Cached
 * artifacts themselves are immutable values shared with run outputs,
 * so eviction only loses the reuse, never a result already returned.
 *
 * Cancellation: the caller's AbortSignal is checked between steps and
 * passed into each step's context. A step that rejects with an
 * AbortError (or any rejection observed after the signal fired) ends
 * the run as "cancelled"; other rejections end it as "error" at that
 * step, keeping the outputs of the steps that already succeeded.
 */

import { getStep } from "./registry.js";
import type { Artifact, StepDef } from "./types.js";
import { artifactByteSize, resolveStepConfig, stepAcceptsInput } from "./types.js";

/** One step of a workflow to run: a registered step id plus its config. */
export interface WorkflowStepRef {
  stepId: string;
  config?: Record<string, unknown>;
}

export type StepEvent =
  | { type: "step-start"; index: number; stepId: string }
  | { type: "step-progress"; index: number; stepId: string; fraction: number }
  | { type: "step-done"; index: number; stepId: string; output: Artifact; cached: boolean }
  | { type: "step-error"; index: number; stepId: string; error: unknown }
  | { type: "run-cancelled"; index: number; stepId: string }
  | { type: "run-done"; output: Artifact };

export interface RunWorkflowOptions {
  signal?: AbortSignal;
  onStepEvent?: (event: StepEvent) => void;
  /**
   * Secondary artifacts for individual steps, keyed by step index
   * (StepContext.extraInputs). Only steps that declare a use for
   * extras (pdf.merge) read them; they are part of the step's cache
   * key, so changing an extra re-runs that step.
   */
  extras?: Record<number, Artifact[]>;
  /**
   * Step indexes (into this run's `steps` array) whose cached results
   * must not be read: those steps recompute even when an unchanged
   * input would otherwise hit the cache. Their fresh results are still
   * written to the cache, and because a recomputed step returns a new
   * artifact object, every downstream step's cache key changes with it
   * — so listing one index effectively re-runs that step and
   * everything after it. This backs the builder's "re-run from here".
   */
  bypassCacheIndexes?: ReadonlySet<number>;
}

export interface WorkflowRunResult {
  status: "done" | "cancelled" | "error";
  /** Final artifact when status is "done". */
  output?: Artifact;
  /** Per-step outputs; entries after a failed/cancelled step stay undefined. */
  outputs: (Artifact | undefined)[];
  /** The rejection that ended the run, when status is "error". */
  error?: unknown;
  /** Index of the step at which the run stopped, when not "done". */
  failedIndex?: number;
}

/* ------------------------- cache key construction ------------------------ */

const artifactIds = new WeakMap<Artifact, number>();
let nextArtifactId = 1;

function artifactIdentity(artifact: Artifact): string {
  let id = artifactIds.get(artifact);
  if (id === undefined) {
    id = nextArtifactId;
    nextArtifactId += 1;
    artifactIds.set(artifact, id);
  }
  return `${id}:${artifactByteSize(artifact)}`;
}

/** JSON.stringify with recursively sorted object keys, so key order in a config object never changes the hash. */
function stableStringify(value: unknown): string {
  if (value === null || typeof value !== "object") {
    return JSON.stringify(value) ?? "undefined";
  }
  if (Array.isArray(value)) {
    return `[${value.map((item) => stableStringify(item)).join(",")}]`;
  }
  const record = value as Record<string, unknown>;
  const keys = Object.keys(record).sort();
  const parts = keys.map((key) => `${JSON.stringify(key)}:${stableStringify(record[key])}`);
  return `{${parts.join(",")}}`;
}

function isAbortError(error: unknown): boolean {
  return (
    error instanceof Error && error.name === "AbortError"
  ) || (typeof DOMException !== "undefined" && error instanceof DOMException && error.name === "AbortError");
}

/* --------------------------------- runner -------------------------------- */

/**
 * Maximum number of step results a runner keeps cached. Outputs are
 * full artifacts (images, PDFs, audio up to a step's input limit), so
 * an unbounded cache would pin every intermediate result of a session
 * in memory. 32 entries comfortably covers re-running and editing a
 * realistic chain while keeping the worst case bounded.
 */
export const MAX_CACHE_ENTRIES = 32;

export class WorkflowRunner {
  private readonly cache = new Map<string, Artifact>();

  clearCache(): void {
    this.cache.clear();
  }

  /**
   * Drop every cached result produced by the given step ids, whatever
   * input or config created them. Returns how many entries were
   * removed. Other steps' entries survive, so an unchanged prefix of
   * a chain still reuses its results on the next run.
   */
  invalidateStepIds(stepIds: Iterable<string>): number {
    const prefixes = [...stepIds].map((id) => `${id}|`);
    if (prefixes.length === 0) return 0;
    let removed = 0;
    for (const key of [...this.cache.keys()]) {
      if (prefixes.some((prefix) => key.startsWith(prefix))) {
        this.cache.delete(key);
        removed += 1;
      }
    }
    return removed;
  }

  /** Insert a result, evicting oldest-inserted entries beyond the cap. */
  private cacheResult(cacheKey: string, output: Artifact): void {
    this.cache.set(cacheKey, output);
    while (this.cache.size > MAX_CACHE_ENTRIES) {
      const oldest = this.cache.keys().next().value as string | undefined;
      if (oldest === undefined) break;
      this.cache.delete(oldest);
    }
  }

  async run(
    steps: readonly WorkflowStepRef[],
    initial: Artifact,
    opts?: RunWorkflowOptions,
  ): Promise<WorkflowRunResult> {
    const signal = opts?.signal;
    // Read through a function so TypeScript does not narrow the flag
    // after the loop-top check — it can flip at any await point.
    const isAborted = (): boolean => signal?.aborted === true;
    const emit = (event: StepEvent): void => {
      opts?.onStepEvent?.(event);
    };
    const outputs: (Artifact | undefined)[] = steps.map(() => undefined);
    let current = initial;

    const cancelled = (index: number, stepId: string): WorkflowRunResult => {
      emit({ type: "run-cancelled", index, stepId });
      return { status: "cancelled", outputs, failedIndex: index };
    };
    const failed = (index: number, stepId: string, error: unknown): WorkflowRunResult => {
      emit({ type: "step-error", index, stepId, error });
      return { status: "error", outputs, error, failedIndex: index };
    };

    for (let index = 0; index < steps.length; index += 1) {
      const ref = steps[index] as WorkflowStepRef;
      const step: StepDef | undefined = getStep(ref.stepId);
      if (step === undefined) {
        return failed(index, ref.stepId, new Error(`Unknown step "${ref.stepId}"`));
      }
      if (isAborted()) {
        return cancelled(index, step.id);
      }
      if (!stepAcceptsInput(step, current.kind)) {
        return failed(
          index,
          step.id,
          new Error(
            `Step "${step.id}" does not accept a "${current.kind}" artifact`,
          ),
        );
      }
      const maxInputBytes = step.limits?.maxInputBytes;
      if (maxInputBytes !== undefined && artifactByteSize(current) > maxInputBytes) {
        return failed(
          index,
          step.id,
          new Error(
            `Input for step "${step.id}" exceeds its ${maxInputBytes}-byte limit`,
          ),
        );
      }

      const config = resolveStepConfig(step, ref.config);
      const extras = opts?.extras?.[index];
      const extrasKey =
        extras === undefined ? "" : `|extras:${extras.map(artifactIdentity).join(",")}`;
      const cacheKey = `${step.id}|${artifactIdentity(current)}|${stableStringify(config)}${extrasKey}`;
      const cachedOutput =
        opts?.bypassCacheIndexes?.has(index) === true ? undefined : this.cache.get(cacheKey);
      if (cachedOutput !== undefined) {
        emit({ type: "step-start", index, stepId: step.id });
        outputs[index] = cachedOutput;
        current = cachedOutput;
        emit({ type: "step-done", index, stepId: step.id, output: cachedOutput, cached: true });
        continue;
      }

      emit({ type: "step-start", index, stepId: step.id });
      // Steps always receive a real AbortSignal, even when the caller
      // did not provide one (a never-aborting controller in that case).
      const stepSignal = signal ?? new AbortController().signal;
      let output: Artifact;
      try {
        output = await step.run(current, config, {
          signal: stepSignal,
          onProgress: (fraction) => {
            emit({ type: "step-progress", index, stepId: step.id, fraction });
          },
          ...(extras !== undefined ? { extraInputs: extras } : {}),
        });
      } catch (error) {
        if (isAbortError(error) || isAborted()) {
          return cancelled(index, step.id);
        }
        return failed(index, step.id, error);
      }
      if (step.output !== "same" && output.kind !== step.output) {
        return failed(
          index,
          step.id,
          new Error(
            `Step "${step.id}" declared output "${step.output}" but returned "${output.kind}"`,
          ),
        );
      }
      this.cacheResult(cacheKey, output);
      outputs[index] = output;
      current = output;
      emit({ type: "step-done", index, stepId: step.id, output, cached: false });
    }

    emit({ type: "run-done", output: current });
    return { status: "done", output: current, outputs };
  }
}

/** Shared runner behind runWorkflow(); its cache survives across calls. */
const defaultRunner = new WorkflowRunner();

export function runWorkflow(
  steps: readonly WorkflowStepRef[],
  initial: Artifact,
  opts?: RunWorkflowOptions,
): Promise<WorkflowRunResult> {
  return defaultRunner.run(steps, initial, opts);
}

/** Drop every cached step result held by the shared runner. */
export function clearWorkflowCache(): void {
  defaultRunner.clearCache();
}
