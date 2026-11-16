import { describe, expect, it } from "vitest";
import {
  clampRange,
  formatSecondsArg,
  formatSrtTime,
  formatTimecode,
  parseSubtitleTime,
  parseTimecode,
} from "./time";

describe("parseTimecode", () => {
  it("parses plain seconds", () => {
    expect(parseTimecode("90")).toBe(90);
    expect(parseTimecode("90.5")).toBe(90.5);
    expect(parseTimecode("90,5")).toBe(90.5);
    expect(parseTimecode("  12  ")).toBe(12);
  });
  it("parses MM:SS and HH:MM:SS", () => {
    expect(parseTimecode("1:30")).toBe(90);
    expect(parseTimecode("1:30.25")).toBe(90.25);
    expect(parseTimecode("1:02:03")).toBe(3723);
    expect(parseTimecode("01:02:03.500")).toBe(3723.5);
  });
  it("parses hours beyond 99", () => {
    expect(parseTimecode("100:00:00")).toBe(360000);
  });
  it("rejects invalid input", () => {
    expect(parseTimecode("")).toBeNull();
    expect(parseTimecode("abc")).toBeNull();
    expect(parseTimecode("-5")).toBeNull();
    expect(parseTimecode("1:60")).toBeNull();
    expect(parseTimecode("1:2:3:4")).toBeNull();
    expect(parseTimecode("1:5")).toBeNull();
  });
});

describe("formatTimecode / formatSrtTime", () => {
  it("formats with millisecond precision", () => {
    expect(formatTimecode(3723.5)).toBe("01:02:03.500");
    expect(formatSrtTime(3723.5)).toBe("01:02:03,500");
    expect(formatTimecode(0)).toBe("00:00:00.000");
  });
  it("rounds to the nearest millisecond", () => {
    expect(formatTimecode(1.0004)).toBe("00:00:01.000");
    expect(formatTimecode(1.0006)).toBe("00:00:01.001");
    expect(formatTimecode(59.9999)).toBe("00:01:00.000");
  });
  it("does not truncate hours past 99", () => {
    expect(formatTimecode(360000)).toBe("100:00:00.000");
    expect(formatSrtTime(360000 + 61)).toBe("100:01:01,000");
  });
  it("clamps negative values to zero", () => {
    expect(formatTimecode(-3)).toBe("00:00:00.000");
  });
});

describe("parseSubtitleTime", () => {
  it("parses SRT and VTT timestamps", () => {
    expect(parseSubtitleTime("00:01:02,500")).toBe(62.5);
    expect(parseSubtitleTime("00:01:02.500")).toBe(62.5);
    expect(parseSubtitleTime("01:02.500")).toBe(62.5);
    expect(parseSubtitleTime("00:00:05.5")).toBe(5.5);
    expect(parseSubtitleTime("00:00:05.05")).toBe(5.05);
  });
  it("parses hours beyond 99", () => {
    expect(parseSubtitleTime("100:00:01,000")).toBe(360001);
  });
  it("rejects malformed timestamps", () => {
    expect(parseSubtitleTime("00:00:05")).toBeNull();
    expect(parseSubtitleTime("aa:bb:cc,ddd")).toBeNull();
    expect(parseSubtitleTime("00:75:05,000")).toBeNull();
  });
  it("round-trips through the formatters", () => {
    for (const t of [0, 0.001, 62.5, 3723.25, 360000]) {
      expect(parseSubtitleTime(formatSrtTime(t))).toBeCloseTo(t, 3);
      expect(parseSubtitleTime(formatTimecode(t))).toBeCloseTo(t, 3);
    }
  });
});

describe("formatSecondsArg", () => {
  it("formats plain seconds with 3 decimals", () => {
    expect(formatSecondsArg(62.5)).toBe("62.500");
    expect(formatSecondsArg(0)).toBe("0.000");
  });
});

describe("clampRange", () => {
  it("clamps to the duration and computes the length", () => {
    expect(clampRange(10, 20, 100)).toEqual({ start: 10, end: 20, duration: 10 });
    expect(clampRange(-5, 500, 100)).toEqual({ start: 0, end: 100, duration: 100 });
  });
  it("treats end 0/undefined as the end of the media", () => {
    expect(clampRange(10, 0, 100)).toEqual({ start: 10, end: 100, duration: 90 });
    expect(clampRange(10, undefined, 100)).toEqual({ start: 10, end: 100, duration: 90 });
  });
  it("rejects empty or out-of-media ranges", () => {
    expect(clampRange(50, 50, 100)).toBeNull();
    expect(clampRange(150, 200, 100)).toBeNull();
    expect(clampRange(0, 10, 0)).toBeNull();
  });
});
