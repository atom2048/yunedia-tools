/**
 * OCR step for the engine, built on tesseract.js.
 *
 * Extracted from apps/media ImageOcr (audit §3.3): dynamic-import
 * tesseract.js inside the run, create one worker, recognize, and
 * always terminate the worker in a finally. The app creates and
 * terminates a worker per run; the engine keeps that lifecycle (a
 * workflow step must not leak a worker between runs).
 *
 * Cancellation: tesseract.js has no abort API, so an abort terminates
 * the worker — the in-flight recognize() then rejects, and the
 * runner reports the step as cancelled.
 */

import { registerSteps } from "./registry.js";
import type { StepDef } from "./types.js";
import { textArtifact } from "./types.js";
import { MAX_IMAGE_INPUT_BYTES } from "./image.js";

/** Structural minimum of the tesseract.js worker this step uses. */
interface TesseractWorkerLike {
  recognize: (image: Blob) => Promise<{ data: { text: string } }>;
  terminate: () => Promise<unknown>;
}

interface TesseractLoggerMessage {
  status: string;
  progress: number;
}

const OCR_LANGS = ["eng", "jpn", "eng+jpn"] as const;

/** Recognize the text in an image, on-device (tesseract.js). */
export const ocrRecognizeStep: StepDef = {
  id: "ocr.recognize",
  title: "Recognize text (OCR)",
  input: "image",
  output: "text",
  privacy: "local",
  limits: { maxInputBytes: MAX_IMAGE_INPUT_BYTES },
  config: [
    {
      key: "lang",
      label: "Language",
      type: "select",
      options: [...OCR_LANGS],
      default: "eng",
    },
  ],
  run: async (input, config, ctx) => {
    if (input.kind !== "image") {
      throw new Error(`Step "ocr.recognize" requires an image artifact, got "${input.kind}"`);
    }
    const lang =
      typeof config.lang === "string" && (OCR_LANGS as readonly string[]).includes(config.lang)
        ? config.lang
        : "eng";
    if (ctx.signal.aborted) {
      const error = new Error("The operation was aborted");
      error.name = "AbortError";
      throw error;
    }

    const tesseract = await import("tesseract.js");
    const createWorker = tesseract.createWorker as unknown as (
      langs: string,
      oem: unknown,
      options: { logger: (message: TesseractLoggerMessage) => void },
    ) => Promise<TesseractWorkerLike>;

    let worker: TesseractWorkerLike | undefined;
    // Aborting terminates the worker: the pending recognize() rejects
    // and the finally below still runs (terminate is idempotent here —
    // a second call on a terminated worker resolves harmlessly).
    const onAbort = (): void => {
      if (worker !== undefined) void worker.terminate().catch(() => undefined);
    };
    ctx.signal.addEventListener("abort", onAbort, { once: true });
    try {
      worker = await createWorker(lang, tesseract.OEM.DEFAULT, {
        logger: (message) => {
          // Only the recognition phase has meaningful 0..1 progress;
          // the loading phases report their own per-file progress,
          // which would read as the step jumping backwards.
          if (message.status === "recognizing text") {
            ctx.onProgress?.(message.progress);
          }
        },
      });
      const result = await worker.recognize(input.blob);
      if (ctx.signal.aborted) {
        const error = new Error("The operation was aborted");
        error.name = "AbortError";
        throw error;
      }
      return textArtifact(result.data.text, {
        ...(input.name !== undefined ? { name: input.name } : {}),
        meta: { ...(input.meta ?? {}), lang },
      });
    } finally {
      ctx.signal.removeEventListener("abort", onAbort);
      if (worker !== undefined) {
        await worker.terminate().catch(() => undefined);
      }
    }
  },
};

export const ocrSteps: readonly StepDef[] = [ocrRecognizeStep];

/** Register all OCR steps (skips any already registered). */
export function registerOcrSteps(): void {
  registerSteps(ocrSteps);
}
