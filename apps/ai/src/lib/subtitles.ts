/**
 * SRT/WebVTT export for Whisper transcription chunks.
 *
 * The serializers mirror apps/video/src/lib/subtitles.ts
 * (serializeSrt/serializeVtt) and the timestamp formatters mirror
 * apps/video/src/lib/time.ts (formatSrtTime/formatVttTime). Apps
 * cannot import each other, so the small serialization half is kept
 * here with this pointer; keep the output byte-compatible with the
 * video app's versions.
 *
 * The timestamps are real: the AI transcription tool runs Whisper
 * (transformers.js) with return_timestamps: true and the pipeline
 * returns one chunk per segment with [start, end] in seconds. The
 * engine step packages/engine audio.transcribe passes
 * return_timestamps: false, so engine workflows only get plain text
 * — subtitle export lives here, where the chunks actually exist.
 */

export interface TranscriptChunk {
  timestamp: [number, number | null];
  text: string;
}

export interface SubtitleCue {
  start: number;
  end: number;
  text: string;
}

/**
 * Converts Whisper chunks to subtitle cues. Empty chunks are
 * dropped and text is trimmed. Whisper can leave a chunk's end
 * null (typically the final chunk): the end is then taken from the
 * next chunk's start — a real boundary the model produced — and
 * only for a trailing chunk with no successor does it fall back to
 * start + 1s as a display duration. An end at or before its start
 * is repaired the same way. No timestamps are ever invented for
 * chunks the model did not return.
 */
export function chunksToCues(chunks: readonly TranscriptChunk[]): SubtitleCue[] {
  const cues: SubtitleCue[] = [];
  chunks.forEach((chunk, i) => {
    const text = chunk.text.trim();
    if (!text) return;
    const start = Math.max(0, chunk.timestamp[0]);
    let end = chunk.timestamp[1];
    if (end === null || end <= start) {
      const next = chunks[i + 1];
      end = next && next.timestamp[0] > start ? next.timestamp[0] : start + 1;
    }
    cues.push({ start, end, text });
  });
  return cues;
}

/** Splits seconds into whole milliseconds, clamped at 0. */
function toParts(seconds: number): { h: number; m: number; s: number; ms: number } {
  const totalMs = Math.max(0, Math.round(seconds * 1000));
  const ms = totalMs % 1000;
  const totalSeconds = Math.floor(totalMs / 1000);
  const s = totalSeconds % 60;
  const totalMinutes = Math.floor(totalSeconds / 60);
  const m = totalMinutes % 60;
  const h = Math.floor(totalMinutes / 60);
  return { h, m, s, ms };
}

const pad2 = (n: number): string => String(n).padStart(2, "0");

/** SRT timestamp: "HH:MM:SS,mmm". Mirrors apps/video formatSrtTime. */
export function formatSrtTime(seconds: number): string {
  const { h, m, s, ms } = toParts(seconds);
  return `${pad2(h)}:${pad2(m)}:${pad2(s)},${String(ms).padStart(3, "0")}`;
}

/** WebVTT timestamp: "HH:MM:SS.mmm". Mirrors apps/video formatVttTime. */
export function formatVttTime(seconds: number): string {
  const { h, m, s, ms } = toParts(seconds);
  return `${pad2(h)}:${pad2(m)}:${pad2(s)}.${String(ms).padStart(3, "0")}`;
}

/** Serializes cues as SRT (numbered cues, comma decimal separator). */
export function serializeSrt(cues: readonly SubtitleCue[]): string {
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
export function serializeVtt(cues: readonly SubtitleCue[]): string {
  const body = cues
    .map((cue) => `${formatVttTime(cue.start)} --> ${formatVttTime(cue.end)}\n${cue.text}`)
    .join("\n\n");
  return body ? `WEBVTT\n\n${body}\n` : "WEBVTT\n";
}
