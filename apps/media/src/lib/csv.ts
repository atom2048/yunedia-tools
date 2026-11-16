/**
 * Minimal CSV serialization for the media tools (table-to-CSV export
 * and the bulk-rename mapping file).
 *
 * The formula guard mirrors `guardCsvFormula` in `@yunedia/core-dev`
 * (packages/core-dev/src/index.ts): spreadsheet applications evaluate
 * a cell whose text starts with =, +, - or @ — optionally after
 * leading spaces/tabs — as a formula, so such cells are prefixed with
 * a single quote and import as literal text. apps/media does not
 * depend on core-dev, so the three-line guard is mirrored here; keep
 * the two implementations in sync.
 */

export function guardCsvFormula(text: string): string {
  if (/^[=+\-@\t\r]/.test(text) || /^[ \t]+[=+\-@]/.test(text)) return `'${text}`;
  return text;
}

/** Escapes one cell: formula guard first, then RFC 4180 quoting. */
export function csvCell(text: string): string {
  const guarded = guardCsvFormula(text);
  return /[",\r\n]/.test(guarded) ? `"${guarded.replace(/"/g, '""')}"` : guarded;
}

/** Serializes rows of string cells to CSV text (CRLF line endings). */
export function rowsToCsv(rows: string[][]): string {
  return rows.map((row) => row.map(csvCell).join(",")).join("\r\n");
}
