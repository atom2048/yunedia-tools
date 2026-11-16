/**
 * Lazy ffmpeg.wasm engine for the video processing tools.
 *
 * The engine is a self-hosted, single-thread @ffmpeg/core build
 * (public/ffmpeg/, copied from node_modules at build time by
 * scripts/copy-ffmpeg-assets.mjs — no CDN, no cross-origin isolation,
 * no SharedArrayBuffer). Nothing is downloaded until the user presses
 * the explicit "load engine" button in a tool; the UI states the real
 * download size (ENGINE_DOWNLOAD_BYTES) before that happens.
 *
 * Cancellation follows the generation-guard pattern canonical in
 * apps/ai/src/lib/model-run.ts (RunGuard): cancel() bumps the
 * generation and terminates the worker — @ffmpeg/ffmpeg's terminate()
 * rejects every pending call, so a cancelled run unwinds immediately
 * instead of leaving a hung promise — and any late continuation finds
 * its generation stale and discards its result. The next run lazily
 * loads a fresh worker, so the engine is reusable after a cancel.
 */

import type { FFmpeg } from "@ffmpeg/ffmpeg";
import type { BuiltJob } from "./ffmpeg-args";

/**
 * Total download size of the engine assets, in bytes: ffmpeg-core.js
 * 111,804 + ffmpeg-core.wasm 32,232,419 + worker.js 5,085 + const.js
 * 1,016 + errors.js 332, measured 2026-11-16 against @ffmpeg/core
 * 0.12.10 and @ffmpeg/ffmpeg 0.12.15. Update when versions change.
 */
export const ENGINE_DOWNLOAD_BYTES = 32_350_656;

/** Same-origin URLs of the copied engine assets. */
const CORE_URL = "/ffmpeg/ffmpeg-core.js";
const WORKER_URL = "/ffmpeg/worker.js";
const FFMPEG_BASE = "/ffmpeg/";
const WASM_PARTS_MANIFEST_URL = "/ffmpeg/ffmpeg-core.parts.json";

/**
 * Joins byte parts into one buffer, in order. Pure; the wasm binary
 * is split only at the transport layer (Workers Static Assets caps a
 * single file at 26,214,400 bytes and the core wasm is 32,232,419),
 * so concatenation restores the exact original bytes.
 */
export function joinByteParts(parts: Uint8Array[]): Uint8Array {
  const total = parts.reduce((sum, part) => sum + part.length, 0);
  const joined = new Uint8Array(total);
  let offset = 0;
  for (const part of parts) {
    joined.set(part, offset);
    offset += part.length;
  }
  return joined;
}

/** Absolute asset URLs for a parts manifest, in load order. Pure. */
export function wasmPartUrls(manifest: { parts: string[] }): string[] {
  return manifest.parts.map((name) => FFMPEG_BASE + name);
}

/** Thrown (as a rejection) when a run was cancelled by the user. */
export class EngineCancelledError extends Error {
  constructor() {
    super("cancelled");
    this.name = "EngineCancelledError";
  }
}

export interface EngineFile {
  name: string;
  data: Uint8Array;
}

type ProgressFn = (ratio: number) => void;

export class FfmpegEngine {
  private ffmpeg: FFmpeg | null = null;
  private loaded = false;
  private loading: Promise<void> | null = null;
  private generation = 0;
  private progressFn: ProgressFn | null = null;
  private wasmBlobUrl: string | null = null;

  /**
   * Fetches the split wasm parts, joins them, and returns a blob URL
   * for the core loader. The blob URL stays valid until cancel() —
   * the core fetches it from inside its worker during load().
   */
  private async fetchWasmBlobUrl(): Promise<string> {
    const manifestRes = await fetch(WASM_PARTS_MANIFEST_URL);
    if (!manifestRes.ok) throw new Error("failed to fetch the engine manifest");
    const manifest = (await manifestRes.json()) as { parts: string[]; totalBytes: number };
    const buffers: Uint8Array[] = [];
    for (const url of wasmPartUrls(manifest)) {
      const res = await fetch(url);
      if (!res.ok) throw new Error(`failed to fetch engine part ${url}`);
      buffers.push(new Uint8Array(await res.arrayBuffer()));
    }
    const joined = joinByteParts(buffers);
    if (joined.length !== manifest.totalBytes) {
      throw new Error("engine parts did not reassemble to the expected size");
    }
    return URL.createObjectURL(new Blob([joined as BlobPart], { type: "application/wasm" }));
  }

  get isLoaded(): boolean {
    return this.loaded;
  }

  /** Loads the engine (idempotent; concurrent calls share one load). */
  async load(): Promise<void> {
    if (this.loaded) return;
    if (this.loading) return this.loading;
    const gen = this.generation;
    this.loading = (async () => {
      const { FFmpeg } = await import("@ffmpeg/ffmpeg");
      const instance = new FFmpeg();
      instance.on("progress", ({ progress }) => {
        if (this.progressFn) {
          const ratio = Math.min(1, Math.max(0, progress));
          if (Number.isFinite(ratio)) this.progressFn(ratio);
        }
      });
      this.wasmBlobUrl = await this.fetchWasmBlobUrl();
      await instance.load({
        classWorkerURL: WORKER_URL,
        coreURL: CORE_URL,
        wasmURL: this.wasmBlobUrl,
      });
      if (gen !== this.generation) {
        // Cancelled while loading: drop this instance entirely.
        instance.terminate();
        throw new EngineCancelledError();
      }
      this.ffmpeg = instance;
      this.loaded = true;
    })();
    try {
      await this.loading;
    } finally {
      this.loading = null;
    }
  }

  /**
   * Runs a built job: writes the input files, executes the passes in
   * order (progress is aggregated across passes), reads the output
   * back as a Blob, and removes the virtual files again. Rejects with
   * EngineCancelledError when cancelled.
   */
  async run(job: BuiltJob, files: EngineFile[], onProgress?: ProgressFn): Promise<Blob> {
    if (!this.loaded || !this.ffmpeg) await this.load();
    const ffmpeg = this.ffmpeg!;
    const gen = this.generation;
    const written: string[] = [];
    try {
      for (const file of files) {
        await ffmpeg.writeFile(file.name, file.data);
        written.push(file.name);
      }
      const totalPasses = job.passes.length;
      for (let i = 0; i < totalPasses; i++) {
        const passBase = i / totalPasses;
        const passScale = 1 / totalPasses;
        this.progressFn = onProgress
          ? (ratio) => onProgress(passBase + ratio * passScale)
          : null;
        const code = await ffmpeg.exec(job.passes[i]!);
        if (gen !== this.generation) throw new EngineCancelledError();
        if (code !== 0) {
          throw new Error(`ffmpeg exited with code ${code}`);
        }
      }
      const data = await ffmpeg.readFile(job.outputName);
      if (typeof data === "string") throw new Error("unexpected text output from ffmpeg");
      return new Blob([data as BlobPart], { type: job.outputMime });
    } catch (err) {
      if (gen !== this.generation) throw new EngineCancelledError();
      throw err;
    } finally {
      this.progressFn = null;
      // Best-effort cleanup of the virtual filesystem.
      for (const name of [...written, job.outputName, "palette.png"]) {
        try {
          await ffmpeg.deleteFile(name);
        } catch {
          /* file may not exist (failed run) — cleanup is best-effort */
        }
      }
    }
  }

  /**
   * Cancels the in-flight run (or load): terminates the worker, which
   * rejects pending calls, and invalidates the current generation so
   * late continuations discard their results. The engine can be used
   * again afterwards; the next run reloads it.
   */
  cancel(): void {
    this.generation += 1;
    if (this.ffmpeg) {
      this.ffmpeg.terminate();
      this.loaded = false;
    }
    if (this.wasmBlobUrl) {
      URL.revokeObjectURL(this.wasmBlobUrl);
      this.wasmBlobUrl = null;
    }
  }
}

/** One shared engine per page (the worker is heavy; never two). */
export const sharedEngine = new FfmpegEngine();
