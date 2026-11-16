/**
 * Timecode parsing and formatting for the video tools.
 *
 * Pure functions, no DOM. Times are seconds (floats) everywhere inside
 * the app; subtitle files round to whole milliseconds on serialize.
 */

/**
 * Parses a timecode into seconds. Accepts:
 * - plain seconds: "90", "90.5", "90,5"
 * - "MM:SS" and "MM:SS.mmm"
 * - "HH:MM:SS" and "HH:MM:SS.mmm" (hours may exceed 99)
 * Returns null for anything else (including negative values and
 * minutes/seconds >= 60 in colon forms).
 */
export function parseTimecode(input: string): number | null {
  const text = input.trim();
  if (!text) return null;
  if (/^\d+(?:[.,]\d+)?$/.test(text)) {
    const value = Number(text.replace(",", "."));
    return Number.isFinite(value) ? value : null;
  }
  const colon = /^(\d+):([0-5]\d)(?::([0-5]\d))?(?:[.,](\d{1,3}))?$/.exec(text);
  if (!colon) return null;
  const [, first, second, third, frac] = colon;
  const fracSeconds = frac ? Number(`0.${frac}`) : 0;
  if (third !== undefined) {
    return Number(first) * 3600 + Number(second) * 60 + Number(third) + fracSeconds;
  }
  return Number(first) * 60 + Number(second) + fracSeconds;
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

/** "HH:MM:SS.mmm" — hours are padded to 2 digits but never truncated. */
export function formatTimecode(seconds: number): string {
  const { h, m, s, ms } = toParts(seconds);
  return `${pad2(h)}:${pad2(m)}:${pad2(s)}.${String(ms).padStart(3, "0")}`;
}

/** SRT timestamp: "HH:MM:SS,mmm". */
export function formatSrtTime(seconds: number): string {
  const { h, m, s, ms } = toParts(seconds);
  return `${pad2(h)}:${pad2(m)}:${pad2(s)},${String(ms).padStart(3, "0")}`;
}

/** WebVTT timestamp: "HH:MM:SS.mmm" (same shape as formatTimecode). */
export function formatVttTime(seconds: number): string {
  return formatTimecode(seconds);
}

/**
 * Parses an SRT/VTT timestamp ("HH:MM:SS,mmm", "MM:SS.mmm", ...) into
 * seconds. Hours accept any number of digits so files past 99 hours
 * still parse. Returns null when the shape is wrong.
 */
export function parseSubtitleTime(input: string): number | null {
  const match = /^(?:(\d+):)?([0-5]?\d):([0-5]\d)[.,](\d{1,3})$/.exec(input.trim());
  if (!match) return null;
  const [, hours, minutes, seconds, frac] = match;
  const fracSeconds = Number(`0.${(frac ?? "0").padEnd(3, "0")}`);
  return (
    Number(hours ?? 0) * 3600 + Number(minutes) * 60 + Number(seconds) + fracSeconds
  );
}

/** Formats seconds for ffmpeg arguments: fixed 3-decimal plain seconds. */
export function formatSecondsArg(seconds: number): string {
  return (Math.round(seconds * 1000) / 1000).toFixed(3);
}

/**
 * Validates a [start, end) range against a duration. Returns the
 * clamped range, or null when the range is empty or starts past the
 * end of the media. An end of 0/undefined means "to the end".
 */
export function clampRange(
  start: number,
  end: number | undefined,
  duration: number,
): { start: number; end: number; duration: number } | null {
  if (!Number.isFinite(duration) || duration <= 0) return null;
  const s = Math.min(Math.max(0, start), duration);
  const e = end === undefined || end <= 0 ? duration : Math.min(Math.max(0, end), duration);
  if (e - s <= 0) return null;
  return { start: s, end: e, duration: e - s };
}
