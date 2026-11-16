/**
 * OCR steps for the engine, built on tesseract.js.
 *
 * Extracted from apps/media ImageOcr (audit §3.3): dynamic-import
 * tesseract.js inside the run, create one worker, recognize, and
 * always terminate the worker in a finally. The app creates and
 * terminates a worker per run; the engine keeps that lifecycle (a
 * workflow step must not leak a worker between runs).
 *
 * Two steps share that lifecycle:
 * - "ocr.recognize" — one image -> its text.
 * - "ocr.recognizeAll" — an image SET (e.g. every rendered page of a
 *   PDF) -> one text with a marker line per page. Pages are
 *   recognized serially on the one worker; a page whose recognition
 *   fails keeps its marker with no text and is reported in
 *   meta.failedPages instead of failing the whole document. Only a
 *   document where EVERY page fails is an error.
 *
 * Cancellation: tesseract.js has no abort API, so an abort terminates
 * the worker — the in-flight recognize() then rejects, and the
 * runner reports the step as cancelled.
 */

import { registerSteps } from "./registry.js";
import type { StepContext, StepDef } from "./types.js";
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

const langConfigField = {
  key: "lang",
  label: "Language",
  type: "select",
  options: [...OCR_LANGS],
  default: "eng",
} as const;

function resolveOcrLang(config: Record<string, unknown>): string {
  return typeof config.lang === "string" && (OCR_LANGS as readonly string[]).includes(config.lang)
    ? config.lang
    : "eng";
}

function abortError(): Error {
  const error = new Error("The operation was aborted");
  error.name = "AbortError";
  return error;
}

function isAbortError(error: unknown): boolean {
  return error instanceof Error && error.name === "AbortError";
}

function throwIfAborted(ctx: StepContext): void {
  if (ctx.signal.aborted) throw abortError();
}

/**
 * Create a tesseract worker wired so that aborting the step context
 * terminates it (the pending recognize() then rejects). The caller
 * owns the worker and must terminate it when done. `onRecognizeProgress`
 * is a mutable sink: the all-pages step points it at the current page's
 * reporter before each recognize() call.
 */
async function createOcrWorker(
  lang: string,
  ctx: StepContext,
  onRecognizeProgress: { current?: (fraction: number) => void },
): Promise<{ worker: TesseractWorkerLike; dispose: () => Promise<void> }> {
  const tesseract = await import("tesseract.js");
  const createWorker = tesseract.createWorker as unknown as (
    langs: string,
    oem: unknown,
    options: { logger: (message: TesseractLoggerMessage) => void },
  ) => Promise<TesseractWorkerLike>;

  let worker: TesseractWorkerLike | undefined;
  // Aborting terminates the worker: the pending recognize() rejects
  // and dispose() still runs (terminate is idempotent here — a second
  // call on a terminated worker resolves harmlessly).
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
          onRecognizeProgress.current?.(message.progress);
        }
      },
    });
  } catch (error) {
    ctx.signal.removeEventListener("abort", onAbort);
    throw error;
  }
  const created = worker;
  return {
    worker: created,
    dispose: async () => {
      ctx.signal.removeEventListener("abort", onAbort);
      await created.terminate().catch(() => undefined);
    },
  };
}

/** Recognize the text in an image, on-device (tesseract.js). */
export const ocrRecognizeStep: StepDef = {
  id: "ocr.recognize",
  title: "Recognize text (OCR)",
  input: "image",
  output: "text",
  privacy: "local",
  limits: { maxInputBytes: MAX_IMAGE_INPUT_BYTES },
  config: [langConfigField],
  run: async (input, config, ctx) => {
    if (input.kind !== "image") {
      throw new Error(`Step "ocr.recognize" requires an image artifact, got "${input.kind}"`);
    }
    const lang = resolveOcrLang(config);
    throwIfAborted(ctx);

    const progressSink: { current?: (fraction: number) => void } = {
      current: (fraction) => ctx.onProgress?.(fraction),
    };
    const { worker, dispose } = await createOcrWorker(lang, ctx, progressSink);
    try {
      const result = await worker.recognize(input.blob);
      throwIfAborted(ctx);
      return textArtifact(result.data.text, {
        ...(input.name !== undefined ? { name: input.name } : {}),
        meta: { ...(input.meta ?? {}), lang },
      });
    } finally {
      await dispose();
    }
  },
};

/* --------------------------- all-pages OCR ------------------------------- */

/** One page's OCR outcome: `text` on success, `error` message on failure. */
export interface PageTextResult {
  /** 1-based page number within the image set. */
  page: number;
  text?: string;
  error?: string;
}

/** Marker line that precedes each page's text in the joined output. */
export function pageMarker(page: number): string {
  return `--- Page ${page} ---`;
}

/**
 * Join per-page OCR results into one text. Every page — including a
 * failed one — keeps its marker line, so positions in the text always
 * map back to page numbers; a failed page contributes an empty body
 * and is listed in `failedPages`.
 */
export function joinPageTexts(pages: readonly PageTextResult[]): {
  text: string;
  failedPages: number[];
} {
  const failedPages: number[] = [];
  const sections: string[] = [];
  for (const page of pages) {
    if (page.text === undefined) failedPages.push(page.page);
    sections.push(`${pageMarker(page.page)}\n${(page.text ?? "").trim()}`);
  }
  return { text: sections.join("\n\n"), failedPages };
}

/**
 * Recognize one image. The second argument reports within-page
 * progress (0..1); recognizers that cannot measure it ignore it.
 */
export type PageRecognizer = (
  blob: Blob,
  onProgress: (fraction: number) => void,
) => Promise<string>;

/**
 * Run a recognizer over every image in order, collecting per-page
 * results instead of failing fast: a page that throws is recorded
 * with its error message and the next page still runs. Aborting the
 * signal stops the walk and rethrows as an AbortError. Progress is
 * reported as a whole-set fraction: (page index + in-page fraction)
 * over the page count.
 */
export async function collectPageTexts(
  recognize: PageRecognizer,
  items: readonly Blob[],
  opts: { signal: AbortSignal; onProgress?: (fraction: number) => void },
): Promise<PageTextResult[]> {
  const results: PageTextResult[] = [];
  for (let i = 0; i < items.length; i += 1) {
    if (opts.signal.aborted) throw abortError();
    try {
      const text = await recognize(items[i] as Blob, (fraction) => {
        opts.onProgress?.((i + fraction) / items.length);
      });
      results.push({ page: i + 1, text });
    } catch (error) {
      if (opts.signal.aborted || isAbortError(error)) throw abortError();
      results.push({
        page: i + 1,
        error: error instanceof Error ? error.message : String(error),
      });
    }
    opts.onProgress?.((i + 1) / items.length);
  }
  return results;
}

/** Recognize the text of every image in a set, joined with page markers. */
export const ocrRecognizeAllStep: StepDef = {
  id: "ocr.recognizeAll",
  title: "Recognize text on all pages (OCR)",
  input: "images",
  output: "text",
  privacy: "local",
  limits: { maxInputBytes: MAX_IMAGE_INPUT_BYTES },
  config: [langConfigField],
  run: async (input, config, ctx) => {
    if (input.kind !== "images") {
      throw new Error(
        `Step "ocr.recognizeAll" requires an images artifact, got "${input.kind}"`,
      );
    }
    if (input.items.length === 0) {
      throw new Error('Step "ocr.recognizeAll" received an empty image set');
    }
    const lang = resolveOcrLang(config);
    throwIfAborted(ctx);

    const progressSink: { current?: (fraction: number) => void } = {};
    const { worker, dispose } = await createOcrWorker(lang, ctx, progressSink);
    try {
      const pages = await collectPageTexts(
        async (blob, onProgress) => {
          progressSink.current = onProgress;
          const result = await worker.recognize(blob);
          return result.data.text;
        },
        input.items,
        {
          signal: ctx.signal,
          ...(ctx.onProgress !== undefined ? { onProgress: ctx.onProgress } : {}),
        },
      );
      throwIfAborted(ctx);
      const { text, failedPages } = joinPageTexts(pages);
      if (failedPages.length === input.items.length) {
        const firstError = pages.find((page) => page.error !== undefined)?.error;
        throw new Error(
          `OCR failed on all ${input.items.length} pages${firstError !== undefined ? `: ${firstError}` : ""}`,
        );
      }
      return textArtifact(text, {
        ...(input.name !== undefined ? { name: input.name } : {}),
        meta: {
          ...(input.meta ?? {}),
          lang,
          pages: input.items.length,
          failedPages,
        },
      });
    } finally {
      await dispose();
    }
  },
};

export const ocrSteps: readonly StepDef[] = [ocrRecognizeStep, ocrRecognizeAllStep];

/** Register all OCR steps (skips any already registered). */
export function registerOcrSteps(): void {
  registerSteps(ocrSteps);
}
