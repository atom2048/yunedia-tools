/**
 * Pure DSP helpers for the Audio Editor (apps/sensors).
 *
 * Everything here works on plain Float32Array channel data — no Web
 * Audio types — so the math is unit-testable in Node and the React
 * component stays a thin adapter between AudioBuffers and these
 * functions. Channel arrays are treated as immutable inputs: every
 * transform returns new arrays.
 *
 * Terminology honesty: levels here are dBFS (decibels relative to
 * full scale), and the gain operation is PEAK normalization — it
 * scales the whole signal so the single loudest sample reaches a
 * target peak. It is not loudness normalization (LUFS/LKFS), which
 * would require an integrated-loudness measurement (ITU-R BS.1770);
 * nothing in this module measures loudness.
 */

/** A silent span, in seconds from the start of the audio. */
export interface SilenceRange {
  start: number;
  end: number;
}

export type FadeCurve = "linear" | "exponential";

/** Largest absolute sample value across all channels (0 for silence). */
export function findPeak(channels: readonly Float32Array[]): number {
  let peak = 0;
  for (const data of channels) {
    for (let i = 0; i < data.length; i++) {
      const v = Math.abs(data[i]!);
      if (v > peak) peak = v;
    }
  }
  return peak;
}

/** Peak amplitude (linear, 0..1+) to dBFS. 0 maps to -Infinity. */
export function peakToDb(peak: number): number {
  if (peak <= 0) return -Infinity;
  return 20 * Math.log10(peak);
}

/** dB value to a linear amplitude multiplier. */
export function dbToLinear(db: number): number {
  return Math.pow(10, db / 20);
}

/**
 * Gain multiplier that makes `currentPeak` reach `targetDb` dBFS.
 * Returns 1 for silent input (there is nothing to scale) and never
 * returns a non-finite value.
 */
export function gainToReachPeak(currentPeak: number, targetDb: number): number {
  if (currentPeak <= 0) return 1;
  const gain = dbToLinear(targetDb) / currentPeak;
  return Number.isFinite(gain) ? gain : 1;
}

/** Returns new channel arrays with every sample multiplied by `gain`. */
export function applyGain(
  channels: readonly Float32Array[],
  gain: number,
): Float32Array[] {
  return channels.map((data) => {
    const out = new Float32Array(data.length);
    for (let i = 0; i < data.length; i++) out[i] = data[i]! * gain;
    return out;
  });
}

/**
 * Min/max pairs for drawing a waveform: the channels are merged
 * (a bucket spans the same sample range in every channel) and each
 * bucket reports the extremes across all channels.
 */
export function waveformPeaks(
  channels: readonly Float32Array[],
  buckets: number,
): { min: number; max: number }[] {
  const length = channels.length > 0 ? channels[0]!.length : 0;
  const out: { min: number; max: number }[] = [];
  if (buckets <= 0 || length === 0) return out;
  for (let b = 0; b < buckets; b++) {
    const start = Math.floor((b * length) / buckets);
    const end = Math.max(start + 1, Math.floor(((b + 1) * length) / buckets));
    let min = Infinity;
    let max = -Infinity;
    for (const data of channels) {
      for (let i = start; i < end && i < data.length; i++) {
        const v = data[i]!;
        if (v < min) min = v;
        if (v > max) max = v;
      }
    }
    out.push({ min: min === Infinity ? 0 : min, max: max === -Infinity ? 0 : max });
  }
  return out;
}

/**
 * Detects silent ranges. The audio is scanned in short frames
 * (default 10 ms); a frame is silent when every channel's peak in
 * that frame is below `thresholdDb` dBFS. Consecutive silent frames
 * merge into one range, and ranges shorter than `minSilenceSec` are
 * dropped. Ranges are in seconds, in file order.
 */
export function detectSilentRanges(
  channels: readonly Float32Array[],
  sampleRate: number,
  thresholdDb: number,
  minSilenceSec: number,
  frameSec = 0.01,
): SilenceRange[] {
  const length = channels.length > 0 ? channels[0]!.length : 0;
  if (length === 0 || sampleRate <= 0) return [];
  const threshold = dbToLinear(thresholdDb);
  const frameSamples = Math.max(1, Math.round(sampleRate * frameSec));
  const frameCount = Math.ceil(length / frameSamples);
  const ranges: SilenceRange[] = [];
  let runStart = -1; // first silent frame of the current run
  const flush = (endFrameExclusive: number) => {
    if (runStart === -1) return;
    const start = (runStart * frameSamples) / sampleRate;
    const end = Math.min(length, endFrameExclusive * frameSamples) / sampleRate;
    if (end - start >= minSilenceSec) ranges.push({ start, end });
    runStart = -1;
  };
  for (let f = 0; f < frameCount; f++) {
    const from = f * frameSamples;
    const to = Math.min(length, from + frameSamples);
    let silent = true;
    for (const data of channels) {
      for (let i = from; i < to; i++) {
        if (Math.abs(data[i]!) >= threshold) {
          silent = false;
          break;
        }
      }
      if (!silent) break;
    }
    if (silent) {
      if (runStart === -1) runStart = f;
    } else {
      flush(f);
    }
  }
  flush(frameCount);
  return ranges;
}

/**
 * The leading/trailing silence to cut, derived from detected ranges:
 * `trimStart` is the end of the silent range that begins at (within
 * one frame of) 0, and `trimEnd` is the start of the silent range
 * that ends at (within one frame of) the total duration. Either side
 * is null when there is no edge silence. If the whole file is one
 * silent range, both are null — trimming would leave nothing, and
 * the caller should say so instead.
 */
export function edgeSilence(
  ranges: readonly SilenceRange[],
  durationSec: number,
  frameSec = 0.01,
): { trimStart: number | null; trimEnd: number | null } {
  const tolerance = frameSec * 1.5;
  let trimStart: number | null = null;
  let trimEnd: number | null = null;
  for (const range of ranges) {
    if (range.start <= tolerance && range.end >= durationSec - tolerance) {
      return { trimStart: null, trimEnd: null }; // entirely silent
    }
    if (range.start <= tolerance) trimStart = range.end;
    if (range.end >= durationSec - tolerance) trimEnd = range.start;
  }
  return { trimStart, trimEnd };
}

/**
 * Fade envelope value at normalized position x (0..1) of a fade-in.
 * "linear" is a straight ramp; "exponential" is a true exponential
 * ramp, (e^(3x) − 1) / (e^3 − 1), which starts gently and rises
 * steeply at the end (a fade-out uses the mirror image). Both hit
 * exactly 0 at x=0 and 1 at x=1.
 */
export function fadeCurveValue(x: number, curve: FadeCurve): number {
  const t = Math.min(1, Math.max(0, x));
  if (curve === "linear") return t;
  return (Math.exp(3 * t) - 1) / (Math.exp(3) - 1);
}

/**
 * Applies a fade-in and/or fade-out (in seconds) to copies of the
 * channels. Fades longer than the audio are clamped to the full
 * length; where the two fades would overlap, each sample takes the
 * smaller of the two envelope values so the result never exceeds
 * either fade.
 */
export function applyFades(
  channels: readonly Float32Array[],
  sampleRate: number,
  fadeInSec: number,
  fadeOutSec: number,
  curve: FadeCurve,
): Float32Array[] {
  const length = channels.length > 0 ? channels[0]!.length : 0;
  const fadeInSamples = Math.min(length, Math.max(0, Math.round(fadeInSec * sampleRate)));
  const fadeOutSamples = Math.min(length, Math.max(0, Math.round(fadeOutSec * sampleRate)));
  return channels.map((data) => {
    const out = new Float32Array(data);
    for (let i = 0; i < length; i++) {
      let gain = 1;
      if (fadeInSamples > 0 && i < fadeInSamples) {
        gain = Math.min(gain, fadeCurveValue(i / fadeInSamples, curve));
      }
      if (fadeOutSamples > 0 && i >= length - fadeOutSamples) {
        const x = (length - 1 - i) / fadeOutSamples;
        gain = Math.min(gain, fadeCurveValue(x, curve));
      }
      if (gain !== 1) out[i] = out[i]! * gain;
    }
    return out;
  });
}

/**
 * Converts channel data to a different channel count: same count
 * copies, mono duplicates into every target channel, and a wider
 * source is downmixed by averaging. Used to give every file in a
 * join the same shape.
 */
export function toChannelCount(
  channels: readonly Float32Array[],
  targetCount: number,
): Float32Array[] {
  if (channels.length === targetCount) return channels.map((d) => new Float32Array(d));
  const length = channels.length > 0 ? channels[0]!.length : 0;
  if (channels.length === 1) {
    return Array.from({ length: targetCount }, () => new Float32Array(channels[0]!));
  }
  if (targetCount === 1) {
    const out = new Float32Array(length);
    for (const data of channels) {
      for (let i = 0; i < length; i++) out[i] = out[i]! + data[i]! / channels.length;
    }
    return [out];
  }
  // Wider to narrower-but-not-mono (rare: e.g. 5.1 to stereo): keep
  // the first targetCount channels rather than inventing a mix.
  return channels.slice(0, targetCount).map((d) => new Float32Array(d));
}

export interface JoinResult {
  channels: Float32Array[];
  /** Start offset (samples) of each input within the joined audio. */
  offsetsSamples: number[];
  /** Total length in samples. */
  totalSamples: number;
}

/**
 * Concatenates several channel sets end to end. All inputs must
 * share a sample rate (the caller decodes with one AudioContext, so
 * they do); channel counts are normalized to the widest input via
 * toChannelCount. Offsets let the caller report where each file
 * landed.
 */
export function joinChannels(
  parts: readonly (readonly Float32Array[])[],
): JoinResult {
  const targetCount = Math.max(1, ...parts.map((p) => p.length));
  const normalized = parts.map((p) => toChannelCount(p, targetCount));
  const offsetsSamples: number[] = [];
  let totalSamples = 0;
  for (const part of normalized) {
    offsetsSamples.push(totalSamples);
    totalSamples += part.length > 0 ? part[0]!.length : 0;
  }
  const channels: Float32Array[] = [];
  for (let c = 0; c < targetCount; c++) {
    const out = new Float32Array(totalSamples);
    normalized.forEach((part, i) => {
      out.set(part[c]!, offsetsSamples[i]!);
    });
    channels.push(out);
  }
  return { channels, offsetsSamples, totalSamples };
}

/** Copies the [startSample, endSample) span out of every channel. */
export function sliceChannels(
  channels: readonly Float32Array[],
  startSample: number,
  endSample: number,
): Float32Array[] {
  const length = channels.length > 0 ? channels[0]!.length : 0;
  const start = Math.min(length, Math.max(0, Math.floor(startSample)));
  const end = Math.min(length, Math.max(start, Math.floor(endSample)));
  return channels.map((data) => data.slice(start, end));
}

/**
 * Converts a seconds range into a clamped sample range for a buffer
 * of `totalSamples` at `sampleRate`. Guarantees
 * 0 <= start < end <= totalSamples whenever totalSamples > 0.
 */
export function clampSampleRange(
  startSec: number,
  endSec: number,
  totalSamples: number,
  sampleRate: number,
): { start: number; end: number } {
  const start = Math.min(
    totalSamples - 1,
    Math.max(0, Math.round(startSec * sampleRate)),
  );
  const end = Math.min(totalSamples, Math.max(start + 1, Math.round(endSec * sampleRate)));
  return { start, end };
}

/** Maps a horizontal pixel position on the waveform to seconds. */
export function pixelToSeconds(x: number, widthPx: number, durationSec: number): number {
  if (widthPx <= 0) return 0;
  return Math.min(durationSec, Math.max(0, (x / widthPx) * durationSec));
}

/** Maps seconds to a horizontal pixel position on the waveform. */
export function secondsToPixel(sec: number, widthPx: number, durationSec: number): number {
  if (durationSec <= 0) return 0;
  return Math.min(widthPx, Math.max(0, (sec / durationSec) * widthPx));
}
