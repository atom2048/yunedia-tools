/**
 * Data steps for the engine, wrapping @yunedia/core-dev (pure L0
 * functions) plus the new JSON Schema inference in ./schema.ts.
 *
 * Conversion honesty (audit §6): CSV carries no types — csvToJson
 * returns all-string values, and jsonToCsv stringifies nested objects
 * into cells. A JSON -> CSV -> JSON round trip is lossy; the steps
 * surface that in their output meta instead of hiding it.
 */

import { checkJson, csvToJson, formatJson, guardCsvFormula, jsonToCsv, parseCsvRows } from "@yunedia/core-dev";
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

/* ------------------------------- CSV cleaning ------------------------------ */

/** What data.csvClean found in, and did to, a CSV input. */
export interface CsvCleanReport {
  /** Data rows in the input (header excluded). */
  rows: number;
  /** Column names of the output (trimmed when trimming is on). */
  columns: string[];
  /**
   * Empty or absent cells per column, counted on the RAW input
   * (before any cleaning). Every column is listed, even at zero.
   */
  missingCells: { column: string; count: number }[];
  /**
   * Rows that repeat an earlier row, counted AFTER optional
   * trimming (so "A, 1" and "A,1" are duplicates when trimming is
   * on, and distinct when it is off).
   */
  duplicateRows: number;
  /** Duplicates actually removed (0 unless dropping is on). */
  droppedDuplicates: number;
  /** Data cells whose value changed by trimming (0 when trimming is off). */
  trimmedCells: number;
  /** Data rows in the cleaned output. */
  outputRows: number;
}

export interface CsvCleanOptions {
  dropDuplicates: boolean;
  trimWhitespace: boolean;
}

/**
 * One CSV cell, quoted exactly the way core-dev's jsonToCsv quotes,
 * with the same formula-injection guard applied first: these cells
 * are parsed CSV text (always strings), and the cleaned output is
 * exactly the kind of file a user opens in a spreadsheet.
 */
function csvCellText(value: string): string {
  const text = guardCsvFormula(value);
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

function serializeCsvRows(rows: readonly (readonly string[])[]): string {
  return rows.map((row) => row.map(csvCellText).join(",")).join("\r\n");
}

/**
 * Inspect and clean CSV text at the row level (core-dev parseCsvRows
 * does the parsing, so quoted cells and CRLF behave exactly as in
 * data.csvToJson). The first row is the header. Rows shorter than
 * the header are padded with empty cells in the output; extra cells
 * beyond the header width are kept, never dropped silently.
 */
export function cleanCsvText(
  text: string,
  options: CsvCleanOptions,
): { csv: string; report: CsvCleanReport } {
  const parsed = parseCsvRows(text);
  const headerRow = parsed[0];
  if (headerRow === undefined) {
    throw new Error("data.csvClean: no CSV rows found in the input");
  }
  const dataRows = parsed.slice(1);
  const width = headerRow.length;

  // Inspection runs on the raw input: a cell is missing when it is
  // absent (short row) or exactly empty.
  const missingCells = headerRow.map((column, columnIndex) => ({
    column: options.trimWhitespace ? column.trim() : column,
    count: dataRows.reduce(
      (sum, row) => sum + ((row[columnIndex] ?? "") === "" ? 1 : 0),
      0,
    ),
  }));
  const columns = options.trimWhitespace ? headerRow.map((cell) => cell.trim()) : [...headerRow];

  // Cleaning: trim first (so duplicate detection sees final values),
  // then count and optionally drop repeated rows.
  let trimmedCells = 0;
  const processed = dataRows.map((row) => {
    const padded =
      row.length < width ? [...row, ...Array.from({ length: width - row.length }, () => "")] : [...row];
    if (!options.trimWhitespace) return padded;
    return padded.map((cell) => {
      const trimmed = cell.trim();
      if (trimmed !== cell) trimmedCells += 1;
      return trimmed;
    });
  });
  const seen = new Set<string>();
  let duplicateRows = 0;
  const kept: string[][] = [];
  for (const row of processed) {
    const key = JSON.stringify(row);
    if (seen.has(key)) {
      duplicateRows += 1;
      if (!options.dropDuplicates) kept.push(row);
    } else {
      seen.add(key);
      kept.push(row);
    }
  }

  const report: CsvCleanReport = {
    rows: dataRows.length,
    columns,
    missingCells,
    duplicateRows,
    droppedDuplicates: options.dropDuplicates ? duplicateRows : 0,
    trimmedCells,
    outputRows: kept.length,
  };
  return { csv: serializeCsvRows([columns, ...kept]), report };
}

/**
 * Inspect a CSV text and clean it: the output is the cleaned CSV
 * (still text, so data.csvToJson can continue the chain) and the
 * full inspection report travels in `meta.csvClean`.
 */
export const dataCsvCleanStep: StepDef = {
  id: "data.csvClean",
  title: "Inspect and clean CSV",
  input: "text",
  output: "text",
  privacy: "local",
  config: [
    { key: "dropDuplicates", label: "Drop duplicate rows", type: "boolean", default: true },
    { key: "trimWhitespace", label: "Trim whitespace in cells", type: "boolean", default: true },
  ],
  run: async (input, config) => {
    if (input.kind !== "text") {
      throw new Error(
        `Step "data.csvClean" requires a text artifact (CSV), got "${input.kind}"`,
      );
    }
    const { csv, report } = cleanCsvText(input.text, {
      dropDuplicates: config.dropDuplicates !== false,
      trimWhitespace: config.trimWhitespace !== false,
    });
    return textArtifact(csv, {
      ...(input.name !== undefined ? { name: input.name } : {}),
      meta: { ...(input.meta ?? {}), csvClean: report },
    });
  },
};

export const dataSteps: readonly StepDef[] = [
  dataJsonValidateStep,
  dataJsonFormatStep,
  dataSchemaGenerateStep,
  dataJsonToCsvStep,
  dataCsvCleanStep,
  dataCsvToJsonStep,
];

/** Register all data steps (skips any already registered). */
export function registerDataSteps(): void {
  registerSteps(dataSteps);
}
