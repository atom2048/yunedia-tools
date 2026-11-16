/**
 * Pure page-order and metadata logic for the PDF Tools "Organize" tab.
 *
 * A page order is a list of 0-based source page indices in output
 * order: [2, 0, 1] means the output PDF starts with source page 3,
 * then page 1, then page 2. Every function is pure (inputs are never
 * mutated) so the panel can keep the order in React state and the
 * logic can be unit-tested without pdf-lib.
 */

/** The identity order for a document: [0, 1, …, pageCount - 1]. */
export function initialPageOrder(pageCount: number): number[] {
  if (!Number.isInteger(pageCount) || pageCount < 0) {
    throw new Error(`invalid page count: ${pageCount}`);
  }
  return Array.from({ length: pageCount }, (_, i) => i);
}

/**
 * Removes the entry at `position` (a position in the order list, not
 * a page number). Throws when the position is out of range or when
 * the removal would leave the document empty — a PDF needs at least
 * one page.
 */
export function deletePageAt(order: number[], position: number): number[] {
  if (!Number.isInteger(position) || position < 0 || position >= order.length) {
    throw new Error(`position out of range: ${position}`);
  }
  if (order.length <= 1) {
    throw new Error("cannot delete the only remaining page");
  }
  return order.filter((_, i) => i !== position);
}

/**
 * Moves the entry at `position` one step in `dir` (-1 = earlier,
 * +1 = later), swapping it with its neighbour. At the edges the
 * order is returned unchanged (as a copy).
 */
export function movePage(order: number[], position: number, dir: -1 | 1): number[] {
  if (!Number.isInteger(position) || position < 0 || position >= order.length) {
    throw new Error(`position out of range: ${position}`);
  }
  const target = position + dir;
  const next = order.slice();
  if (target < 0 || target >= next.length) return next;
  const [item] = next.splice(position, 1);
  next.splice(target, 0, item!);
  return next;
}

/** Moves the entry at `from` to position `to` (both order positions). */
export function movePageTo(order: number[], from: number, to: number): number[] {
  for (const p of [from, to]) {
    if (!Number.isInteger(p) || p < 0 || p >= order.length) {
      throw new Error(`position out of range: ${p}`);
    }
  }
  const next = order.slice();
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item!);
  return next;
}

/**
 * Validates an order against a source page count. Returns null when
 * valid, otherwise a short machine-readable reason:
 * "empty" | "not-integer" | "out-of-range" | "duplicate".
 */
export function validatePageOrder(order: number[], pageCount: number): string | null {
  if (order.length === 0) return "empty";
  const seen = new Set<number>();
  for (const page of order) {
    if (!Number.isInteger(page)) return "not-integer";
    if (page < 0 || page >= pageCount) return "out-of-range";
    if (seen.has(page)) return "duplicate";
    seen.add(page);
  }
  return null;
}

/** True when the order differs from the identity order. */
export function isReordered(order: number[]): boolean {
  return order.some((page, i) => page !== i);
}

/** Editable document metadata carried by the Organize tab. */
export interface PdfMetadata {
  title: string;
  author: string;
  subject: string;
  keywords: string;
  creator: string;
}

export const EMPTY_METADATA: PdfMetadata = {
  title: "",
  author: "",
  subject: "",
  keywords: "",
  creator: "",
};

/**
 * Splits the keywords field into the list pdf-lib expects: keywords
 * are comma- or semicolon-separated in the UI, entries are trimmed
 * and empty entries dropped.
 */
export function splitKeywords(text: string): string[] {
  return text
    .split(/[,;]/)
    .map((k) => k.trim())
    .filter((k) => k.length > 0);
}
