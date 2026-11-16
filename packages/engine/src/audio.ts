/**
 * Audio steps for the engine: on-device speech recognition with
 * @huggingface/transformers (Whisper), following apps/ai
 * AiTranscription + lib/transformers (audit §5.1).
 *
 * The transformers runtime is loaded ONLY through the dynamic import
 * inside the step's run — never at module import time — and model
 * weights download from Hugging Face on first use, then stay in the
 * browser's transformers cache. The audio itself is never uploaded:
 * decoding and inference are entirely on-device. The pipeline cache
 * lives at module level here (the audit asked the engine module, not
 * a component, to own it), keyed by model id.
 *
 * Cancellation honesty: transformers.js cannot abort an inference
 * that is already running, and its internal 30s chunking exposes no
 * between-chunk hook. The step therefore checks the signal before
 * decoding and again before inference, and — if the signal fired
 * while inference was in flight — discards the result and throws an
 * AbortError, which the runner reports as a cancelled step. The
 * in-flight inference itself runs to completion in the background;
 * nothing is uploaded or persisted either way.
 */

import { registerSteps } from "./registry.js";
import type { StepDef } from "./types.js";
import { textArtifact } from "./types.js";

/** Same 50 MiB input cap family as the media steps. */
export const MAX_AUDIO_INPUT_BYTES = 50 * 1024 * 1024;

export const WHISPER_MODELS = ["Xenova/whisper-tiny", "Xenova/whisper-base"] as const;

interface TransformersProgressInfo {
  status?: string;
  file?: string;
  progress?: number;
  loaded?: number;
  total?: number;
}

/** A transformers.js ASR pipeline callable, loosely typed on purpose. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AsrPipeline = (input: any, options?: any) => Promise<any>;

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const pipelineCache = new Map<string, Promise<any>>();

function abortError(): Error {
  const error = new Error("The operation was aborted");
  error.name = "AbortError";
  return error;
}

/**
 * Decode an audio ArrayBuffer to 16 kHz mono Float32 samples — the
 * format Whisper expects. Moved from AiTranscription.tsx: decode with
 * a throwaway AudioContext, resample through an OfflineAudioContext.
 */
export async function decodeTo16kMono(data: ArrayBuffer): Promise<Float32Array> {
  const ctx = new AudioContext();
  let buffer: AudioBuffer;
  try {
    buffer = await ctx.decodeAudioData(data);
  } finally {
    await ctx.close();
  }
  const offline = new OfflineAudioContext(
    1,
    Math.max(1, Math.ceil(buffer.duration * 16000)),
    16000,
  );
  const source = offline.createBufferSource();
  source.buffer = buffer;
  source.connect(offline.destination);
  source.start();
  const rendered = await offline.startRendering();
  return rendered.getChannelData(0);
}

/**
 * Map transformers.js per-file download progress onto one 0..1
 * fraction for ctx.onProgress: each file contributes its latest
 * progress (0..100 -> 0..1), averaged over the files seen so far.
 */
function makeProgressMapper(
  onProgress: ((fraction: number) => void) | undefined,
): (info: TransformersProgressInfo) => void {
  const perFile = new Map<string, number>();
  return (info) => {
    if (onProgress === undefined) return;
    if (info.status === "progress" && info.file && typeof info.progress === "number") {
      perFile.set(info.file, Math.min(1, Math.max(0, info.progress / 100)));
    } else if (info.status === "done" && info.file) {
      perFile.set(info.file, 1);
    } else {
      return;
    }
    let sum = 0;
    for (const fraction of perFile.values()) sum += fraction;
    onProgress(sum / perFile.size);
  };
}

async function loadAsrPipeline(
  model: string,
  onProgress: ((fraction: number) => void) | undefined,
): Promise<AsrPipeline> {
  let cached = pipelineCache.get(model);
  if (cached === undefined) {
    cached = (async () => {
      const { pipeline } = await import("@huggingface/transformers");
      return pipeline("automatic-speech-recognition", model, {
        device: "wasm",
        dtype: "q8",
        progress_callback: makeProgressMapper(onProgress),
      });
    })();
    pipelineCache.set(model, cached);
    // A failed load (offline first use, CDN unreachable) must not
    // poison the cache for the next run.
    cached.catch(() => {
      if (pipelineCache.get(model) === cached) pipelineCache.delete(model);
    });
  }
  return (await cached) as AsrPipeline;
}

/** Transcribe an audio artifact to text, entirely on-device. */
export const audioTranscribeStep: StepDef = {
  id: "audio.transcribe",
  title: "Transcribe audio",
  input: "audio",
  output: "text",
  privacy: "local",
  limits: { maxInputBytes: MAX_AUDIO_INPUT_BYTES },
  config: [
    {
      key: "model",
      label: "Model",
      type: "select",
      options: [...WHISPER_MODELS],
      default: "Xenova/whisper-tiny",
    },
  ],
  run: async (input, config, ctx) => {
    if (input.kind !== "audio") {
      throw new Error(
        `Step "audio.transcribe" requires an audio artifact, got "${input.kind}"`,
      );
    }
    if (ctx.signal.aborted) throw abortError();
    if (typeof AudioContext === "undefined" || typeof OfflineAudioContext === "undefined") {
      throw new Error(
        'Step "audio.transcribe" requires a browser audio environment (AudioContext/OfflineAudioContext unavailable)',
      );
    }
    const model =
      typeof config.model === "string" &&
      (WHISPER_MODELS as readonly string[]).includes(config.model)
        ? config.model
        : "Xenova/whisper-tiny";

    const pipe = await loadAsrPipeline(model, ctx.onProgress);
    if (ctx.signal.aborted) throw abortError();
    const samples = await decodeTo16kMono(await input.blob.arrayBuffer());
    if (ctx.signal.aborted) throw abortError();
    // See the module header: an in-flight inference cannot be
    // aborted; if the user cancels during it, the result is discarded
    // below instead of being delivered.
    const out = await pipe(samples, {
      chunk_length_s: 30,
      stride_length_s: 5,
      return_timestamps: false,
    });
    if (ctx.signal.aborted) throw abortError();
    const text = typeof out?.text === "string" ? (out.text as string) : "";
    return textArtifact(text, {
      ...(input.name !== undefined ? { name: input.name } : {}),
      meta: { ...(input.meta ?? {}), model },
    });
  },
};

export const audioSteps: readonly StepDef[] = [audioTranscribeStep];

/** Register all audio steps (skips any already registered). */
export function registerAudioSteps(): void {
  registerSteps(audioSteps);
}
