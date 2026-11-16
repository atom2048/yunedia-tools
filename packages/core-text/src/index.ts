/**
 * Core text logic for Yunedia Tools. Pure functions, no DOM access, so the
 * same code runs in the browser, in Web Workers and in tests.
 */

export interface TextCounts {
  /** Grapheme clusters (what a reader perceives as characters). */
  characters: number;
  charactersNoWhitespace: number;
  /** Code points (differs from graphemes for emoji and combining marks). */
  codePoints: number;
  words: number;
  lines: number;
  sentences: number;
  paragraphs: number;
  bytes: number;
  /** Characters excluding line breaks, the way Japanese report limits are usually counted. */
  reportCharacters: number;
}

const graphemeSegmenter = new Intl.Segmenter(undefined, { granularity: "grapheme" });
const wordSegmenter = new Intl.Segmenter(undefined, { granularity: "word" });
const sentenceSegmenter = new Intl.Segmenter(undefined, { granularity: "sentence" });

export function countText(text: string): TextCounts {
  if (text.length === 0) {
    return {
      characters: 0,
      charactersNoWhitespace: 0,
      codePoints: 0,
      words: 0,
      lines: 0,
      sentences: 0,
      paragraphs: 0,
      bytes: 0,
      reportCharacters: 0,
    };
  }
  let characters = 0;
  for (const _ of graphemeSegmenter.segment(text)) characters += 1;
  let words = 0;
  for (const seg of wordSegmenter.segment(text)) {
    if (seg.isWordLike) words += 1;
  }
  let sentences = 0;
  if (text.trim().length > 0) {
    for (const _ of sentenceSegmenter.segment(text)) sentences += 1;
  }
  const lines = text.split(/\r\n|\r|\n/).length;
  const paragraphs = text.split(/\n\s*\n/).filter((p) => p.trim().length > 0).length;
  return {
    characters,
    charactersNoWhitespace: [...graphemeSegmenter.segment(text.replace(/\s/g, ""))].length,
    codePoints: [...text].length,
    words,
    lines,
    sentences,
    paragraphs,
    bytes: new TextEncoder().encode(text).length,
    reportCharacters: [...graphemeSegmenter.segment(text.replace(/\r\n|\r|\n/g, ""))].length,
  };
}

/** Replace every literal occurrence. Returns the result and how many replacements were made. */
export function replaceLiteral(
  text: string,
  search: string,
  replacement: string,
): { result: string; count: number } {
  if (search === "") return { result: text, count: 0 };
  const parts = text.split(search);
  return { result: parts.join(replacement), count: parts.length - 1 };
}

/** Replace using a regular expression. Guards against catastrophic patterns by length. */
export function replaceRegex(
  text: string,
  pattern: string,
  flags: string,
  replacement: string,
): { result: string; count: number } {
  if (pattern.length > 500) throw new Error("Pattern is too long");
  const re = new RegExp(pattern, flags.includes("g") ? flags : `${flags}g`);
  let count = 0;
  const result = text.replace(re, () => {
    count += 1;
    return replacement;
  });
  return { result, count };
}

export function removeWhitespace(text: string, mode: "all" | "trim-lines" | "collapse"): string {
  switch (mode) {
    case "all":
      return text.replace(/\s/g, "");
    case "trim-lines":
      return text
        .split(/\r\n|\r|\n/)
        .map((l) => l.trim())
        .join("\n");
    case "collapse":
      return text.replace(/[ \t]+/g, " ").replace(/\n{3,}/g, "\n\n");
  }
}

export function dedupeLines(text: string): { result: string; removed: number } {
  const seen = new Set<string>();
  const kept: string[] = [];
  let removed = 0;
  for (const line of text.split(/\r\n|\r|\n/)) {
    if (seen.has(line)) {
      removed += 1;
    } else {
      seen.add(line);
      kept.push(line);
    }
  }
  return { result: kept.join("\n"), removed };
}

export function removeEmptyLines(text: string): string {
  return text
    .split(/\r\n|\r|\n/)
    .filter((l) => l.trim().length > 0)
    .join("\n");
}

export function sortLines(text: string, order: "asc" | "desc", locale = "en"): string {
  const lines = text.split(/\r\n|\r|\n/);
  const collator = new Intl.Collator(locale, { numeric: true });
  lines.sort((a, b) => collator.compare(a, b));
  if (order === "desc") lines.reverse();
  return lines.join("\n");
}

export function convertCase(
  text: string,
  mode: "upper" | "lower" | "title" | "sentence",
): string {
  switch (mode) {
    case "upper":
      return text.toUpperCase();
    case "lower":
      return text.toLowerCase();
    case "title":
      return text.replace(/\p{L}[\p{L}\p{M}]*/gu, (w) =>
        w.length === 0 ? w : w.charAt(0).toUpperCase() + w.slice(1).toLowerCase(),
      );
    case "sentence":
      return text.toLowerCase().replace(/(^\s*\p{L}|[.!?。！？]\s*\p{L})/gu, (s) => s.toUpperCase());
  }
}

/** Convert between full-width and half-width ASCII/kana forms using NFKC building blocks. */
export function convertWidth(text: string, mode: "half" | "full"): string {
  if (mode === "half") {
    return text.replace(/[！-～]/g, (ch) => String.fromCharCode(ch.charCodeAt(0) - 0xfee0)).replace(/　/g, " ");
  }
  return text
    .replace(/[!-~]/g, (ch) => String.fromCharCode(ch.charCodeAt(0) + 0xfee0))
    .replace(/ /g, "　");
}

export interface DiffLine {
  type: "same" | "added" | "removed";
  text: string;
}

/** Line-level diff via LCS. Inputs are capped to keep worst-case cost bounded. */
export function diffLines(a: string, b: string, maxLines = 5000): DiffLine[] {
  const aLines = a.split(/\r\n|\r|\n/);
  const bLines = b.split(/\r\n|\r|\n/);
  if (aLines.length > maxLines || bLines.length > maxLines) {
    throw new Error(`Too many lines (limit ${maxLines} per side)`);
  }
  const m = aLines.length;
  const n = bLines.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () => new Array<number>(n + 1).fill(0));
  for (let i = m - 1; i >= 0; i -= 1) {
    for (let j = n - 1; j >= 0; j -= 1) {
      dp[i]![j] =
        aLines[i] === bLines[j]
          ? (dp[i + 1]?.[j + 1] ?? 0) + 1
          : Math.max(dp[i + 1]?.[j] ?? 0, dp[i]?.[j + 1] ?? 0);
    }
  }
  const out: DiffLine[] = [];
  let i = 0;
  let j = 0;
  while (i < m && j < n) {
    if (aLines[i] === bLines[j]) {
      out.push({ type: "same", text: aLines[i]! });
      i += 1;
      j += 1;
    } else if ((dp[i + 1]?.[j] ?? 0) >= (dp[i]?.[j + 1] ?? 0)) {
      out.push({ type: "removed", text: aLines[i]! });
      i += 1;
    } else {
      out.push({ type: "added", text: bLines[j]! });
      j += 1;
    }
  }
  while (i < m) out.push({ type: "removed", text: aLines[i++]! });
  while (j < n) out.push({ type: "added", text: bLines[j++]! });
  return out;
}

/** Character-level diff for a single pair of lines (used to refine a changed line). */
export function diffChars(a: string, b: string): { type: "same" | "added" | "removed"; text: string }[] {
  const aChars = [...a];
  const bChars = [...b];
  const m = aChars.length;
  const n = bChars.length;
  if (m * n > 1_000_000) {
    return [
      { type: "removed", text: a },
      { type: "added", text: b },
    ];
  }
  const dp: number[][] = Array.from({ length: m + 1 }, () => new Array<number>(n + 1).fill(0));
  for (let i = m - 1; i >= 0; i -= 1) {
    for (let j = n - 1; j >= 0; j -= 1) {
      dp[i]![j] =
        aChars[i] === bChars[j]
          ? (dp[i + 1]?.[j + 1] ?? 0) + 1
          : Math.max(dp[i + 1]?.[j] ?? 0, dp[i]?.[j + 1] ?? 0);
    }
  }
  const raw: { type: "same" | "added" | "removed"; text: string }[] = [];
  let i = 0;
  let j = 0;
  const push = (type: "same" | "added" | "removed", ch: string) => {
    const last = raw[raw.length - 1];
    if (last && last.type === type) last.text += ch;
    else raw.push({ type, text: ch });
  };
  while (i < m && j < n) {
    if (aChars[i] === bChars[j]) {
      push("same", aChars[i]!);
      i += 1;
      j += 1;
    } else if ((dp[i + 1]?.[j] ?? 0) >= (dp[i]?.[j + 1] ?? 0)) {
      push("removed", aChars[i]!);
      i += 1;
    } else {
      push("added", bChars[j]!);
      j += 1;
    }
  }
  while (i < m) push("removed", aChars[i++]!);
  while (j < n) push("added", bChars[j++]!);
  return raw;
}
