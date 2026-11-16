/**
 * Subtitle parsing, serialization, shifting and validation.
 *
 * Pure functions over a simple cue model ({ start, end, text } in
 * seconds). Supports SRT and WebVTT input and output. The parser is
 * deliberately tolerant about presentation details (cue identifiers,
 * VTT NOTE/STYLE/REGION blocks, cue settings, CRLF, BOM) and strict
 * about timing lines: a block whose timing line does not parse is
 * reported as a warning and skipped, never guessed at.
 */

import { formatSrtTime, formatVttTime, parseSubtitleTime } from "./time";

export interface Cue {
  /** Start time in seconds. */
  start: number;
  /** End time in seconds. */
  end: number;
  /** Cue text; may contain newlines. */
  text: string;
}

export type SubtitleFormat = "srt" | "vtt";

export interface ParseResult {
  format: SubtitleFormat;
  cues: Cue[];
  /** Human-readable notes about skipped blocks, in file order. */
  warnings: string[];
}

const TIMING_RE = /^(\S+)\s+-->\s+(\S+)(?:\s+.*)?$/;

/** Splits raw subtitle text into blocks separated by blank lines. */
function splitBlocks(text: string): string[][] {
  const normalized = text.replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n");
  const blocks: string[][] = [];
  let current: string[] = [];
  for (const line of normalized.split("\n")) {
    if (line.trim() === "") {
      if (current.length > 0) blocks.push(current);
      current = [];
    } else {
      current.push(line);
    }
  }
  if (current.length > 0) blocks.push(current);
  return blocks;
}

/**
 * Parses SRT or WebVTT text. The format is detected from the WEBVTT
 * header; anything else is treated as SRT. Cue identifiers (a number
 * in SRT, any single line in VTT) before the timing line are accepted
 * and dropped. VTT NOTE, STYLE and REGION blocks are skipped.
 */
export function parseSubtitles(input: string): ParseResult {
  const warnings: string[] = [];
  const cues: Cue[] = [];
  const blocks = splitBlocks(input);
  let format: SubtitleFormat = "srt";
  let startIndex = 0;

  if (blocks.length > 0 && blocks[0]![0]!.startsWith("WEBVTT")) {
    format = "vtt";
    // The header block may carry metadata lines after WEBVTT; if it
    // also contains a timing line it is treated as a cue below.
    if (!blocks[0]!.some((line) => TIMING_RE.test(line))) startIndex = 1;
  }

  for (let i = startIndex; i < blocks.length; i++) {
    const block = blocks[i]!;
    const first = block[0]!;
    if (format === "vtt" && /^(NOTE|STYLE|REGION)(\s|$)/.test(first)) continue;
    const timingIdx = block.findIndex((line) => TIMING_RE.test(line));
    if (timingIdx === -1) {
      warnings.push(`Block ${i + 1}: no timing line found, skipped.`);
      continue;
    }
    if (timingIdx > 1) {
      warnings.push(`Block ${i + 1}: unexpected lines before the timing line, skipped.`);
      continue;
    }
    const match = TIMING_RE.exec(block[timingIdx]!)!;
    const start = parseSubtitleTime(match[1]!);
    const end = parseSubtitleTime(match[2]!);
    if (start === null || end === null) {
      warnings.push(`Block ${i + 1}: unparseable timestamp, skipped.`);
      continue;
    }
    const text = block.slice(timingIdx + 1).join("\n").trim();
    if (!text) {
      warnings.push(`Block ${i + 1}: cue has no text, skipped.`);
      continue;
    }
    cues.push({ start, end, text });
  }
  return { format, cues, warnings };
}

/** Serializes cues as SRT (numbered cues, comma decimal separator). */
export function serializeSrt(cues: Cue[]): string {
  return (
    cues
      .map(
        (cue, i) =>
          `${i + 1}\n${formatSrtTime(cue.start)} --> ${formatSrtTime(cue.end)}\n${cue.text}`,
      )
      .join("\n\n") + (cues.length > 0 ? "\n" : "")
  );
}

/** Serializes cues as WebVTT (header, dot decimal separator). */
export function serializeVtt(cues: Cue[]): string {
  const body = cues
    .map((cue) => `${formatVttTime(cue.start)} --> ${formatVttTime(cue.end)}\n${cue.text}`)
    .join("\n\n");
  return body ? `WEBVTT\n\n${body}\n` : "WEBVTT\n";
}

/**
 * Shifts every cue by `offsetSeconds` (may be negative). Cues that end
 * at or before 0 are dropped; a cue straddling 0 is clamped to start
 * at 0. Input cues are not mutated.
 */
export function shiftCues(cues: Cue[], offsetSeconds: number): Cue[] {
  const out: Cue[] = [];
  for (const cue of cues) {
    const start = cue.start + offsetSeconds;
    const end = cue.end + offsetSeconds;
    if (end <= 0) continue;
    out.push({ start: Math.max(0, start), end, text: cue.text });
  }
  return out;
}

export interface CueIssue {
  /** Index into the cue array as passed in. */
  index: number;
  kind: "negative-start" | "end-not-after-start" | "empty-text" | "overlap";
  message: string;
}

/**
 * Validates cues in the order given: negative starts, ends that are
 * not after their start, empty text, and overlaps with the next cue
 * when the array is sorted by start time (reported against the
 * original indices).
 */
export function validateCues(cues: Cue[]): CueIssue[] {
  const issues: CueIssue[] = [];
  cues.forEach((cue, index) => {
    if (cue.start < 0) {
      issues.push({ index, kind: "negative-start", message: `Cue ${index + 1}: start time is negative.` });
    }
    if (cue.end <= cue.start) {
      issues.push({ index, kind: "end-not-after-start", message: `Cue ${index + 1}: end time is not after the start time.` });
    }
    if (cue.text.trim() === "") {
      issues.push({ index, kind: "empty-text", message: `Cue ${index + 1}: text is empty.` });
    }
  });
  const order = cues.map((cue, index) => ({ cue, index })).sort((a, b) => a.cue.start - b.cue.start);
  for (let i = 0; i + 1 < order.length; i++) {
    const current = order[i]!;
    const next = order[i + 1]!;
    if (next.cue.start < current.cue.end) {
      issues.push({
        index: next.index,
        kind: "overlap",
        message: `Cue ${next.index + 1}: starts before cue ${current.index + 1} ends (overlap).`,
      });
    }
  }
  return issues;
}

/** Plain-text transcript: one cue per line, line breaks flattened. */
export function toTranscript(cues: Cue[]): string {
  return cues.map((cue) => cue.text.replace(/\s*\n\s*/g, " ").trim()).join("\n") + (cues.length > 0 ? "\n" : "");
}

/** Sorts cues by start time (stable), returning a new array. */
export function sortCues(cues: Cue[]): Cue[] {
  return [...cues].sort((a, b) => a.start - b.start || a.end - b.end);
}
