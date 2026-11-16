import { describe, expect, it } from "vitest";
import {
  chunksToCues,
  formatSrtTime,
  formatVttTime,
  serializeSrt,
  serializeVtt,
} from "./subtitles";

describe("chunksToCues", () => {
  it("passes real timestamps through and trims text", () => {
    expect(
      chunksToCues([
        { timestamp: [0, 2.5], text: "  Hello. " },
        { timestamp: [2.5, 4], text: "World." },
      ]),
    ).toEqual([
      { start: 0, end: 2.5, text: "Hello." },
      { start: 2.5, end: 4, text: "World." },
    ]);
  });

  it("borrows the next chunk's start when an end is null mid-list", () => {
    const cues = chunksToCues([
      { timestamp: [0, null], text: "a" },
      { timestamp: [3, 5], text: "b" },
    ]);
    expect(cues[0]).toEqual({ start: 0, end: 3, text: "a" });
  });

  it("falls back to start + 1s only for a trailing null end", () => {
    const cues = chunksToCues([
      { timestamp: [0, 2], text: "a" },
      { timestamp: [2, null], text: "b" },
    ]);
    expect(cues[1]).toEqual({ start: 2, end: 3, text: "b" });
  });

  it("repairs an end at or before its start the same way", () => {
    const cues = chunksToCues([
      { timestamp: [2, 2], text: "a" },
      { timestamp: [4, 6], text: "b" },
    ]);
    expect(cues[0]!.end).toBe(4);
  });

  it("drops empty chunks and clamps negative starts", () => {
    expect(
      chunksToCues([
        { timestamp: [-1, 1], text: "kept" },
        { timestamp: [1, 2], text: "   " },
      ]),
    ).toEqual([{ start: 0, end: 1, text: "kept" }]);
  });
});

describe("timestamp formatting", () => {
  it("formats SRT (comma) and VTT (dot) timestamps identically otherwise", () => {
    expect(formatSrtTime(3661.5)).toBe("01:01:01,500");
    expect(formatVttTime(3661.5)).toBe("01:01:01.500");
    expect(formatSrtTime(0)).toBe("00:00:00,000");
    expect(formatVttTime(59.999)).toBe("00:00:59.999");
  });
  it("rounds to whole milliseconds and never truncates hours", () => {
    expect(formatSrtTime(1.23456)).toBe("00:00:01,235");
    expect(formatSrtTime(100 * 3600)).toBe("100:00:00,000");
  });
});

describe("serializers", () => {
  const cues = [
    { start: 0, end: 2.5, text: "Hello." },
    { start: 2.5, end: 4, text: "World." },
  ];
  it("serializeSrt numbers cues and ends with a newline", () => {
    expect(serializeSrt(cues)).toBe(
      "1\n00:00:00,000 --> 00:00:02,500\nHello.\n\n2\n00:00:02,500 --> 00:00:04,000\nWorld.\n",
    );
  });
  it("serializeVtt writes the WEBVTT header", () => {
    expect(serializeVtt(cues)).toBe(
      "WEBVTT\n\n00:00:00.000 --> 00:00:02.500\nHello.\n\n00:00:02.500 --> 00:00:04.000\nWorld.\n",
    );
  });
  it("handles zero cues", () => {
    expect(serializeSrt([])).toBe("");
    expect(serializeVtt([])).toBe("WEBVTT\n");
  });
  it("end to end: Whisper chunks become an SRT file", () => {
    const srt = serializeSrt(
      chunksToCues([
        { timestamp: [0, 1.5], text: "First line" },
        { timestamp: [1.5, null], text: "Second line" },
      ]),
    );
    expect(srt).toBe(
      "1\n00:00:00,000 --> 00:00:01,500\nFirst line\n\n2\n00:00:01,500 --> 00:00:02,500\nSecond line\n",
    );
  });
});
