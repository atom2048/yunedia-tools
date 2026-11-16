/**
 * Frame-capture planning for the browser-native video tools (stills
 * extractor and contact sheet). Pure math only — the components do the
 * actual seeking and canvas drawing at these timestamps.
 */

/** Hard cap on captures per run, so a long video cannot flood memory. */
export const MAX_CAPTURES = 200;

/**
 * Timestamps for `count` evenly spaced frames: the midpoint of each of
 * `count` equal segments across the duration. Count is clamped to
 * [1, MAX_CAPTURES]; a non-positive duration yields no frames.
 */
export function evenlySpacedTimes(duration: number, count: number): number[] {
  if (!Number.isFinite(duration) || duration <= 0) return [];
  const n = Math.min(MAX_CAPTURES, Math.max(1, Math.floor(count)));
  const times: number[] = [];
  for (let i = 0; i < n; i++) {
    times.push(((i + 0.5) * duration) / n);
  }
  return times;
}

/**
 * Timestamps for "every N seconds" capture: N, 2N, 3N, ... strictly
 * before the end of the video. When the video is shorter than one
 * interval, the midpoint is returned so the run still yields a frame.
 * Capped at MAX_CAPTURES.
 */
export function intervalTimes(duration: number, everySeconds: number): number[] {
  if (!Number.isFinite(duration) || duration <= 0) return [];
  if (!Number.isFinite(everySeconds) || everySeconds <= 0) return [];
  const times: number[] = [];
  for (let t = everySeconds; t < duration && times.length < MAX_CAPTURES; t += everySeconds) {
    times.push(t);
  }
  return times.length > 0 ? times : [duration / 2];
}

/**
 * Grid layout for a contact sheet of `count` cells. Columns grow with
 * the square root of the count (bounded by maxCols), so sheets stay
 * roughly square; the canvas size is exact cell multiples.
 */
export function contactSheetLayout(
  count: number,
  cellWidth: number,
  cellHeight: number,
  maxCols = 6,
): { cols: number; rows: number; width: number; height: number } {
  const n = Math.max(1, Math.floor(count));
  const cols = Math.min(maxCols, Math.max(1, Math.ceil(Math.sqrt(n))));
  const rows = Math.ceil(n / cols);
  return { cols, rows, width: cols * cellWidth, height: rows * cellHeight };
}

/** Deterministic capture file name: "clip-frame-003-00-01-12-500.png". */
export function captureFileName(
  base: string,
  index: number,
  timeSeconds: number,
  ext: string,
): string {
  const totalMs = Math.max(0, Math.round(timeSeconds * 1000));
  const ms = totalMs % 1000;
  const totalSeconds = Math.floor(totalMs / 1000);
  const s = totalSeconds % 60;
  const m = Math.floor(totalSeconds / 60) % 60;
  const h = Math.floor(totalSeconds / 3600);
  const pad = (v: number, l = 2) => String(v).padStart(l, "0");
  return `${base}-frame-${pad(index + 1, 3)}-${pad(h)}-${pad(m)}-${pad(s)}-${pad(ms, 3)}.${ext}`;
}
