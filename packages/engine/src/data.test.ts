import { beforeAll, describe, expect, it } from "vitest";
import { getStep } from "./registry.js";
import { cleanCsvText, registerDataSteps, type CsvCleanReport } from "./data.js";
import type { Artifact, StepDef } from "./types.js";
import { dataArtifact, textArtifact } from "./types.js";

const ctx = { signal: new AbortController().signal };

function step(id: string): StepDef {
  const def = getStep(id);
  if (def === undefined) throw new Error(`step ${id} not registered`);
  return def;
}

beforeAll(() => {
  registerDataSteps();
});

describe("data.jsonValidate", () => {
  it("annotates a valid text input and returns it unchanged", async () => {
    const input = textArtifact('{"a":1}');
    const out = await step("data.jsonValidate").run(input, {}, ctx);
    expect(out.kind).toBe("text");
    expect(out).toMatchObject({ text: '{"a":1}', meta: { json: { valid: true } } });
  });

  it("reports the parse error for invalid JSON", async () => {
    const out = await step("data.jsonValidate").run(textArtifact("{nope"), {}, ctx);
    const meta = (out as Artifact).meta as { json: { valid: boolean; error?: string } };
    expect(meta.json.valid).toBe(false);
    expect(typeof meta.json.error).toBe("string");
  });

  it("treats a data artifact as valid by construction", async () => {
    const out = await step("data.jsonValidate").run(dataArtifact({ a: 1 }), {}, ctx);
    expect(out.kind).toBe("data");
    expect(out).toMatchObject({ meta: { json: { valid: true } } });
  });
});

describe("data.jsonFormat", () => {
  it("formats with the configured indent", async () => {
    const out = await step("data.jsonFormat").run(
      textArtifact('{"b":1,"a":2}'),
      { indent: 2 },
      ctx,
    );
    expect(out).toEqual(textArtifact('{\n  "b": 1,\n  "a": 2\n}'));
    const out4 = await step("data.jsonFormat").run(
      textArtifact('{"b":1}'),
      { indent: 4 },
      ctx,
    );
    expect(out4).toEqual(textArtifact('{\n    "b": 1\n}'));
  });

  it("throws on invalid JSON", async () => {
    await expect(step("data.jsonFormat").run(textArtifact("{"), {}, ctx)).rejects.toThrow();
  });
});

describe("data.schemaGenerate", () => {
  it("generates a schema from a data artifact", async () => {
    const out = await step("data.schemaGenerate").run(
      dataArtifact({ name: "Ada", scores: [1, 2] }),
      {},
      ctx,
    );
    expect(out.kind).toBe("data");
    expect(out).toMatchObject({
      value: {
        type: "object",
        properties: {
          name: { type: "string" },
          scores: { type: "array", items: { type: "integer" } },
        },
        required: ["name", "scores"],
      },
    });
  });

  it("accepts JSON text input and rejects non-JSON text", async () => {
    const out = await step("data.schemaGenerate").run(textArtifact('{"a":1}'), {}, ctx);
    expect(out).toMatchObject({
      value: { type: "object", properties: { a: { type: "integer" } }, required: ["a"] },
    });
    await expect(
      step("data.schemaGenerate").run(textArtifact("not json"), {}, ctx),
    ).rejects.toThrow(/not valid JSON/);
  });
});

describe("data.jsonToCsv / data.csvToJson round trip", () => {
  it("converts data to CSV text and back, with values becoming strings", async () => {
    const rows = [
      { name: "Ada", age: 36 },
      { name: "Grace", age: 85 },
    ];
    const csvOut = await step("data.jsonToCsv").run(dataArtifact(rows), {}, ctx);
    expect(csvOut.kind).toBe("text");
    if (csvOut.kind !== "text") throw new Error("expected text");
    expect(csvOut.text).toBe("name,age\r\nAda,36\r\nGrace,85");

    const backOut = await step("data.csvToJson").run(csvOut, {}, ctx);
    expect(backOut.kind).toBe("data");
    if (backOut.kind !== "data") throw new Error("expected data");
    // The round trip is lossy by CSV's nature: numbers come back as strings.
    expect(backOut.value).toEqual([
      { name: "Ada", age: "36" },
      { name: "Grace", age: "85" },
    ]);
    expect(backOut.meta).toMatchObject({ rowCount: 2 });
  });

  it("converts JSON text input to CSV", async () => {
    const out = await step("data.jsonToCsv").run(textArtifact('[{"a":1},{"a":2}]'), {}, ctx);
    expect(out).toEqual(
      expect.objectContaining({ kind: "text", text: "a\r\n1\r\n2" }),
    );
  });
});

describe("data.csvClean", () => {
  const messy = [
    "name,age,city",
    "Alice,30,Tokyo",
    "Bob,,Osaka",
    "Alice,30,Tokyo",
    " Carol ,25, Kyoto ",
    "Dave,40,",
  ].join("\n");

  function reportOf(out: Artifact): CsvCleanReport {
    const report = (out.meta as { csvClean?: CsvCleanReport } | undefined)?.csvClean;
    if (report === undefined) throw new Error("expected meta.csvClean");
    return report;
  }

  it("reports missing cells per column, duplicates and trims, then cleans", async () => {
    const out = await step("data.csvClean").run(textArtifact(messy), {}, ctx);
    expect(out.kind).toBe("text");
    if (out.kind !== "text") throw new Error("expected text");
    const report = reportOf(out);
    expect(report.rows).toBe(5);
    expect(report.columns).toEqual(["name", "age", "city"]);
    expect(report.missingCells).toEqual([
      { column: "name", count: 0 },
      { column: "age", count: 1 },
      { column: "city", count: 1 },
    ]);
    expect(report.duplicateRows).toBe(1);
    expect(report.droppedDuplicates).toBe(1);
    expect(report.trimmedCells).toBe(2);
    expect(report.outputRows).toBe(4);
    expect(out.text).toBe(
      "name,age,city\r\nAlice,30,Tokyo\r\nBob,,Osaka\r\nCarol,25,Kyoto\r\nDave,40,",
    );
  });

  it("guards formula-leading cells in the cleaned output", async () => {
    const hostile = ["name,note", "Eve,=2+5+cmd|' /C calc'!A0", "Mallory, @SUM(1+1)"].join("\n");
    const out = await step("data.csvClean").run(textArtifact(hostile), {}, ctx);
    expect(out.kind).toBe("text");
    if (out.kind !== "text") throw new Error("expected text");
    expect(out.text).toBe(
      "name,note\r\nEve,'=2+5+cmd|' /C calc'!A0\r\nMallory,'@SUM(1+1)",
    );
  });

  it("feeds data.csvToJson: the cleaned CSV parses to the kept rows", async () => {
    const cleaned = await step("data.csvClean").run(textArtifact(messy), {}, ctx);
    const out = await step("data.csvToJson").run(cleaned, {}, ctx);
    expect(out.kind).toBe("data");
    if (out.kind !== "data") throw new Error("expected data");
    expect(out.value).toEqual([
      { name: "Alice", age: "30", city: "Tokyo" },
      { name: "Bob", age: "", city: "Osaka" },
      { name: "Carol", age: "25", city: "Kyoto" },
      { name: "Dave", age: "40", city: "" },
    ]);
    expect(out.meta).toMatchObject({ rowCount: 4 });
  });

  it("keeps duplicates when dropping is off, but still counts them", async () => {
    const out = await step("data.csvClean").run(
      textArtifact(messy),
      { dropDuplicates: false },
      ctx,
    );
    const report = reportOf(out);
    expect(report.duplicateRows).toBe(1);
    expect(report.droppedDuplicates).toBe(0);
    expect(report.outputRows).toBe(5);
  });

  it("detects duplicates after trimming only when trimming is on", () => {
    const csv = "a,b\nX, 1\nX,1";
    const trimmed = cleanCsvText(csv, { dropDuplicates: true, trimWhitespace: true });
    expect(trimmed.report.duplicateRows).toBe(1);
    expect(trimmed.report.outputRows).toBe(1);
    const raw = cleanCsvText(csv, { dropDuplicates: true, trimWhitespace: false });
    expect(raw.report.duplicateRows).toBe(0);
    expect(raw.report.outputRows).toBe(2);
    expect(raw.report.trimmedCells).toBe(0);
  });

  it("preserves quoted cells containing commas through the round trip", () => {
    const { csv } = cleanCsvText('name,note\nAda,"x, y"', {
      dropDuplicates: true,
      trimWhitespace: true,
    });
    expect(csv).toBe('name,note\r\nAda,"x, y"');
  });

  it("handles a header-only CSV and rejects empty input", async () => {
    const out = await step("data.csvClean").run(textArtifact("a,b"), {}, ctx);
    expect(out).toMatchObject({ kind: "text", text: "a,b" });
    expect(reportOf(out).rows).toBe(0);
    await expect(step("data.csvClean").run(textArtifact(""), {}, ctx)).rejects.toThrow(
      /no CSV rows/,
    );
    await expect(
      step("data.csvClean").run(dataArtifact([1, 2]), {}, ctx),
    ).rejects.toThrow(/requires a text artifact/);
  });
});
