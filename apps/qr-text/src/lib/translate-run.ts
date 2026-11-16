/**
 * Run scaffolding for the Translate tool (Phase Q2).
 *
 * Apps in this repo cannot import each other, so this module mirrors
 * the canonical shared AI-run scaffolding in
 * apps/ai/src/lib/model-run.ts (RunGuard) plus the chunked-run loop
 * this tool needs. Keep the semantics in sync with that file: a
 * generation counter invalidates an in-flight run on cancel, and the
 * run's late results are discarded.
 *
 * Cancellation semantics for translation, honestly stated:
 * the text is translated in sentence-sized chunks, one transformers.js
 * call per chunk. Cancelling stops the loop between chunks — the
 * remaining chunks are never started (a real stop of the remaining
 * work). The single chunk call already in flight cannot be
 * interrupted; it finishes in the background and its result is
 * discarded. Cancelling during the model download likewise cannot
 * abort the download; the files finish downloading, stay in the
 * browser cache for the next run, and the cancelled run is discarded.
 */

/* ------------------------------ RunGuard -------------------------------- */

/**
 * Mirror of apps/ai/src/lib/model-run.ts RunGuard (see the module
 * header for why this is a copy, not an import). `begin()` starts a
 * run and returns its generation; `cancel()` (or a newer `begin()`)
 * invalidates every earlier generation.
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

/* ---------------------------- measured sizes ----------------------------- */

/**
 * Measured first-use download sizes for the OPUS-MT models below,
 * taken from the Hugging Face API on 2026-11-16 with the same method
 * as apps/ai/src/lib/model-info.ts: siblings[].size summed over
 * exactly the files Transformers.js downloads for a pipeline created
 * with device "wasm", dtype "q8" (config + generation_config +
 * tokenizer files + the quantized encoder/decoder ONNX weights).
 * The Translate UI shows these numbers instead of a vague size claim.
 */
export const OPUS_MODEL_DOWNLOADS: Record<string, number> = {
  "Xenova/opus-mt-en-jap": 98_933_769,
  "Xenova/opus-mt-ja-en": 114_701_000,
  "Xenova/opus-mt-en-es": 119_377_271,
  "Xenova/opus-mt-es-en": 119_377_236,
  "Xenova/opus-mt-en-fr": 113_111_733,
  "Xenova/opus-mt-fr-en": 113_111_733,
  "Xenova/opus-mt-en-de": 111_519_780,
  "Xenova/opus-mt-de-en": 111_519_745,
  "Xenova/opus-mt-ko-en": 119_601_552,
  "Xenova/opus-mt-en-zh": 119_495_576,
  "Xenova/opus-mt-zh-en": 119_495_849,
  "Xenova/opus-mt-en-it": 136_474_044,
  "Xenova/opus-mt-it-en": 136_865_393,
};

/** Date the sizes above were measured from the Hugging Face API. */
export const OPUS_SIZES_MEASURED_AT = "2026-11-16";

/** "119.4 MB" style formatting (decimal MB, one decimal place). */
export function formatBytes(bytes: number): string {
  if (bytes < 1000) return `${bytes} B`;
  if (bytes < 1_000_000) return `${(bytes / 1000).toFixed(1)} KB`;
  if (bytes < 1_000_000_000) return `${(bytes / 1_000_000).toFixed(1)} MB`;
  return `${(bytes / 1_000_000_000).toFixed(2)} GB`;
}

/* ------------------------------ chunking --------------------------------- */

/** OPUS-MT quality degrades on long inputs, so chunks stay sentence-sized. */
export const MAX_CHUNK = 400;

export function splitSentences(text: string): string[] {
  const Segmenter = (
    Intl as unknown as {
      Segmenter?: new (
        locales?: string,
        options?: { granularity: string },
      ) => { segment: (input: string) => Iterable<{ segment: string }> };
    }
  ).Segmenter;
  if (Segmenter) {
    const segmenter = new Segmenter(undefined, { granularity: "sentence" });
    return [...segmenter.segment(text)]
      .map((part) => part.segment)
      .filter((s) => s.trim().length > 0);
  }
  // Fallback: split after sentence-ending punctuation (incl. Japanese).
  return text
    .split(/(?<=[.!?。！？])\s*/)
    .filter((s) => s.trim().length > 0);
}

/**
 * Splits text into chunks of at most MAX_CHUNK characters without breaking
 * sentences, except that a single over-long sentence is hard-split at a
 * word boundary where possible.
 */
export function chunkText(text: string): string[] {
  const sentences: string[] = [];
  for (const sentence of splitSentences(text)) {
    let rest = sentence.trim();
    while (rest.length > MAX_CHUNK) {
      const window = rest.slice(0, MAX_CHUNK);
      const breakAt = Math.max(
        window.lastIndexOf(" "),
        window.lastIndexOf("　"),
      );
      const cut = breakAt > MAX_CHUNK / 2 ? breakAt : MAX_CHUNK;
      sentences.push(rest.slice(0, cut).trim());
      rest = rest.slice(cut).trim();
    }
    if (rest) sentences.push(rest);
  }
  const chunks: string[] = [];
  let current = "";
  for (const sentence of sentences) {
    const candidate = current ? `${current} ${sentence}` : sentence;
    if (candidate.length <= MAX_CHUNK) {
      current = candidate;
    } else {
      if (current) chunks.push(current);
      current = sentence;
    }
  }
  if (current) chunks.push(current);
  return chunks;
}

/* ---------------------------- chunked run loop ---------------------------- */

export interface ChunkedTranslateOptions {
  /** Separator joining a paragraph's translated chunks ("" for ja/zh targets, " " otherwise). */
  joiner: string;
  /** RunGuard check: false once the run has been cancelled or superseded. */
  isCurrent: () => boolean;
  /** Called before each chunk of a paragraph: (1-based index, chunk count). */
  onChunkProgress?: (done: number, total: number) => void;
}

/**
 * Translate pre-split paragraphs chunk by chunk. Returns the joined
 * translation, or null when the run stopped being current at any
 * checkpoint — the caller must then discard everything (no partial
 * output is ever returned). Checkpoints sit before and after every
 * chunk call: before, so a cancelled run starts no further chunk;
 * after, so the in-flight chunk's result is dropped on cancel.
 * Errors from `translateChunk` propagate to the caller unchanged.
 */
export async function translateParagraphs(
  paragraphs: readonly string[],
  translateChunk: (chunk: string) => Promise<string>,
  options: ChunkedTranslateOptions,
): Promise<string | null> {
  const translatedParagraphs: string[] = [];
  for (const paragraph of paragraphs) {
    const chunks = chunkText(paragraph);
    const parts: string[] = [];
    for (let i = 0; i < chunks.length; i++) {
      if (!options.isCurrent()) return null;
      options.onChunkProgress?.(i + 1, chunks.length);
      const piece = await translateChunk(chunks[i] as string);
      if (!options.isCurrent()) return null;
      parts.push(piece.trim());
    }
    translatedParagraphs.push(parts.join(options.joiner));
  }
  return translatedParagraphs.join("\n");
}
