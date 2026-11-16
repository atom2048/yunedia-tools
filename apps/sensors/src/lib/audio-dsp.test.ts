import { describe, expect, it } from "vitest";
import {
  applyFades,
  applyGain,
  clampSampleRange,
  dbToLinear,
  detectSilentRanges,
  edgeSilence,
  fadeCurveValue,
  findPeak,
  gainToReachPeak,
  joinChannels,
  peakToDb,
  pixelToSeconds,
  secondsToPixel,
  sliceChannels,
  toChannelCount,
  waveformPeaks,
} from "./audio-dsp";

/** Constant-amplitude test signal. */
function tone(length: number, amplitude: number): Float32Array {
  return new Float32Array(length).fill(amplitude);
}

/** Silence of `length` samples. */
function silence(length: number): Float32Array {
  return new Float32Array(length);
}

/** Concatenates Float32Arrays (test fixture builder). */
function cat(...parts: Float32Array[]): Float32Array {
  const out = new Float32Array(parts.reduce((n, p) => n + p.length, 0));
  let offset = 0;
  for (const p of parts) {
    out.set(p, offset);
    offset += p.length;
  }
  return out;
}

describe("findPeak", () => {
  it("finds the largest absolute value across channels", () => {
    expect(findPeak([new Float32Array([0.1, -0.4]), new Float32Array([0.3, 0.25])])).toBeCloseTo(0.4);
  });
  it("is 0 for silence and for no channels", () => {
    expect(findPeak([silence(10)])).toBe(0);
    expect(findPeak([])).toBe(0);
  });
});

describe("peakToDb / dbToLinear", () => {
  it("maps full scale to 0 dBFS and half scale to about -6.02 dBFS", () => {
    expect(peakToDb(1)).toBeCloseTo(0);
    expect(peakToDb(0.5)).toBeCloseTo(-6.0206, 3);
  });
  it("maps 0 to -Infinity", () => {
    expect(peakToDb(0)).toBe(-Infinity);
  });
  it("round-trips", () => {
    expect(dbToLinear(peakToDb(0.25))).toBeCloseTo(0.25);
    expect(dbToLinear(0)).toBe(1);
    expect(dbToLinear(20)).toBeCloseTo(10);
  });
});

describe("gainToReachPeak", () => {
  it("computes the multiplier to hit the target peak", () => {
    // 0.5 peak to -1 dBFS: 10^(-1/20) / 0.5
    expect(gainToReachPeak(0.5, -1)).toBeCloseTo(1.7824, 3);
    // already at target
    expect(gainToReachPeak(1, 0)).toBeCloseTo(1);
    // attenuating a hot signal
    expect(gainToReachPeak(1, -6.0206)).toBeCloseTo(0.5, 3);
  });
  it("returns 1 for silent input instead of Infinity", () => {
    expect(gainToReachPeak(0, -1)).toBe(1);
  });
});

describe("applyGain", () => {
  it("scales every sample and does not mutate the input", () => {
    const input = new Float32Array([0.5, -0.25]);
    const out = applyGain([input], 2);
    expect(Array.from(out[0]!)).toEqual([1, -0.5]);
    expect(Array.from(input)).toEqual([0.5, -0.25]);
  });
});

describe("waveformPeaks", () => {
  it("reports per-bucket extremes merged across channels", () => {
    const peaks = waveformPeaks(
      [new Float32Array([0.5, -0.5, 0.25, -0.25]), new Float32Array([0.125, 0.25, -0.75, 0])],
      2,
    );
    expect(peaks).toEqual([
      { min: -0.5, max: 0.5 },
      { min: -0.75, max: 0.25 },
    ]);
  });
  it("handles empty input", () => {
    expect(waveformPeaks([], 10)).toEqual([]);
    expect(waveformPeaks([silence(0)], 10)).toEqual([]);
    expect(waveformPeaks([silence(4)], 0)).toEqual([]);
  });
});

describe("detectSilentRanges", () => {
  // sampleRate 1000 → 1 sample = 1 ms; default frame = 10 samples.
  const sr = 1000;
  it("finds leading and trailing silence around a tone", () => {
    const data = cat(silence(500), tone(500, 0.5), silence(500));
    const ranges = detectSilentRanges([data], sr, -40, 0.3);
    expect(ranges).toEqual([
      { start: 0, end: 0.5 },
      { start: 1, end: 1.5 },
    ]);
  });
  it("drops silent spans shorter than the minimum duration", () => {
    const data = cat(tone(500, 0.5), silence(100), tone(500, 0.5));
    expect(detectSilentRanges([data], sr, -40, 0.3)).toEqual([]);
    expect(detectSilentRanges([data], sr, -40, 0.05)).toEqual([{ start: 0.5, end: 0.6 }]);
  });
  it("treats a frame as sounding when ANY channel is above threshold", () => {
    const left = cat(silence(300), tone(300, 0.5));
    const right = cat(tone(300, 0.5), silence(300));
    // Each half has one loud channel, so nothing is silent.
    expect(detectSilentRanges([left, right], sr, -40, 0.1)).toEqual([]);
  });
  it("respects the threshold: quiet-but-audible signal is not silence", () => {
    const quiet = tone(500, 0.005); // about -46 dBFS
    expect(detectSilentRanges([quiet], sr, -40, 0.1)).toEqual([{ start: 0, end: 0.5 }]);
    expect(detectSilentRanges([quiet], sr, -50, 0.1)).toEqual([]);
  });
  it("handles a trailing partial frame", () => {
    const data = cat(tone(505, 0.5), silence(100)); // 605 samples, last frame partial
    const ranges = detectSilentRanges([data], sr, -40, 0.05);
    expect(ranges).toEqual([{ start: 0.51, end: 0.605 }]);
  });
  it("returns nothing for empty input", () => {
    expect(detectSilentRanges([], sr, -40, 0.1)).toEqual([]);
    expect(detectSilentRanges([silence(0)], sr, -40, 0.1)).toEqual([]);
  });
});

describe("edgeSilence", () => {
  it("extracts leading and trailing trims", () => {
    expect(
      edgeSilence(
        [
          { start: 0, end: 0.5 },
          { start: 1, end: 1.5 },
        ],
        1.5,
      ),
    ).toEqual({ trimStart: 0.5, trimEnd: 1 });
  });
  it("reports only the side that has edge silence", () => {
    expect(edgeSilence([{ start: 0, end: 0.25 }], 2)).toEqual({ trimStart: 0.25, trimEnd: null });
    expect(edgeSilence([{ start: 1.75, end: 2 }], 2)).toEqual({ trimStart: null, trimEnd: 1.75 });
    expect(edgeSilence([{ start: 0.5, end: 0.75 }], 2)).toEqual({ trimStart: null, trimEnd: null });
  });
  it("refuses to trim a completely silent file", () => {
    expect(edgeSilence([{ start: 0, end: 2 }], 2)).toEqual({ trimStart: null, trimEnd: null });
  });
});

describe("fadeCurveValue", () => {
  it("hits exactly 0 and 1 at the ends for both curves", () => {
    for (const curve of ["linear", "exponential"] as const) {
      expect(fadeCurveValue(0, curve)).toBe(0);
      expect(fadeCurveValue(1, curve)).toBeCloseTo(1);
    }
  });
  it("linear is a straight ramp; exponential starts gentler", () => {
    expect(fadeCurveValue(0.5, "linear")).toBe(0.5);
    expect(fadeCurveValue(0.5, "exponential")).toBeCloseTo(0.1824, 3);
    expect(fadeCurveValue(0.5, "exponential")).toBeLessThan(fadeCurveValue(0.5, "linear"));
  });
  it("clamps out-of-range positions", () => {
    expect(fadeCurveValue(-1, "linear")).toBe(0);
    expect(fadeCurveValue(2, "linear")).toBe(1);
  });
});

describe("applyFades", () => {
  const sr = 1000;
  it("fades in from zero and leaves the rest untouched", () => {
    const out = applyFades([tone(1000, 1)], sr, 0.5, 0, "linear")[0]!;
    expect(out[0]).toBe(0);
    expect(out[250]).toBeCloseTo(0.5);
    expect(out[500]).toBe(1);
    expect(out[999]).toBe(1);
  });
  it("fades out to zero at the last sample", () => {
    const out = applyFades([tone(1000, 1)], sr, 0, 0.5, "linear")[0]!;
    expect(out[499]).toBe(1);
    expect(out[999]).toBe(0);
  });
  it("overlapping fades take the smaller envelope", () => {
    // 0.4 s file, 0.3 s fade-in and 0.3 s fade-out overlap in the middle.
    const out = applyFades([tone(400, 1)], sr, 0.3, 0.3, "linear")[0]!;
    expect(out[0]).toBe(0);
    expect(out[399]).toBe(0);
    expect(out[200]).toBeCloseTo(199 / 300); // fade-out side is smaller here
    expect(Math.max(...out)).toBeLessThan(1);
  });
  it("does not mutate the input and tolerates zero-length fades", () => {
    const input = tone(100, 0.5);
    const out = applyFades([input], sr, 0, 0, "exponential")[0]!;
    expect(Array.from(out)).toEqual(Array.from(input));
    expect(out).not.toBe(input);
  });
});

describe("toChannelCount", () => {
  it("duplicates mono into stereo", () => {
    const out = toChannelCount([new Float32Array([1, 2])], 2);
    expect(out.map((c) => Array.from(c))).toEqual([
      [1, 2],
      [1, 2],
    ]);
  });
  it("averages stereo down to mono", () => {
    const out = toChannelCount([new Float32Array([1, 0]), new Float32Array([0, 1])], 1);
    expect(Array.from(out[0]!)).toEqual([0.5, 0.5]);
  });
  it("copies when the count already matches", () => {
    const input = new Float32Array([1, 2]);
    const out = toChannelCount([input], 1);
    expect(Array.from(out[0]!)).toEqual([1, 2]);
    expect(out[0]).not.toBe(input);
  });
});

describe("joinChannels", () => {
  it("concatenates parts and reports sample offsets", () => {
    const result = joinChannels([
      [new Float32Array([1, 2])],
      [new Float32Array([3])],
      [new Float32Array([4, 5, 6])],
    ]);
    expect(Array.from(result.channels[0]!)).toEqual([1, 2, 3, 4, 5, 6]);
    expect(result.offsetsSamples).toEqual([0, 2, 3]);
    expect(result.totalSamples).toBe(6);
  });
  it("normalizes channel counts to the widest part", () => {
    const result = joinChannels([
      [new Float32Array([1])],
      [new Float32Array([2]), new Float32Array([3])],
    ]);
    expect(result.channels).toHaveLength(2);
    expect(Array.from(result.channels[0]!)).toEqual([1, 2]);
    expect(Array.from(result.channels[1]!)).toEqual([1, 3]);
  });
});

describe("sliceChannels / clampSampleRange", () => {
  it("slices a clamped span from every channel", () => {
    const out = sliceChannels([new Float32Array([0, 1, 2, 3, 4])], -5, 99);
    expect(Array.from(out[0]!)).toEqual([0, 1, 2, 3, 4]);
    const mid = sliceChannels([new Float32Array([0, 1, 2, 3, 4])], 1, 3);
    expect(Array.from(mid[0]!)).toEqual([1, 2]);
  });
  it("clampSampleRange converts seconds and guarantees start < end", () => {
    expect(clampSampleRange(0.5, 1.5, 2000, 1000)).toEqual({ start: 500, end: 1500 });
    expect(clampSampleRange(-1, 99, 2000, 1000)).toEqual({ start: 0, end: 2000 });
    const tiny = clampSampleRange(1.9999, 1.9999, 2000, 1000);
    expect(tiny.start).toBeLessThan(tiny.end);
    expect(tiny.end).toBeLessThanOrEqual(2000);
  });
});

describe("pixel/second mapping", () => {
  it("round-trips and clamps", () => {
    expect(pixelToSeconds(50, 100, 4)).toBe(2);
    expect(secondsToPixel(2, 100, 4)).toBe(50);
    expect(pixelToSeconds(-10, 100, 4)).toBe(0);
    expect(pixelToSeconds(250, 100, 4)).toBe(4);
    expect(secondsToPixel(99, 100, 4)).toBe(100);
    expect(pixelToSeconds(10, 0, 4)).toBe(0);
  });
});
