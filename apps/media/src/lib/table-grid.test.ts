import { describe, expect, it } from "vitest";
import {
  assignColumns,
  gridToCsv,
  groupRows,
  parseTsvWords,
  tsvToGrid,
  wordsToGrid,
  type TsvWord,
} from "./table-grid";

const HEADER =
  "level\tpage_num\tblock_num\tpar_num\tline_num\tword_num\tleft\ttop\twidth\theight\tconf\ttext";

function wordRow(
  text: string,
  left: number,
  top: number,
  width: number,
  height: number,
  conf = 95,
): string {
  return `5\t1\t1\t1\t1\t1\t${left}\t${top}\t${width}\t${height}\t${conf}\t${text}`;
}

function word(text: string, left: number, top: number, width = 40, height = 20): TsvWord {
  return { text, left, top, width, height, conf: 95 };
}

describe("parseTsvWords", () => {
  it("keeps only level-5 rows with text", () => {
    const tsv = [
      HEADER,
      "1\t1\t0\t0\t0\t0\t0\t0\t800\t600\t-1\t",
      "2\t1\t1\t0\t0\t0\t10\t10\t300\t100\t-1\t",
      wordRow("Hello", 10, 10, 50, 20),
      wordRow("", 70, 10, 10, 20),
      wordRow("World", 70, 10, 55, 20, 88),
    ].join("\n");
    const words = parseTsvWords(tsv);
    expect(words).toHaveLength(2);
    expect(words[0]).toMatchObject({ text: "Hello", left: 10, top: 10, width: 50, height: 20, conf: 95 });
    expect(words[1]).toMatchObject({ text: "World", conf: 88 });
  });

  it("handles CRLF and ignores malformed lines", () => {
    const tsv = [HEADER, "garbage line", wordRow("A", 0, 0, 10, 10)].join("\r\n");
    expect(parseTsvWords(tsv)).toHaveLength(1);
    expect(parseTsvWords("")).toEqual([]);
  });
});

describe("groupRows", () => {
  it("groups words on the same baseline and separates lines", () => {
    const rows = groupRows([
      word("b", 100, 12),
      word("a", 10, 10),
      word("c", 10, 60),
      word("d", 100, 62),
    ]);
    expect(rows.map((r) => r.map((w) => w.text))).toEqual([
      ["a", "b"],
      ["c", "d"],
    ]);
  });

  it("tolerates small vertical jitter within a row", () => {
    const rows = groupRows([word("x", 10, 100, 40, 20), word("y", 100, 105, 40, 20)]);
    expect(rows).toHaveLength(1);
  });

  it("does not merge a short word sitting between two lines", () => {
    // A word vertically spanning the gap overlaps each line by less
    // than half of the smaller height, so it forms its own row.
    const rows = groupRows([
      word("top", 10, 0, 40, 20),
      word("mid", 10, 25, 40, 10),
      word("bottom", 10, 50, 40, 20),
    ]);
    expect(rows.map((r) => r[0]!.text)).toEqual(["top", "mid", "bottom"]);
  });
});

describe("assignColumns", () => {
  it("clusters overlapping x-intervals into one column", () => {
    const words = [
      word("a", 10, 0),
      word("b", 200, 0),
      word("c", 14, 40), // same column as a (left jitter 4 <= tol 20)
      word("d", 390, 40),
    ];
    expect(assignColumns(words)).toEqual([0, 1, 0, 2]);
  });

  it("returns no columns for no words", () => {
    expect(assignColumns([])).toEqual([]);
  });
});

describe("wordsToGrid / tsvToGrid", () => {
  it("rebuilds a 3x3 table with an empty cell and a two-word cell", () => {
    const tsv = [
      HEADER,
      // header row
      wordRow("Name", 10, 10, 45, 20),
      wordRow("City", 200, 10, 40, 20),
      wordRow("Score", 400, 10, 50, 20),
      // row 2: two-word first cell, empty city cell
      wordRow("Ann", 10, 50, 35, 20),
      wordRow("Lee", 50, 50, 32, 20),
      wordRow("91", 400, 50, 25, 20),
      // row 3
      wordRow("Bob", 10, 90, 38, 20),
      wordRow("Osaka", 200, 90, 55, 20),
      wordRow("77", 400, 90, 25, 20),
    ].join("\n");
    expect(tsvToGrid(tsv)).toEqual([
      ["Name", "City", "Score"],
      ["Ann Lee", "", "91"],
      ["Bob", "Osaka", "77"],
    ]);
  });

  it("returns an empty grid for empty input", () => {
    expect(wordsToGrid([])).toEqual([]);
    expect(tsvToGrid(HEADER)).toEqual([]);
  });
});

describe("gridToCsv", () => {
  it("quotes cells with commas and guards formula-like cells", () => {
    expect(gridToCsv([["a,b", "=1+1"], ["plain", "x"]])).toBe(
      "\"a,b\",'=1+1\r\nplain,x",
    );
  });
});
