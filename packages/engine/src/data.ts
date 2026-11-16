/**
 * Data steps for the engine, wrapping @yunedia/core-dev (pure L0
 * functions) plus the new JSON Schema inference in ./schema.ts.
 *
 * Conversion honesty (audit §6): CSV carries no types — csvToJson
 * returns all-string values, and jsonToCsv stringifies nested objects
 * into cells. A JSON -> CSV -> JSON round trip is lossy; the steps
 * surface that in their output meta instead of hiding it.
 */

import { checkJson, csvToJson, formatJson, jsonToCsv } from "@yunedia/core-dev";
import { registerSteps } from "./registry.js";
import { inferSchema } from "./schema.js";
import type { Artifact, StepDef } from "./types.js";
import { dataArtifact, textArtifact } from "./types.js";

export { inferSchema, mergeSchemas } from "./schema.js";
export type { JsonSchema } from "./schema.js";

/** The parsed JSON value of a text (JSON source) or data artifact. */
function inputAsJsonValue(input: Artifact, stepId: string): unknown {
  if (input.kind === "data") return input.value;
  if (input.kind === "text") {
    try {
      return JSON.parse(input.text) as unknown;
    } catch (error) {
      throw new Error(
        `Step "${stepId}" received text that is not valid JSON: ${
          error instanceof Error ? error.message : String(error)
        }`,
        { cause: error },
      );
    }
  }
  throw new Error(
    `Step "${stepId}" requires a text or data artifact, got "${input.kind}"`,
  );
}

/**
 * Validate JSON. Passthrough: the input artifact is returned unchanged
 * with the verdict in `meta.json` ({ valid: true } or
 * { valid: false, error }). For a data artifact the value is already
 * parsed, so it is valid by construction.
 */
export const dataJsonValidateStep: StepDef = {
  id: "data.jsonValidate",
  title: "Validate JSON",
  input: ["text", "data"],
  output: "same",
  privacy: "local",
  run: async (input) => {
    if (input.kind === "text") {
      const check = checkJson(input.text);
      const verdict = check.valid
        ? { valid: true }
        : { valid: false, error: check.error ?? "Invalid JSON" };
      return { ...input, meta: { ...(input.meta ?? {}), json: verdict } };
    }
    if (input.kind === "data") {
      return { ...input, meta: { ...(input.meta ?? {}), json: { valid: true } } };
    }
    throw new Error(
      `Step "data.jsonValidate" requires a text or data artifact, got "${input.kind}"`,
    );
  },
};

/** Format JSON text with a 2- or 4-space indent. Throws on invalid JSON. */
export const dataJsonFormatStep: StepDef = {
  id: "data.jsonFormat",
  title: "Format JSON",
  input: "text",
  output: "text",
  privacy: "local",
  config: [{ key: "indent", label: "Indent", type: "select", options: [2, 4], default: 2 }],
  run: async (input, config) => {
    if (input.kind !== "text") {
      throw new Error(
        `Step "data.jsonFormat" requires a text artifact, got "${input.kind}"`,
      );
    }
    const indent = typeof config.indent === "number" ? config.indent : 2;
    return textArtifact(formatJson(input.text, indent), {
      ...(input.name !== undefined ? { name: input.name } : {}),
    });
  },
};

/** Generate a JSON Schema (draft-07 shape) describing the input value. */
export const dataSchemaGenerateStep: StepDef = {
  id: "data.schemaGenerate",
  title: "Generate JSON Schema",
  input: ["data", "text"],
  output: "data",
  privacy: "local",
  run: async (input) => {
    const value = inputAsJsonValue(input, "data.schemaGenerate");
    return dataArtifact(inferSchema(value), {
      ...(input.name !== undefined ? { name: input.name } : {}),
      meta: { generatedFrom: input.kind },
    });
  },
};

/**
 * Convert a JSON value (array of objects, or a single object/value) to
 * CSV text, following core-dev jsonToCsv semantics: the header is the
 * union of row keys and nested objects are JSON-stringified into cells.
 */
export const dataJsonToCsvStep: StepDef = {
  id: "data.jsonToCsv",
  title: "JSON to CSV",
  input: ["data", "text"],
  output: "text",
  privacy: "local",
  run: async (input) => {
    const value = inputAsJsonValue(input, "data.jsonToCsv");
    return textArtifact(jsonToCsv(value), {
      ...(input.name !== undefined ? { name: input.name } : {}),
      meta: {
        note: "Nested objects/arrays are JSON-stringified into cells (core-dev jsonToCsv semantics).",
      },
    });
  },
};

/**
 * Parse CSV text (first row is the header) into an array of row
 * objects. All values are strings — CSV carries no type information,
 * so converting back to JSON does not restore numbers or booleans.
 */
export const dataCsvToJsonStep: StepDef = {
  id: "data.csvToJson",
  title: "CSV to JSON",
  input: "text",
  output: "data",
  privacy: "local",
  run: async (input) => {
    if (input.kind !== "text") {
      throw new Error(
        `Step "data.csvToJson" requires a text artifact, got "${input.kind}"`,
      );
    }
    const rows = csvToJson(input.text);
    return dataArtifact(rows, {
      ...(input.name !== undefined ? { name: input.name } : {}),
      meta: {
        rowCount: rows.length,
        note: "All values are strings; CSV carries no type information.",
      },
    });
  },
};

export const dataSteps: readonly StepDef[] = [
  dataJsonValidateStep,
  dataJsonFormatStep,
  dataSchemaGenerateStep,
  dataJsonToCsvStep,
  dataCsvToJsonStep,
];

/** Register all data steps (skips any already registered). */
export function registerDataSteps(): void {
  registerSteps(dataSteps);
}
