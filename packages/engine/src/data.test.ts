import { beforeAll, describe, expect, it } from "vitest";
import { getStep } from "./registry.js";
import { registerDataSteps } from "./data.js";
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
