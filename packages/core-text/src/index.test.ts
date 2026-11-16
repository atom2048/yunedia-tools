import { describe, expect, it } from "vitest";
import {
  convertCase,
  convertWidth,
  countText,
  dedupeLines,
  diffLines,
  removeWhitespace,
  replaceLiteral,
  sortLines,
} from "./index.js";

describe("countText", () => {
  it("counts English text", () => {
    const c = countText("Hello world.\nSecond line here.");
    expect(c.words).toBe(5);
    expect(c.lines).toBe(2);
    expect(c.sentences).toBe(2);
  });
  it("counts Japanese characters as graphemes", () => {
    const c = countText("こんにちは世界");
    expect(c.characters).toBe(7);
    expect(c.reportCharacters).toBe(7);
  });
  it("excludes line breaks from the report count", () => {
    const c = countText("ab\ncd");
    expect(c.reportCharacters).toBe(4);
    expect(c.bytes).toBe(5);
  });
  it("handles empty input", () => {
    expect(countText("").characters).toBe(0);
  });
});

describe("transforms", () => {
  it("replaces literally and counts", () => {
    const r = replaceLiteral("a-b-a", "a", "x");
    expect(r.result).toBe("x-b-x");
    expect(r.count).toBe(2);
  });
  it("dedupes lines keeping order", () => {
    const r = dedupeLines("b\na\nb");
    expect(r.result).toBe("b\na");
    expect(r.removed).toBe(1);
  });
  it("removes all whitespace", () => {
    expect(removeWhitespace("a b\tc\nd", "all")).toBe("abcd");
  });
  it("sorts lines naturally", () => {
    expect(sortLines("item10\nitem2\nitem1", "asc")).toBe("item1\nitem2\nitem10");
  });
  it("converts case", () => {
    expect(convertCase("hello world", "title")).toBe("Hello World");
    expect(convertCase("HELLO", "lower")).toBe("hello");
  });
  it("converts width", () => {
    expect(convertWidth("ＡＢＣ　１２３", "half")).toBe("ABC 123");
    expect(convertWidth("ABC 123", "full")).toBe("ＡＢＣ　１２３");
  });
});

describe("diffLines", () => {
  it("marks added and removed lines", () => {
    const d = diffLines("a\nb\nc", "a\nx\nc");
    expect(d).toEqual([
      { type: "same", text: "a" },
      { type: "removed", text: "b" },
      { type: "added", text: "x" },
      { type: "same", text: "c" },
    ]);
  });
});
