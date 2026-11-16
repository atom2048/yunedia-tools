/**
 * Text steps for the engine, wrapping @yunedia/core-text (pure L0
 * functions) plus the marked + DOMPurify rendering pair that the dev
 * and notes apps previously duplicated inline.
 */

import { countText, diffLines } from "@yunedia/core-text";
import DOMPurify from "dompurify";
import { marked } from "marked";
import { registerSteps } from "./registry.js";
import { splitSentences, summarizeSentences, summarizeText } from "./summarize.js";
import type { Artifact, StepDef, TextArtifact } from "./types.js";
import { dataArtifact, htmlArtifact, textArtifact } from "./types.js";

export { splitSentences, summarizeSentences, summarizeText };
export type { ScoredSentence, SummarizeOptions } from "./summarize.js";

/**
 * Render Markdown to sanitized HTML (the extraction the audit asked
 * for: one package function instead of the inline pattern duplicated
 * in the dev MarkdownPreview and the notes MemoApp).
 *
 * DOMPurify needs a DOM. Outside a browser (e.g. unit tests) its
 * default export is an unbound factory with no sanitize function;
 * rather than ever returning unsanitized HTML, this throws there.
 */
export async function renderMarkdown(markdown: string): Promise<string> {
  const raw = await marked.parse(markdown);
  const purifier = DOMPurify as unknown as {
    isSupported?: unknown;
    sanitize?: unknown;
  };
  if (purifier.isSupported !== true || typeof purifier.sanitize !== "function") {
    throw new Error(
      "renderMarkdown requires a DOM environment (DOMPurify unavailable); refusing to return unsanitized HTML",
    );
  }
  const sanitize = purifier.sanitize as (html: string) => string;
  return sanitize(raw);
}

function requireText(input: Artifact, stepId: string): TextArtifact {
  if (input.kind !== "text") {
    throw new Error(`Step "${stepId}" requires a text artifact, got "${input.kind}"`);
  }
  return input;
}

/**
 * Count text. Returns the input text artifact unchanged, with the
 * counts attached as `meta.counts` — a deliberate passthrough: the
 * published workflow chains count -> diff -> markdown, and those steps
 * need the text itself, not the counts, as their input. The UI reads
 * the counts from meta.
 */
export const textCountStep: StepDef = {
  id: "text.count",
  title: "Count text",
  input: "text",
  output: "text",
  privacy: "local",
  run: async (input) => {
    const source = requireText(input, "text.count");
    const counts = countText(source.text);
    return {
      ...source,
      meta: { ...(source.meta ?? {}), counts },
    };
  },
};

/**
 * Line diff of the input text against a second text.
 *
 * NOTE (v1 design): a workflow chain carries exactly one artifact, so
 * the second text cannot arrive as another artifact. It is supplied
 * through the `revised` config field (the builder UI renders it as a
 * textarea). That is acceptable for v1; a future secondary-input port
 * on the runner would supersede it for large texts.
 */
export const textDiffStep: StepDef = {
  id: "text.diff",
  title: "Diff text",
  input: "text",
  output: "data",
  privacy: "local",
  config: [{ key: "revised", label: "Revised text", type: "text", default: "" }],
  run: async (input, config) => {
    const source = requireText(input, "text.diff");
    const revised = typeof config.revised === "string" ? config.revised : "";
    // diffLines throws above 5,000 lines per side; the runner surfaces
    // that as this step's error.
    const lines = diffLines(source.text, revised);
    let added = 0;
    let removed = 0;
    let same = 0;
    for (const line of lines) {
      if (line.type === "added") added += 1;
      else if (line.type === "removed") removed += 1;
      else same += 1;
    }
    return dataArtifact(lines, {
      ...(source.name !== undefined ? { name: source.name } : {}),
      meta: { added, removed, same },
    });
  },
};

/** Render Markdown text to sanitized HTML. */
export const textMarkdownStep: StepDef = {
  id: "text.markdown",
  title: "Render Markdown",
  input: "text",
  output: "html",
  privacy: "local",
  run: async (input) => {
    const source = requireText(input, "text.markdown");
    const html = await renderMarkdown(source.text);
    return htmlArtifact(html, {
      ...(source.name !== undefined ? { name: source.name } : {}),
    });
  },
};

/** Extractive summary (frequency-based; original sentences, nothing generated). */
export const textSummarizeStep: StepDef = {
  id: "text.summarize",
  title: "Summarize text (extractive)",
  input: "text",
  output: "text",
  privacy: "local",
  config: [{ key: "sentences", label: "Sentences to keep", type: "number", default: 3 }],
  run: async (input, config) => {
    const source = requireText(input, "text.summarize");
    const requested = typeof config.sentences === "number" ? config.sentences : 3;
    const scored = summarizeSentences(source.text, requested);
    return textArtifact(scored.map((s) => s.text).join(" "), {
      ...(source.name !== undefined ? { name: source.name } : {}),
      meta: {
        sentencesKept: scored.length,
        sentencesTotal: splitSentences(source.text).length,
      },
    });
  },
};

export const textSteps: readonly StepDef[] = [
  textCountStep,
  textDiffStep,
  textMarkdownStep,
  textSummarizeStep,
];

/** Register all text steps (skips any already registered). */
export function registerTextSteps(): void {
  registerSteps(textSteps);
}
