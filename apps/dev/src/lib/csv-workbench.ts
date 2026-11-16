/**
 * Pure table transforms for the CSV Workbench.
 *
 * A table is a header row plus data rows of string cells. Parsing
 * and the formula-injection guard come from `@yunedia/core-dev`
 * (the same code the JSON/CSV/YAML converter uses); everything here
 * is pure and returns new objects so the component can keep the
 * table in React state.
 */

import { guardCsvFormula, parseCsvRows } from "@yunedia/core-dev";

export interface CsvTable {
  headers: string[];
  rows: string[][];
}

/**
 * Parses CSV text into a table: the first row becomes the headers,
 * shorter rows are padded with empty cells and longer rows are
 * truncated to the header width. Throws when there is no header row.
 */
export function tableFromCsv(text: string): CsvTable {
  const parsed = parseCsvRows(text);
  if (parsed.length === 0) throw new Error("empty CSV");
  const headers = parsed[0]!;
  const width = headers.length;
  const rows = parsed.slice(1).map((row) => {
    const cells = row.slice(0, width);
    while (cells.length < width) cells.push("");
    return cells;
  });
  return { headers: headers.slice(), rows };
}

/**
 * Removes rows whose cells are all identical to an earlier row
 * (exact match, no trimming). Returns the new table and how many
 * rows were removed.
 */
export function dedupeRows(table: CsvTable): { table: CsvTable; removed: number } {
  const seen = new Set<string>();
  const rows: string[][] = [];
  for (const row of table.rows) {
    const key = JSON.stringify(row);
    if (seen.has(key)) continue;
    seen.add(key);
    rows.push(row);
  }
  return {
    table: { headers: table.headers, rows },
    removed: table.rows.length - rows.length,
  };
}

/**
 * Drops the column at `index` from the headers and every row.
 * Throws when the index is out of range or it is the only column.
 */
export function dropColumn(table: CsvTable, index: number): CsvTable {
  if (!Number.isInteger(index) || index < 0 || index >= table.headers.length) {
    throw new Error(`column index out of range: ${index}`);
  }
  if (table.headers.length <= 1) {
    throw new Error("cannot drop the only column");
  }
  return {
    headers: table.headers.filter((_, i) => i !== index),
    rows: table.rows.map((row) => row.filter((_, i) => i !== index)),
  };
}

/**
 * Renames the header at `index`. The name is trimmed; an empty
 * result is rejected so a column never ends up nameless.
 */
export function renameHeader(table: CsvTable, index: number, name: string): CsvTable {
  if (!Number.isInteger(index) || index < 0 || index >= table.headers.length) {
    throw new Error(`column index out of range: ${index}`);
  }
  const trimmed = name.trim();
  if (!trimmed) throw new Error("header name must not be empty");
  const headers = table.headers.slice();
  headers[index] = trimmed;
  return { headers, rows: table.rows };
}

/** Sets one data cell (row and column are 0-based data indices). */
export function setCell(table: CsvTable, row: number, col: number, value: string): CsvTable {
  if (!Number.isInteger(row) || row < 0 || row >= table.rows.length) {
    throw new Error(`row index out of range: ${row}`);
  }
  if (!Number.isInteger(col) || col < 0 || col >= table.headers.length) {
    throw new Error(`column index out of range: ${col}`);
  }
  const rows = table.rows.map((r, i) => {
    if (i !== row) return r;
    const next = r.slice();
    next[col] = value;
    return next;
  });
  return { headers: table.headers, rows };
}

function csvCell(text: string): string {
  const guarded = guardCsvFormula(text);
  return /[",\r\n]/.test(guarded) ? `"${guarded.replace(/"/g, '""')}"` : guarded;
}

/** Serializes the table to CSV (headers first, CRLF line endings). */
export function tableToCsv(table: CsvTable): string {
  const lines = [table.headers, ...table.rows].map((row) =>
    row.map(csvCell).join(","),
  );
  return lines.join("\r\n");
}

/**
 * Serializes the table to a JSON array of objects keyed by header.
 * With duplicate header names the later column wins (the same
 * semantics as core-dev's csvToJson).
 */
export function tableToJson(table: CsvTable): string {
  const objects = table.rows.map((row) => {
    const obj: Record<string, string> = {};
    table.headers.forEach((header, i) => {
      obj[header] = row[i] ?? "";
    });
    return obj;
  });
  return JSON.stringify(objects, null, 2);
}
