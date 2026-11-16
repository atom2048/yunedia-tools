import { describe, expect, it } from "vitest";
import {
  MAX_CAPTURES,
  captureFileName,
  contactSheetLayout,
  evenlySpacedTimes,
  intervalTimes,
} from "./frames";

describe("evenlySpacedTimes", () => {
  it("returns segment midpoints", () => {
    expect(evenlySpacedTimes(100, 4)).toEqual([12.5, 37.5, 62.5, 87.5]);
    expect(evenlySpacedTimes(10, 1)).toEqual([5]);
  });
  it("clamps the count and rejects bad durations", () => {
    expect(evenlySpacedTimes(100, 0)).toEqual([50]);
    expect(evenlySpacedTimes(100, 99999).length).toBe(MAX_CAPTURES);
    expect(evenlySpacedTimes(0, 4)).toEqual([]);
    expect(evenlySpacedTimes(Number.NaN, 4)).toEqual([]);
  });
});

describe("intervalTimes", () => {
  it("steps by the interval, strictly before the end", () => {
    expect(intervalTimes(95, 10)).toEqual([10, 20, 30, 40, 50, 60, 70, 80, 90]);
    expect(intervalTimes(30, 10)).toEqual([10, 20]);
  });
  it("falls back to the midpoint for short videos", () => {
    expect(intervalTimes(8, 10)).toEqual([4]);
  });
  it("caps the number of captures", () => {
    expect(intervalTimes(100000, 1).length).toBe(MAX_CAPTURES);
  });
  it("rejects bad input", () => {
    expect(intervalTimes(100, 0)).toEqual([]);
    expect(intervalTimes(-1, 10)).toEqual([]);
  });
});

describe("contactSheetLayout", () => {
  it("grows columns with the square root of the count", () => {
    expect(contactSheetLayout(12, 320, 180)).toEqual({ cols: 4, rows: 3, width: 1280, height: 540 });
    expect(contactSheetLayout(1, 320, 180)).toEqual({ cols: 1, rows: 1, width: 320, height: 180 });
  });
  it("respects maxCols", () => {
    const layout = contactSheetLayout(100, 100, 100, 6);
    expect(layout.cols).toBe(6);
    expect(layout.rows).toBe(17);
  });
});

describe("captureFileName", () => {
  it("embeds index and timestamp", () => {
    expect(captureFileName("clip", 0, 0, "png")).toBe("clip-frame-001-00-00-00-000.png");
    expect(captureFileName("clip", 2, 3723.5, "jpg")).toBe("clip-frame-003-01-02-03-500.jpg");
  });
});
