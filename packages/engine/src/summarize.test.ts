import { describe, expect, it } from "vitest";
import { splitSentences, summarizeSentences, summarizeText } from "./summarize.js";

const ROBOT_TEXT = [
  "Robots build cars in the factory.",
  "Robots weld metal and robots paint shells and robots assemble parts.",
  "The cafeteria serves soup at noon.",
  "Robots inspect every finished car carefully.",
].join(" ");

describe("summarize: english", () => {
  it("picks the most central sentence", () => {
    const kept = summarizeSentences(ROBOT_TEXT, 1);
    expect(kept).toHaveLength(1);
    expect(kept[0]?.text).toBe(
      "Robots weld metal and robots paint shells and robots assemble parts.",
    );
  });

  it("keeps the requested count, in original order, using only source sentences", () => {
    const kept = summarizeSentences(ROBOT_TEXT, 2);
    expect(kept).toHaveLength(2);
    const source = splitSentences(ROBOT_TEXT);
    for (const sentence of kept) {
      expect(source).toContain(sentence.text);
    }
    expect(kept[0]?.index).toBeLessThan(kept[1]?.index as number);
  });

  it("summarizeText joins the kept sentences and honors the ratio mode", () => {
    expect(summarizeText(ROBOT_TEXT, { sentences: 1 })).toBe(
      "Robots weld metal and robots paint shells and robots assemble parts.",
    );
    const byRatio = summarizeSentences(ROBOT_TEXT, Math.max(1, Math.round(4 * 0.5)));
    expect(byRatio).toHaveLength(2);
    expect(summarizeText(ROBOT_TEXT, { ratio: 50 }).split(/(?<=[.!?]) /)).toHaveLength(2);
  });

  it("handles empty text", () => {
    expect(summarizeText("", { sentences: 2 })).toBe("");
    expect(summarizeSentences("   ", 2)).toEqual([]);
  });
});

describe("summarize: japanese (smoke)", () => {
  const JA_TEXT =
    "猫はよく寝る動物である。猫は毛づくろいをする。犬は散歩が好きである。猫は高いところに登る。";

  it("returns source sentences only, count respected, order preserved", () => {
    const kept = summarizeSentences(JA_TEXT, 2);
    expect(kept).toHaveLength(2);
    const source = splitSentences(JA_TEXT);
    expect(source).toHaveLength(4);
    for (const sentence of kept) {
      expect(source).toContain(sentence.text);
    }
    expect(kept[0]?.index).toBeLessThan(kept[1]?.index as number);
    const joined = summarizeText(JA_TEXT, { sentences: 2 });
    for (const sentence of kept) {
      expect(joined).toContain(sentence.text);
    }
  });
});
