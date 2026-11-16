/**
 * Batch runner: many independent inputs through one step chain.
 *
 * Where WorkflowRunner runs a single artifact through a chain, the
 * batch runner runs a list of artifacts through the SAME chain, one
 * full chain execution per item, with a bounded number of items in
 * flight at once. Items are fully independent: an item whose chain
 * fails (or exceeds a step's declared input limit — the per-step
 * checks live in WorkflowRunner and are inherited unchanged) is
 * recorded as an error for that item only and never aborts the
 * others. Results are always reported in input order, regardless of
 * completion order.
 *
 * Cancellation stops scheduling new items and aborts the in-flight
 * ones through the shared AbortSignal: in-flight items end as
 * "cancelled", items that never started keep the "skipped" status,
 * and everything already finished keeps its result — a cancelled
 * batch still returns its partial results.
 *
 * Retries build on the last runBatch() call: retryFailed() re-runs
 * only the items whose last status is "error", and retryItem()
 * re-runs one item (error, skipped or cancelled). Successful items
 * are never recomputed by a retry.
 *
 * The batch runner delegates each item to a WorkflowRunner (its own
 * by default, or a shared one passed to the constructor), so the
 * per-step cache is shared across items and across retries: an
 * unchanged prefix of a retried item's chain is served from cache
 * exactly as in a single run. Concurrent items racing on the same
 * cache key may both compute — the cache is a reuse optimization,
 * never a correctness requirement.
 */

import { WorkflowRunner } from "./runner.js";
import type { RunWorkflowOptions, WorkflowRunResult, WorkflowStepRef } from "./runner.js";
import type { Artifact } from "./types.js";

/** Default number of items processed at the same time. */
export const DEFAULT_BATCH_CONCURRENCY = 2;

export type BatchItemStatus = "done" | "error" | "cancelled" | "skipped";

export interface BatchItemResult {
  /** Position in the input list; results are stored and returned in this order. */
  index: number;
  status: BatchItemStatus;
  /** Final artifact when status is "done". */
  output?: Artifact;
  /** Per-step outputs of this item's chain (undefined past a failure). */
  outputs: (Artifact | undefined)[];
  /** The rejection that ended this item's chain, when status is "error". */
  error?: unknown;
  /** Index of the step at which this item's chain stopped, when not "done". */
  failedStepIndex?: number;
}

export type BatchEvent =
  | { type: "item-start"; index: number }
  | {
      type: "item-progress";
      index: number;
      /** Whole-chain progress of this item, 0..1 (step index + in-step fraction, over the step count). */
      fraction: number;
    }
  | { type: "item-done"; index: number; result: BatchItemResult }
  | { type: "batch-done"; results: readonly BatchItemResult[]; cancelled: boolean };

export interface BatchOptions {
  /** Maximum items in flight at once. Defaults to DEFAULT_BATCH_CONCURRENCY; values below 1 are clamped to 1. */
  concurrency?: number;
  /** Aborts in-flight items and stops scheduling new ones; partial results are still returned. */
  signal?: AbortSignal;
  onBatchEvent?: (event: BatchEvent) => void;
  /**
   * Options forwarded to every item's WorkflowRunner.run (extras,
   * bypassCacheIndexes). Signal and step events are managed by the
   * batch runner itself and cannot be overridden here.
   */
  runOptions?: Omit<RunWorkflowOptions, "signal" | "onStepEvent">;
}

export interface BatchSummary {
  /** One result per input item, in input order. */
  results: BatchItemResult[];
  /** True when the pass ended because the caller's signal aborted. */
  cancelled: boolean;
}

export class WorkflowBatchRunner {
  private readonly runner: WorkflowRunner;
  private steps: readonly WorkflowStepRef[] = [];
  private items: readonly Artifact[] = [];
  private results: BatchItemResult[] = [];
  private hasRun = false;

  constructor(runner: WorkflowRunner = new WorkflowRunner()) {
    this.runner = runner;
  }

  /** The results of the latest pass, in input order (empty before the first run). */
  get lastResults(): readonly BatchItemResult[] {
    return this.results;
  }

  /**
   * Run every item through the chain. Replaces any previous batch
   * state; use retryFailed()/retryItem() to re-run part of THIS
   * batch afterwards.
   */
  async runBatch(
    steps: readonly WorkflowStepRef[],
    items: readonly Artifact[],
    opts?: BatchOptions,
  ): Promise<BatchSummary> {
    this.steps = steps;
    this.items = items;
    this.results = items.map((_, index) => ({
      index,
      status: "skipped" as const,
      outputs: steps.map(() => undefined),
    }));
    this.hasRun = true;
    const cancelled = await this.runIndexes(
      items.map((_, index) => index),
      opts,
    );
    return this.finish(cancelled, opts);
  }

  /** Re-run only the items whose last status is "error". */
  async retryFailed(opts?: BatchOptions): Promise<BatchSummary> {
    this.assertHasRun("retryFailed");
    const indexes = this.results
      .filter((result) => result.status === "error")
      .map((result) => result.index);
    const cancelled = await this.runIndexes(indexes, opts);
    return this.finish(cancelled, opts);
  }

  /**
   * Re-run one item whose last status is "error", "skipped" or
   * "cancelled". A "done" item is returned unchanged (never
   * recomputed).
   */
  async retryItem(index: number, opts?: BatchOptions): Promise<BatchSummary> {
    this.assertHasRun("retryItem");
    const current = this.results[index];
    if (current === undefined) {
      throw new Error(`Batch item ${index} does not exist`);
    }
    if (current.status === "done") {
      return { results: [...this.results], cancelled: false };
    }
    const cancelled = await this.runIndexes([index], opts);
    return this.finish(cancelled, opts);
  }

  private assertHasRun(method: string): void {
    if (!this.hasRun) {
      throw new Error(`WorkflowBatchRunner.${method} called before any runBatch()`);
    }
  }

  private finish(cancelled: boolean, opts?: BatchOptions): BatchSummary {
    const results = [...this.results];
    opts?.onBatchEvent?.({ type: "batch-done", results, cancelled });
    return { results, cancelled };
  }

  /**
   * Worker-pool over the given item indexes: at most `concurrency`
   * items are inside WorkflowRunner.run at any moment. Once the
   * signal aborts, workers stop dequeuing; items never dequeued keep
   * their previous status.
   */
  private async runIndexes(indexes: readonly number[], opts?: BatchOptions): Promise<boolean> {
    const requested = opts?.concurrency ?? DEFAULT_BATCH_CONCURRENCY;
    const concurrency = Number.isFinite(requested)
      ? Math.max(1, Math.floor(requested))
      : DEFAULT_BATCH_CONCURRENCY;
    const signal = opts?.signal;
    let cursor = 0;
    let cancelled = signal?.aborted === true;

    const worker = async (): Promise<void> => {
      for (;;) {
        if (signal?.aborted === true) {
          cancelled = true;
          return;
        }
        const itemIndex = indexes[cursor];
        cursor += 1;
        if (itemIndex === undefined) return;
        await this.runOne(itemIndex, opts);
      }
    };

    const workerCount = Math.min(concurrency, indexes.length);
    await Promise.all(Array.from({ length: workerCount }, () => worker()));
    if (signal?.aborted === true) cancelled = true;
    return cancelled;
  }

  private async runOne(index: number, opts?: BatchOptions): Promise<void> {
    const artifact = this.items[index] as Artifact;
    const emit = opts?.onBatchEvent;
    const totalSteps = Math.max(this.steps.length, 1);
    emit?.({ type: "item-start", index });
    emit?.({ type: "item-progress", index, fraction: 0 });
    const result: WorkflowRunResult = await this.runner.run(this.steps, artifact, {
      ...(opts?.runOptions ?? {}),
      ...(opts?.signal !== undefined ? { signal: opts.signal } : {}),
      onStepEvent: (event) => {
        if (event.type === "step-progress") {
          emit?.({
            type: "item-progress",
            index,
            fraction: (event.index + event.fraction) / totalSteps,
          });
        } else if (event.type === "step-done") {
          emit?.({ type: "item-progress", index, fraction: (event.index + 1) / totalSteps });
        }
      },
    });
    const itemResult: BatchItemResult = {
      index,
      status:
        result.status === "done" ? "done" : result.status === "cancelled" ? "cancelled" : "error",
      outputs: result.outputs,
      ...(result.output !== undefined ? { output: result.output } : {}),
      ...(result.error !== undefined ? { error: result.error } : {}),
      ...(result.failedIndex !== undefined ? { failedStepIndex: result.failedIndex } : {}),
    };
    this.results[index] = itemResult;
    emit?.({ type: "item-done", index, result: itemResult });
  }
}

/** Shared batch runner behind runBatch(); its state backs the retry helpers' semantics per call site — prefer an explicit WorkflowBatchRunner instance when retries are needed. */
const defaultBatchRunner = new WorkflowBatchRunner();

export function runBatch(
  steps: readonly WorkflowStepRef[],
  items: readonly Artifact[],
  opts?: BatchOptions,
): Promise<BatchSummary> {
  return defaultBatchRunner.runBatch(steps, items, opts);
}
