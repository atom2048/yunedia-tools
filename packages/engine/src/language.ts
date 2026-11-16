/**
 * Language steps for the engine: script/stopword language detection
 * and on-device translation with the same OPUS-MT models the
 * qr-text Translate tool uses.
 *
 * Detection is a heuristic, and the step says so in its output meta:
 * it counts letters per script (kana / hangul / han / arabic /
 * cyrillic / latin) and, for Latin-script text, scores six languages
 * by stopword frequency. Known limits, stated rather than hidden:
 * - Han-only text is reported as Chinese (zh) — kanji-only Japanese
 *   cannot be distinguished from Chinese by script alone; any kana
 *   at all flips the verdict to Japanese.
 * - Cyrillic text is detected as a script but maps to no supported
 *   language, so it reports "unknown".
 * - Short Latin texts with no stopwords fall back to English with
 *   confidence "low" — a guess, labeled as one.
 *
 * Translation mirrors apps/qr-text Translator.tsx exactly: the same
 * 13 verified Xenova OPUS-MT pairs (all to/from English), the same
 * lazy dynamic import of @huggingface/transformers, WASM + q8, and
 * sentence-sized chunks (max 400 chars) because OPUS-MT quality
 * degrades on long inputs. Pairs outside the table are an error,
 * never a silent pass-through. Model files download from Hugging
 * Face on first use and are cached by the browser; the text itself
 * never leaves the device.
 *
 * Cancellation honesty (same as audio.transcribe): an in-flight
 * inference cannot be aborted. The step checks the signal between
 * chunks and discards the result if the signal fired mid-flight.
 */

import { registerSteps } from "./registry.js";
import type { StepDef } from "./types.js";
import { textArtifact } from "./types.js";

/* ------------------------------ detection --------------------------------- */

/** Language codes the translate step understands ("zh" = Chinese). */
export const LANGUAGE_CODES = [
  "en",
  "ja",
  "es",
  "fr",
  "de",
  "ko",
  "zh",
  "it",
  "pt",
] as const;

export type LanguageCode = (typeof LANGUAGE_CODES)[number];

export type DetectionBasis =
  | "kana"
  | "hangul"
  | "han"
  | "arabic"
  | "cyrillic"
  | "latin-stopwords"
  | "latin-default"
  | "empty";

export interface LanguageDetection {
  /**
   * Detected language code, or "unknown" when no verdict is
   * defensible. "ar" is detectable as a script verdict even though
   * no translation pair supports Arabic — detection and translation
   * coverage are different things, and the translate step errors
   * clearly when it meets it.
   */
  code: LanguageCode | "ar" | "unknown";
  basis: DetectionBasis;
  /** "low" marks the labeled guesses (see the module header). */
  confidence: "high" | "low";
  /** Share (0..1) of the winning script among all counted letters. */
  scriptShare: number;
}

interface ScriptCounts {
  kana: number;
  hangul: number;
  han: number;
  arabic: number;
  cyrillic: number;
  latin: number;
}

function countScripts(text: string): ScriptCounts {
  const counts: ScriptCounts = { kana: 0, hangul: 0, han: 0, arabic: 0, cyrillic: 0, latin: 0 };
  for (const ch of text) {
    const cp = ch.codePointAt(0) ?? 0;
    if (cp >= 0x3040 && cp <= 0x30ff) counts.kana += 1;
    else if ((cp >= 0xac00 && cp <= 0xd7af) || (cp >= 0x1100 && cp <= 0x11ff)) counts.hangul += 1;
    else if (cp >= 0x4e00 && cp <= 0x9fff) counts.han += 1;
    else if (
      (cp >= 0x0600 && cp <= 0x06ff) ||
      (cp >= 0x0750 && cp <= 0x077f) ||
      (cp >= 0xfb50 && cp <= 0xfdff) ||
      (cp >= 0xfe70 && cp <= 0xfeff)
    ) {
      counts.arabic += 1;
    } else if (cp >= 0x0400 && cp <= 0x04ff) counts.cyrillic += 1;
    else if ((cp >= 0x41 && cp <= 0x5a) || (cp >= 0x61 && cp <= 0x7a) || (cp >= 0xc0 && cp <= 0x24f)) {
      counts.latin += 1;
    }
  }
  return counts;
}

/** High-frequency stopwords per Latin-script language (scoring only). */
const STOPWORDS: Record<"en" | "es" | "fr" | "de" | "it" | "pt", ReadonlySet<string>> = {
  en: new Set(["the", "is", "are", "and", "of", "to", "in", "that", "it", "was", "for", "on", "with", "as", "by", "this", "be", "an", "will", "from"]),
  es: new Set(["el", "la", "de", "que", "y", "en", "un", "una", "los", "las", "del", "se", "es", "por", "con", "no", "su", "al", "lo", "como"]),
  fr: new Set(["le", "la", "de", "des", "et", "est", "les", "du", "une", "un", "dans", "que", "qui", "pour", "pas", "sur", "au", "aux", "ce", "il"]),
  de: new Set(["der", "die", "und", "in", "den", "von", "zu", "das", "mit", "sich", "des", "auf", "für", "ist", "im", "dem", "nicht", "ein", "eine", "auch"]),
  it: new Set(["il", "di", "che", "e", "la", "per", "un", "una", "con", "del", "sono", "in", "dei", "le", "da", "gli", "al", "lo", "non", "si"]),
  pt: new Set(["o", "a", "de", "e", "do", "da", "em", "um", "uma", "para", "com", "os", "as", "dos", "das", "se", "não", "por", "mais", "ao"]),
};

/**
 * Detect the language of a text by script counts, then (for Latin
 * script) stopword scoring. Pure and deterministic. See the module
 * header for the stated limits of this heuristic.
 */
export function detectLanguage(text: string): LanguageDetection {
  const counts = countScripts(text);
  const total =
    counts.kana + counts.hangul + counts.han + counts.arabic + counts.cyrillic + counts.latin;
  if (total === 0) {
    return { code: "unknown", basis: "empty", confidence: "low", scriptShare: 0 };
  }
  const share = (n: number): number => n / total;

  // Any kana at all is decisive for Japanese over Chinese.
  if (counts.kana > 0 && counts.kana + counts.han >= counts.latin && counts.kana + counts.han >= counts.hangul) {
    const s = share(counts.kana + counts.han);
    return { code: "ja", basis: "kana", confidence: s >= 0.5 ? "high" : "low", scriptShare: s };
  }
  if (counts.hangul > 0 && counts.hangul >= counts.han && counts.hangul >= counts.latin && counts.hangul >= counts.arabic) {
    const s = share(counts.hangul);
    return { code: "ko", basis: "hangul", confidence: s >= 0.5 ? "high" : "low", scriptShare: s };
  }
  if (counts.arabic > 0 && counts.arabic >= counts.han && counts.arabic >= counts.latin) {
    const s = share(counts.arabic);
    return { code: "ar", basis: "arabic", confidence: s >= 0.5 ? "high" : "low", scriptShare: s };
  }
  if (counts.cyrillic > 0 && counts.cyrillic >= counts.latin && counts.cyrillic >= counts.han) {
    // A real script verdict, but no supported language uses it.
    return { code: "unknown", basis: "cyrillic", confidence: "high", scriptShare: share(counts.cyrillic) };
  }
  if (counts.han > 0 && counts.han >= counts.latin) {
    const s = share(counts.han);
    return { code: "zh", basis: "han", confidence: s >= 0.5 ? "high" : "low", scriptShare: s };
  }

  // Latin script: score by stopwords.
  const tokens = text
    .toLowerCase()
    .split(/[^\p{L}]+/u)
    .filter((token) => token.length > 0);
  const scores = (Object.keys(STOPWORDS) as (keyof typeof STOPWORDS)[])
    .map((code) => {
      const set = STOPWORDS[code];
      let score = 0;
      for (const token of tokens) if (set.has(token)) score += 1;
      return { code, score };
    })
    .sort((a, b) => b.score - a.score);
  const winner = scores[0] as { code: keyof typeof STOPWORDS; score: number };
  const runnerUp = scores[1] as { code: keyof typeof STOPWORDS; score: number };
  const latinShare = share(counts.latin);
  if (winner.score >= 2 && winner.score > runnerUp.score) {
    return {
      code: winner.code,
      basis: "latin-stopwords",
      confidence: winner.score - runnerUp.score >= 2 ? "high" : "low",
      scriptShare: latinShare,
    };
  }
  // No stopword signal: an English guess, labeled low-confidence.
  return { code: "en", basis: "latin-default", confidence: "low", scriptShare: latinShare };
}

/**
 * Detect the text's language and annotate it in `meta.language`
 * without changing the text, so a following step (text.translate
 * with source "auto") can act on the verdict.
 */
export const textDetectLanguageStep: StepDef = {
  id: "text.detectLanguage",
  title: "Detect language",
  input: "text",
  output: "text",
  privacy: "local",
  run: async (input) => {
    if (input.kind !== "text") {
      throw new Error(`Step "text.detectLanguage" requires a text artifact, got "${input.kind}"`);
    }
    const detection = detectLanguage(input.text);
    return {
      ...input,
      meta: { ...(input.meta ?? {}), language: detection },
    };
  },
};

/* ----------------------------- translation -------------------------------- */

/**
 * Supported pairs ("source>target") and their Hugging Face model
 * ids — the same table as apps/qr-text Translator.tsx. Only pairs
 * involving English exist as Xenova ONNX builds; everything else is
 * reported as unsupported instead of failing silently.
 */
export const TRANSLATE_MODELS: Record<string, string> = {
  "en>ja": "Xenova/opus-mt-en-jap",
  "ja>en": "Xenova/opus-mt-ja-en",
  "en>es": "Xenova/opus-mt-en-es",
  "es>en": "Xenova/opus-mt-es-en",
  "en>fr": "Xenova/opus-mt-en-fr",
  "fr>en": "Xenova/opus-mt-fr-en",
  "en>de": "Xenova/opus-mt-en-de",
  "de>en": "Xenova/opus-mt-de-en",
  "ko>en": "Xenova/opus-mt-ko-en",
  "en>zh": "Xenova/opus-mt-en-zh",
  "zh>en": "Xenova/opus-mt-zh-en",
  "en>it": "Xenova/opus-mt-en-it",
  "it>en": "Xenova/opus-mt-it-en",
};

/** Hard cap: OPUS-MT inference is slow; longer documents belong in chunks the user controls. */
export const MAX_TRANSLATE_CHARS = 20000;
/** OPUS-MT quality degrades on long inputs, so chunks stay sentence-sized (as in Translator.tsx). */
const MAX_CHUNK_CHARS = 400;

const SOURCE_OPTIONS = ["auto", ...LANGUAGE_CODES] as const;
const TARGET_OPTIONS = [...LANGUAGE_CODES] as const;

interface TransformersProgressInfo {
  status?: string;
  file?: string;
  progress?: number;
  loaded?: number;
  total?: number;
}

/** A transformers.js translation pipeline callable, loosely typed on purpose. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type TranslatePipeline = (input: any, options?: any) => Promise<any>;

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const pipelineCache = new Map<string, Promise<any>>();

function abortError(): Error {
  const error = new Error("The operation was aborted");
  error.name = "AbortError";
  return error;
}

/** Map per-file download progress onto one 0..1 fraction (same mapper as audio.ts). */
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

async function loadTranslatePipeline(
  model: string,
  onProgress: ((fraction: number) => void) | undefined,
): Promise<TranslatePipeline> {
  let cached = pipelineCache.get(model);
  if (cached === undefined) {
    cached = (async () => {
      const mod = (await import("@huggingface/transformers")) as unknown as {
        pipeline: (
          task: string,
          model: string,
          options: Record<string, unknown>,
        ) => Promise<TranslatePipeline>;
        env: { allowLocalModels: boolean };
      };
      // Model files come from the Hugging Face Hub, never from this origin.
      mod.env.allowLocalModels = false;
      return mod.pipeline("translation", model, {
        device: "wasm",
        dtype: "q8",
        progress_callback: makeProgressMapper(onProgress),
      });
    })();
    pipelineCache.set(model, cached);
    // A failed load must not poison the cache for the next run.
    cached.catch(() => {
      if (pipelineCache.get(model) === cached) pipelineCache.delete(model);
    });
  }
  return (await cached) as TranslatePipeline;
}

/** Split text into sentences (Intl.Segmenter where available), as Translator.tsx does. */
export function splitIntoSentences(text: string): string[] {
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
  return text
    .split(/(?<=[.!?。！？])\s*/)
    .filter((s) => s.trim().length > 0);
}

/** Group sentences into chunks of at most `maxChars` (hard-splitting any longer sentence). */
export function chunkSentences(sentences: readonly string[], maxChars = MAX_CHUNK_CHARS): string[] {
  const chunks: string[] = [];
  let current = "";
  const push = (piece: string): void => {
    if (current === "") {
      current = piece;
    } else if (current.length + piece.length <= maxChars) {
      current += piece;
    } else {
      chunks.push(current);
      current = piece;
    }
  };
  for (const sentence of sentences) {
    if (sentence.length <= maxChars) {
      push(sentence);
    } else {
      for (let i = 0; i < sentence.length; i += maxChars) {
        push(sentence.slice(i, i + maxChars));
      }
    }
  }
  if (current !== "") chunks.push(current);
  return chunks;
}

/**
 * Resolve the effective source language for a run: the configured
 * code, or — for "auto" — the detectLanguage verdict (a previous
 * text.detectLanguage step's meta is NOT read; detection is cheap
 * and always runs fresh so the step is correct standalone too).
 * Throws a clear error for unknown detection, same-language pairs,
 * and pairs with no verified model.
 */
export function resolveTranslatePair(
  configuredSource: string,
  target: string,
  text: string,
): { source: LanguageCode; target: LanguageCode; model: string; detection?: LanguageDetection } {
  if (!(TARGET_OPTIONS as readonly string[]).includes(target)) {
    throw new Error(`text.translate config: unsupported target language "${target}"`);
  }
  let source: LanguageCode;
  let detection: LanguageDetection | undefined;
  if (configuredSource === "auto") {
    detection = detectLanguage(text);
    if (detection.code === "unknown") {
      throw new Error(
        "text.translate: the source language could not be detected (script heuristic found no supported language). Set the source language explicitly.",
      );
    }
    if (!(LANGUAGE_CODES as readonly string[]).includes(detection.code)) {
      throw new Error(
        `text.translate: the detected language "${detection.code}" has no on-device translation model. Supported source languages: ${LANGUAGE_CODES.join(", ")}.`,
      );
    }
    source = detection.code as LanguageCode;
  } else if ((LANGUAGE_CODES as readonly string[]).includes(configuredSource)) {
    source = configuredSource as LanguageCode;
  } else {
    throw new Error(`text.translate config: unsupported source language "${configuredSource}"`);
  }
  const targetCode = target as LanguageCode;
  if (source === targetCode) {
    throw new Error(
      `text.translate: source and target are both "${source}" — nothing to translate.`,
    );
  }
  const model = TRANSLATE_MODELS[`${source}>${targetCode}`];
  if (model === undefined) {
    throw new Error(
      `text.translate: the pair ${source} > ${targetCode} is not available on-device. Only pairs to or from English are supported (${Object.keys(TRANSLATE_MODELS).join(", ")}). Translate via English in two steps instead.`,
    );
  }
  return {
    source,
    target: targetCode,
    model,
    ...(detection !== undefined ? { detection } : {}),
  };
}

/**
 * Translate text on-device with an OPUS-MT model. The first use of a
 * pair downloads the model from Hugging Face (about 99–137 MB
 * depending on the pair, measured 2026-11-16 — see
 * docs/ai-execution.md); the browser caches it afterwards. The text
 * itself is never sent anywhere.
 */
export const textTranslateStep: StepDef = {
  id: "text.translate",
  title: "Translate text (on-device)",
  input: "text",
  output: "text",
  privacy: "local",
  config: [
    {
      key: "source",
      label: "Source language",
      type: "select",
      options: [...SOURCE_OPTIONS],
      default: "auto",
    },
    {
      key: "target",
      label: "Target language",
      type: "select",
      options: [...TARGET_OPTIONS],
      default: "en",
    },
  ],
  run: async (input, config, ctx) => {
    if (input.kind !== "text") {
      throw new Error(`Step "text.translate" requires a text artifact, got "${input.kind}"`);
    }
    if (ctx.signal.aborted) throw abortError();
    const configuredSource = typeof config.source === "string" ? config.source : "auto";
    const target = typeof config.target === "string" ? config.target : "en";
    // Pair resolution (and its clear errors) happens before any
    // model download is started.
    const pair = resolveTranslatePair(configuredSource, target, input.text);
    if (input.text.length > MAX_TRANSLATE_CHARS) {
      throw new Error(
        `text.translate: input is ${input.text.length} characters; the limit is ${MAX_TRANSLATE_CHARS}. Split the document and translate it in parts.`,
      );
    }
    if (input.text.trim() === "") {
      return textArtifact("", {
        ...(input.name !== undefined ? { name: input.name } : {}),
        meta: {
          ...(input.meta ?? {}),
          translation: { source: pair.source, target: pair.target, model: pair.model, chunks: 0 },
        },
      });
    }
    const pipe = await loadTranslatePipeline(pair.model, ctx.onProgress);
    if (ctx.signal.aborted) throw abortError();
    const chunks = chunkSentences(splitIntoSentences(input.text));
    const translated: string[] = [];
    for (let i = 0; i < chunks.length; i += 1) {
      if (ctx.signal.aborted) throw abortError();
      const out = (await pipe(chunks[i] as string)) as { translation_text?: unknown }[] | { translation_text?: unknown };
      const first = Array.isArray(out) ? out[0] : out;
      const piece = typeof first?.translation_text === "string" ? first.translation_text : "";
      translated.push(piece);
      ctx.onProgress?.((i + 1) / chunks.length);
    }
    // Discard semantics: an inference already running cannot be
    // aborted; if the signal fired during it, the result is dropped.
    if (ctx.signal.aborted) throw abortError();
    return textArtifact(translated.join(""), {
      ...(input.name !== undefined ? { name: input.name } : {}),
      meta: {
        ...(input.meta ?? {}),
        translation: {
          source: pair.source,
          target: pair.target,
          model: pair.model,
          chunks: chunks.length,
          ...(pair.detection !== undefined
            ? {
                detectionBasis: pair.detection.basis,
                detectionConfidence: pair.detection.confidence,
              }
            : {}),
        },
      },
    });
  },
};

export const languageSteps: readonly StepDef[] = [textDetectLanguageStep, textTranslateStep];

/** Register all language steps (skips any already registered). */
export function registerLanguageSteps(): void {
  registerSteps(languageSteps);
}
