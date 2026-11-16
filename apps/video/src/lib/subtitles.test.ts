import { describe, expect, it } from "vitest";
import {
  parseSubtitles,
  serializeSrt,
  serializeVtt,
  shiftCues,
  sortCues,
  toTranscript,
  validateCues,
  type Cue,
} from "./subtitles";

const SRT_SAMPLE = `1
00:00:01,000 --> 00:00:03,500
Hello world.

2
00:00:04,000 --> 00:00:06,000
Second line
with two rows.
`;

const VTT_SAMPLE = `WEBVTT

NOTE
This is a comment block.

00:00:01.000 --> 00:00:03.500 align:center
Hello world.

cue-2
00:00:04.000 --> 00:00:06.000
Second line
`;

describe("parseSubtitles", () => {
  it("parses SRT with identifiers and multi-line text", () => {
    const result = parseSubtitles(SRT_SAMPLE);
    expect(result.format).toBe("srt");
    expect(result.warnings).toEqual([]);
    expect(result.cues).toEqual([
      { start: 1, end: 3.5, text: "Hello world." },
      { start: 4, end: 6, text: "Second line\nwith two rows." },
    ]);
  });

  it("parses VTT, skipping NOTE blocks, identifiers and cue settings", () => {
    const result = parseSubtitles(VTT_SAMPLE);
    expect(result.format).toBe("vtt");
    expect(result.warnings).toEqual([]);
    expect(result.cues).toEqual([
      { start: 1, end: 3.5, text: "Hello world." },
      { start: 4, end: 6, text: "Second line" },
    ]);
  });

  it("tolerates CRLF and a BOM", () => {
    const crlf = "\uFEFF" + SRT_SAMPLE.replace(/\n/g, "\r\n");
    const result = parseSubtitles(crlf);
    expect(result.cues.length).toBe(2);
    expect(result.cues[0]!.text).toBe("Hello world.");
  });

  it("parses timestamps past 99 hours", () => {
    const result = parseSubtitles("1\n100:00:01,000 --> 100:00:02,000\nLate cue.\n");
    expect(result.cues).toEqual([{ start: 360001, end: 360002, text: "Late cue." }]);
  });

  it("reports malformed blocks as warnings and keeps the good ones", () => {
    const messy = [
      "1",
      "00:00:01,000 --> 00:00:02,000",
      "Good.",
      "",
      "2",
      "not a timing line",
      "Broken.",
      "",
      "3",
      "00:00:05,000 --> 00:00:06,000",
      "",
      "4",
      "00:99:07,000 --> 00:00:08,000",
      "Bad minutes.",
    ].join("\n");
    const result = parseSubtitles(messy);
    expect(result.cues).toEqual([{ start: 1, end: 2, text: "Good." }]);
    expect(result.warnings.length).toBe(3);
    expect(result.warnings[0]).toContain("Block 2");
  });

  it("handles empty input", () => {
    expect(parseSubtitles("")).toEqual({ format: "srt", cues: [], warnings: [] });
    expect(parseSubtitles("WEBVTT\n")).toEqual({ format: "vtt", cues: [], warnings: [] });
  });
});

describe("serialize + round-trip", () => {
  const cues: Cue[] = [
    { start: 1, end: 3.5, text: "Hello world." },
    { start: 4, end: 6, text: "Second line\nwith two rows." },
    { start: 360001, end: 360002.25, text: "Past 99 hours." },
  ];

  it("serializes SRT with numbering and comma decimals", () => {
    const srt = serializeSrt(cues.slice(0, 1));
    expect(srt).toBe("1\n00:00:01,000 --> 00:00:03,500\nHello world.\n");
  });

  it("serializes VTT with the header and dot decimals", () => {
    const vtt = serializeVtt(cues.slice(0, 1));
    expect(vtt).toBe("WEBVTT\n\n00:00:01.000 --> 00:00:03.500\nHello world.\n");
  });

  it("round-trips SRT -> cues -> SRT", () => {
    const parsed = parseSubtitles(serializeSrt(cues));
    expect(parsed.cues).toEqual(cues);
  });

  it("round-trips VTT -> cues -> VTT and SRT <-> VTT", () => {
    expect(parseSubtitles(serializeVtt(cues)).cues).toEqual(cues);
    expect(parseSubtitles(serializeVtt(parseSubtitles(SRT_SAMPLE).cues)).cues).toEqual(
      parseSubtitles(SRT_SAMPLE).cues,
    );
  });

  it("serializes an empty cue list", () => {
    expect(serializeSrt([])).toBe("");
    expect(serializeVtt([])).toBe("WEBVTT\n");
  });
});

describe("shiftCues", () => {
  const cues: Cue[] = [
    { start: 1, end: 3, text: "a" },
    { start: 5, end: 7, text: "b" },
  ];
  it("shifts forward and backward", () => {
    expect(shiftCues(cues, 2)).toEqual([
      { start: 3, end: 5, text: "a" },
      { start: 7, end: 9, text: "b" },
    ]);
    expect(shiftCues(cues, -2)).toEqual([
      { start: 0, end: 1, text: "a" },
      { start: 3, end: 5, text: "b" },
    ]);
  });
  it("drops cues that end before zero and does not mutate the input", () => {
    const shifted = shiftCues(cues, -6);
    expect(shifted).toEqual([{ start: 0, end: 1, text: "b" }]);
    expect(cues[0]).toEqual({ start: 1, end: 3, text: "a" });
  });
});

describe("validateCues", () => {
  it("accepts clean cues", () => {
    expect(
      validateCues([
        { start: 0, end: 1, text: "a" },
        { start: 1, end: 2, text: "b" },
      ]),
    ).toEqual([]);
  });
  it("flags end <= start, empty text and negative starts", () => {
    const issues = validateCues([
      { start: -1, end: 0, text: "x" },
      { start: 2, end: 2, text: "y" },
      { start: 3, end: 4, text: "  " },
    ]);
    expect(issues.map((i) => i.kind)).toEqual(["negative-start", "end-not-after-start", "empty-text"]);
  });
  it("flags overlaps by start order, reporting original indices", () => {
    const issues = validateCues([
      { start: 5, end: 9, text: "late" },
      { start: 1, end: 6, text: "early" },
    ]);
    expect(issues).toEqual([
      { index: 0, kind: "overlap", message: "Cue 1: starts before cue 2 ends (overlap)." },
    ]);
  });
});

describe("toTranscript / sortCues", () => {
  it("flattens cue text into one line per cue", () => {
    expect(
      toTranscript([
        { start: 0, end: 1, text: "Hello\nworld." },
        { start: 1, end: 2, text: "Next." },
      ]),
    ).toBe("Hello world.\nNext.\n");
    expect(toTranscript([])).toBe("");
  });
  it("sorts by start then end without mutating", () => {
    const cues: Cue[] = [
      { start: 5, end: 6, text: "b" },
      { start: 1, end: 9, text: "a2" },
      { start: 1, end: 2, text: "a1" },
    ];
    expect(sortCues(cues).map((c) => c.text)).toEqual(["a1", "a2", "b"]);
    expect(cues[0]!.text).toBe("b");
  });
});
