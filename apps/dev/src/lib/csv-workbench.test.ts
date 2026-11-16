import { describe, expect, it } from "vitest";
import {
  dedupeRows,
  dropColumn,
  renameHeader,
  setCell,
  tableFromCsv,
  tableToCsv,
  tableToJson,
  type CsvTable,
} from "./csv-workbench";

const sample: CsvTable = {
  headers: ["name", "city", "score"],
  rows: [
    ["Ann", "Tokyo", "91"],
    ["Bob", "Osaka", "77"],
    ["Ann", "Tokyo", "91"],
  ],
};

describe("tableFromCsv", () => {
  it("parses headers and rows, padding short rows", () => {
    const table = tableFromCsv("a,b,c\n1,2,3\n4,5\n");
    expect(table.headers).toEqual(["a", "b", "c"]);
    expect(table.rows).toEqual([
      ["1", "2", "3"],
      ["4", "5", ""],
    ]);
  });

  it("handles quoted cells and truncates over-long rows", () => {
    const table = tableFromCsv('a,b\n"x,y",2,extra\n');
    expect(table.rows).toEqual([["x,y", "2"]]);
  });

  it("throws on empty input", () => {
    expect(() => tableFromCsv("")).toThrow();
    expect(() => tableFromCsv("\n\n")).toThrow();
  });
});

describe("dedupeRows", () => {
  it("removes exact duplicate rows and reports the count", () => {
    const { table, removed } = dedupeRows(sample);
    expect(removed).toBe(1);
    expect(table.rows).toHaveLength(2);
    expect(table.headers).toEqual(sample.headers);
  });

  it("keeps rows that differ in any cell", () => {
    const t: CsvTable = { headers: ["a"], rows: [["1"], ["1 "], ["1"]] };
    const { table, removed } = dedupeRows(t);
    expect(removed).toBe(1);
    expect(table.rows).toEqual([["1"], ["1 "]]);
  });
});

describe("dropColumn", () => {
  it("drops the column from headers and all rows", () => {
    const table = dropColumn(sample, 1);
    expect(table.headers).toEqual(["name", "score"]);
    expect(table.rows[0]).toEqual(["Ann", "91"]);
  });

  it("refuses the last column and bad indices", () => {
    expect(() => dropColumn({ headers: ["a"], rows: [["1"]] }, 0)).toThrow();
    expect(() => dropColumn(sample, 3)).toThrow();
    expect(() => dropColumn(sample, -1)).toThrow();
  });
});

describe("renameHeader", () => {
  it("renames and trims", () => {
    expect(renameHeader(sample, 0, "  person ").headers).toEqual([
      "person",
      "city",
      "score",
    ]);
  });

  it("rejects empty names and bad indices", () => {
    expect(() => renameHeader(sample, 0, "   ")).toThrow();
    expect(() => renameHeader(sample, 9, "x")).toThrow();
  });
});

describe("setCell", () => {
  it("updates one cell without mutating the input", () => {
    const table = setCell(sample, 1, 2, "80");
    expect(table.rows[1]).toEqual(["Bob", "Osaka", "80"]);
    expect(sample.rows[1]).toEqual(["Bob", "Osaka", "77"]);
  });

  it("rejects out-of-range indices", () => {
    expect(() => setCell(sample, 3, 0, "x")).toThrow();
    expect(() => setCell(sample, 0, 3, "x")).toThrow();
  });
});

describe("tableToCsv", () => {
  it("serializes with quoting and the formula guard", () => {
    const table: CsvTable = {
      headers: ["a", "b"],
      rows: [["x,y", "=SUM(A1:A2)"], ['say "hi"', "plain"]],
    };
    expect(tableToCsv(table)).toBe(
      "a,b\r\n\"x,y\",'=SUM(A1:A2)\r\n\"say \"\"hi\"\"\",plain",
    );
  });

  it("round-trips through tableFromCsv", () => {
    expect(tableFromCsv(tableToCsv(sample))).toEqual(sample);
  });
});

describe("tableToJson", () => {
  it("emits an array of objects keyed by header", () => {
    const parsed = JSON.parse(tableToJson(sample)) as Record<string, string>[];
    expect(parsed[0]).toEqual({ name: "Ann", city: "Tokyo", score: "91" });
    expect(parsed).toHaveLength(3);
  });
});
