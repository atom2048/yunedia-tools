/**
 * Reconstructs a table grid from tesseract.js TSV output.
 *
 * Tesseract's TSV lists every recognized element; word rows
 * (level 5) carry the word text and its bounding box. This module
 * parses those word rows, groups words into visual rows by vertical
 * overlap, clusters word x-intervals into columns, and assigns each
 * word to a (row, column) cell.
 *
 * This is a layout ESTIMATE, not a faithful table parser: merged
 * cells, right-aligned numeric columns whose left edges wander, and
 * multi-line cells can all be reconstructed wrongly. The UI labels
 * it as such and the result is fully editable before download.
 */

import { rowsToCsv } from "./csv";

export interface TsvWord {
  text: string;
  left: number;
  top: number;
  width: number;
  height: number;
  conf: number;
}

/**
 * Parses the word rows (level 5, non-empty text) out of a tesseract
 * TSV string. Structural rows (page/block/paragraph/line) and empty
 * words are skipped; malformed lines are ignored.
 */
export function parseTsvWords(tsv: string): TsvWord[] {
  const words: TsvWord[] = [];
  const lines = tsv.split(/\r?\n/);
  for (let i = 1; i < lines.length; i++) {
    const line = lines[i];
    if (!line) continue;
    const cols = line.split("\t");
    if (cols.length < 12) continue;
    if (cols[0] !== "5") continue;
    const text = cols.slice(11).join("\t").trim();
    if (!text) continue;
    const [left, top, width, height, conf] = [
      Number(cols[6]),
      Number(cols[7]),
      Number(cols[8]),
      Number(cols[9]),
      Number(cols[10]),
    ];
    if (![left, top, width, height].every(Number.isFinite)) continue;
    words.push({ text, left, top, width, height, conf: Number.isFinite(conf) ? conf : -1 });
  }
  return words;
}

interface RowBand {
  top: number;
  bottom: number;
  words: TsvWord[];
}

function verticalOverlap(aTop: number, aBottom: number, bTop: number, bBottom: number): number {
  return Math.min(aBottom, bBottom) - Math.max(aTop, bTop);
}

/**
 * Groups words into visual rows. A word joins the row whose band it
 * overlaps most, provided the overlap is at least half of the
 * smaller height (the word's or the band's); otherwise it starts a
 * new row. Rows come back sorted top-to-bottom, words left-to-right.
 */
export function groupRows(words: TsvWord[]): TsvWord[][] {
  const sorted = words.slice().sort((a, b) => a.top - b.top || a.left - b.left);
  const bands: RowBand[] = [];
  for (const word of sorted) {
    const wTop = word.top;
    const wBottom = word.top + word.height;
    let best: RowBand | null = null;
    let bestOverlap = 0;
    for (const band of bands) {
      const overlap = verticalOverlap(wTop, wBottom, band.top, band.bottom);
      const needed = 0.5 * Math.min(word.height, band.bottom - band.top);
      if (overlap >= needed && overlap > bestOverlap) {
        best = band;
        bestOverlap = overlap;
      }
    }
    if (best) {
      best.words.push(word);
      best.top = Math.min(best.top, wTop);
      best.bottom = Math.max(best.bottom, wBottom);
    } else {
      bands.push({ top: wTop, bottom: wBottom, words: [word] });
    }
  }
  return bands
    .sort((a, b) => a.top - b.top)
    .map((band) => band.words.slice().sort((a, b) => a.left - b.left));
}

function median(values: number[]): number {
  if (values.length === 0) return 0;
  const sorted = values.slice().sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 1
    ? sorted[mid]!
    : (sorted[mid - 1]! + sorted[mid]!) / 2;
}

/**
 * Clusters words into columns by horizontal coverage: sort the word
 * intervals by left edge and merge intervals that overlap or are
 * separated by at most half a median word height (roughly the gap
 * between two words of one cell). Each merged run is one column —
 * columns are the x-ranges no word bridges, so a two-word cell stays
 * one column while a real gutter (much wider than a word gap) splits
 * columns. A word spanning two columns bridges and merges them;
 * that is the known failure mode of this estimate. Returns the
 * column index of each input word, in input order.
 */
export function assignColumns(words: TsvWord[]): number[] {
  const gapTol = Math.max(2, 0.5 * median(words.map((w) => w.height)));
  const byLeft = words
    .map((word, index) => ({ word, index }))
    .sort((a, b) => a.word.left - b.word.left);
  const result = new Array<number>(words.length).fill(0);
  let column = -1;
  let segmentRight = Number.NEGATIVE_INFINITY;
  for (const { word, index } of byLeft) {
    if (word.left > segmentRight + gapTol) {
      column += 1;
      segmentRight = word.left + word.width;
    } else {
      segmentRight = Math.max(segmentRight, word.left + word.width);
    }
    result[index] = column;
  }
  return result;
}

/**
 * Builds the cell grid: rows from {@link groupRows}, columns from
 * {@link assignColumns}. Words sharing a cell join with a space in
 * left-to-right order; cells with no word are empty strings. Every
 * row is padded to the full column count.
 */
export function wordsToGrid(words: TsvWord[]): string[][] {
  if (words.length === 0) return [];
  const columns = assignColumns(words);
  const columnOf = new Map<TsvWord, number>();
  words.forEach((word, i) => columnOf.set(word, columns[i]!));
  const colCount = Math.max(...columns) + 1;
  return groupRows(words).map((rowWords) => {
    const cells = new Array<string>(colCount).fill("");
    const byColumn = new Map<number, TsvWord[]>();
    for (const word of rowWords) {
      const col = columnOf.get(word)!;
      const list = byColumn.get(col) ?? [];
      list.push(word);
      byColumn.set(col, list);
    }
    for (const [col, list] of byColumn) {
      cells[col] = list
        .slice()
        .sort((a, b) => a.left - b.left)
        .map((w) => w.text)
        .join(" ");
    }
    return cells;
  });
}

/** Convenience: TSV text straight to a grid. */
export function tsvToGrid(tsv: string): string[][] {
  return wordsToGrid(parseTsvWords(tsv));
}

/** Serializes a grid to CSV (formula-guarded; see ./csv). */
export function gridToCsv(grid: string[][]): string {
  return rowsToCsv(grid);
}
