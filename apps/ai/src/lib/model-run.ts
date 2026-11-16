/**
 * Shared execution scaffolding for the on-device model tools
 * (Phase Q2). Before this module, AiTranscription, ImageClassification
 * and SemanticSearch each hand-rolled the same four pieces:
 *
 *   1. a generation counter that invalidates an in-flight run when the
 *      user cancels (the late result is then discarded),
 *   2. a module-level pipeline cache filled through a dynamic
 *      import() of @huggingface/transformers,
 *   3. WebGPU / WebAssembly capability detection (in ModelEnvironment),
 *   4. transformers-cache presence checks and deletion (also in
 *      ModelEnvironment).
 *
 * They live here once, as small pure/injectable units so they can be
 * unit-tested without a browser or a model download. The components
 * keep their own UI state and strings; this module owns no DOM.
 *
 * Cancellation vocabulary used across the AI tools (see
 * docs/ai-execution.md): transformers.js offers no way to interrupt
 * an inference that is already running, so a "cancel" here means the
 * generation is invalidated — UI returns to idle immediately and the
 * late result is dropped. Work that is structured as a loop (the
 * semantic-search embedding loop, chunked translation) additionally
 * stops between iterations, which is a real stop of the remaining
 * work. Nothing in this module claims otherwise.
 */

import {
  loadTransformers,
  type AnyPipeline,
  type ProgressFn,
} from "./transformers";
import { MODEL_CACHE_NAME } from "./model-info";

/* ------------------------------ RunGuard -------------------------------- */

/**
 * Generation-counter run guard. `begin()` starts a run and returns
 * its generation; `cancel()` (or a newer `begin()`) invalidates every
 * earlier generation. Async continuations capture their generation
 * and check `isCurrent(gen)` before touching UI state, so a cancelled
 * run's late completion is silently discarded and can never clobber
 * the state of a run started afterwards.
 */
export class RunGuard {
  private generation = 0;

  /** Start a new run, invalidating any previous one. */
  begin(): number {
    this.generation += 1;
    return this.generation;
  }

  /** Invalidate the current run without starting a new one. */
  cancel(): void {
    this.generation += 1;
  }

  /** True while `gen` is the latest generation. */
  isCurrent(gen: number): boolean {
    return gen === this.generation;
  }

  /** The latest generation (0 before the first `begin()`). */
  get current(): number {
    return this.generation;
  }
}

/* --------------------------- capability detection ------------------------ */

/** Structural minimum of `navigator.gpu` the detection needs. */
export interface GpuLike {
  requestAdapter?: () => Promise<unknown>;
}

/** Injectable environment for capability detection (tests pass fakes). */
export interface CapabilityEnv {
  gpu?: GpuLike | null;
  webAssemblyValidate?: ((bytes: Uint8Array) => boolean) | null;
}

export interface Capabilities {
  /** A WebGPU adapter could actually be obtained. */
  webgpu: boolean;
  /** WebAssembly validates a minimal module. */
  wasm: boolean;
}

function defaultEnv(): CapabilityEnv {
  const nav =
    typeof navigator !== "undefined"
      ? (navigator as unknown as { gpu?: GpuLike })
      : undefined;
  return {
    gpu: nav?.gpu ?? null,
    // The argument is always the minimal header below; validate a
    // fresh literal so the DOM BufferSource typing is satisfied
    // without a cast.
    webAssemblyValidate:
      typeof WebAssembly === "object" && typeof WebAssembly.validate === "function"
        ? () => WebAssembly.validate(new Uint8Array([0, 97, 115, 109, 1, 0, 0, 0]))
        : null,
  };
}

/** The 8-byte header of an empty WebAssembly module. */
const WASM_HEADER = new Uint8Array([0, 97, 115, 109, 1, 0, 0, 0]);

/** True when WebAssembly is present and validates a minimal module. */
export function detectWasm(env: CapabilityEnv = defaultEnv()): boolean {
  try {
    if (typeof env.webAssemblyValidate !== "function") return false;
    return env.webAssemblyValidate(WASM_HEADER) === true;
  } catch {
    return false;
  }
}

/**
 * True only when a WebGPU adapter can actually be obtained — a
 * present-but-unusable `navigator.gpu` (no adapter) reports false.
 */
export async function detectWebGpu(env: CapabilityEnv = defaultEnv()): Promise<boolean> {
  try {
    const gpu = env.gpu;
    if (!gpu || typeof gpu.requestAdapter !== "function") return false;
    const adapter = await gpu.requestAdapter();
    return adapter !== null && adapter !== undefined;
  } catch {
    return false;
  }
}

/** Detect both capabilities (WebGPU asynchronously, WASM synchronously). */
export async function detectCapabilities(
  env: CapabilityEnv = defaultEnv(),
): Promise<Capabilities> {
  return { webgpu: await detectWebGpu(env), wasm: detectWasm(env) };
}

/* ----------------------------- pipeline cache ---------------------------- */

/** Creates a transformers.js pipeline; injectable for tests. */
export type PipelineFactory = (
  task: string,
  model: string,
  options: Record<string, unknown>,
) => Promise<AnyPipeline>;

async function defaultPipelineFactory(
  task: string,
  model: string,
  options: Record<string, unknown>,
): Promise<AnyPipeline> {
  const { pipeline } = await loadTransformers();
  // The transformers.js pipeline() overload union is too large for
  // tsc to represent when called with a dynamic task string; go
  // through the loose PipelineFactory shape instead.
  const create = pipeline as unknown as PipelineFactory;
  return create(task, model, options);
}

/**
 * One pipeline instance per model id, created lazily with the options
 * every tool here uses (device "wasm", dtype "q8", the caller's
 * download-progress callback). A failed creation is NOT cached, so
 * the next run retries the download. A creation that finishes after
 * its run was cancelled IS cached — the model files are downloaded
 * either way, and the next run should not pay for them again; the
 * cancelling run discards the instance via its RunGuard instead.
 */
export class PipelineCache {
  private readonly entries = new Map<string, AnyPipeline>();

  constructor(private readonly factory: PipelineFactory = defaultPipelineFactory) {}

  has(modelId: string): boolean {
    return this.entries.has(modelId);
  }

  async load(
    task: string,
    modelId: string,
    onProgress?: ProgressFn,
  ): Promise<AnyPipeline> {
    const existing = this.entries.get(modelId);
    if (existing) return existing;
    const options: Record<string, unknown> = { device: "wasm", dtype: "q8" };
    if (onProgress) options.progress_callback = onProgress;
    const pipe = await this.factory(task, modelId, options);
    this.entries.set(modelId, pipe);
    return pipe;
  }
}

/* ------------------------------ model cache ------------------------------ */

/** Structural minimum of the Cache Storage API the helpers need. */
export interface CacheStorageLike {
  keys: () => Promise<string[]>;
  delete: (name: string) => Promise<boolean>;
}

function defaultCacheStorage(): CacheStorageLike | null {
  return typeof caches !== "undefined" ? caches : null;
}

/** True when the transformers model cache exists for this origin. */
export async function modelCachePresent(
  storage: CacheStorageLike | null = defaultCacheStorage(),
): Promise<boolean> {
  if (storage === null) return false;
  try {
    return (await storage.keys()).includes(MODEL_CACHE_NAME);
  } catch {
    return false;
  }
}

export type ModelCacheDeleteResult = "deleted" | "absent" | "failed";

/**
 * Delete ONLY the Transformers.js model cache ("transformers-cache").
 * Tool inputs and settings live in localStorage / IndexedDB / other
 * stores, which Cache Storage deletion never touches.
 */
export async function deleteModelCache(
  storage: CacheStorageLike | null = defaultCacheStorage(),
): Promise<ModelCacheDeleteResult> {
  if (storage === null) return "failed";
  try {
    const names = await storage.keys();
    if (!names.includes(MODEL_CACHE_NAME)) return "absent";
    return (await storage.delete(MODEL_CACHE_NAME)) ? "deleted" : "failed";
  } catch {
    return "failed";
  }
}

/* ------------------------------ error surface ---------------------------- */

/** The one-line message for an unknown thrown value. */
export function toErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}
