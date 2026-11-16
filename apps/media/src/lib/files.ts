/** Shared helpers for the media tools: sizes, downloads and page ranges. */

/** Total input size cap shared by the PDF and image tools (50 MB). */
export const MAX_TOTAL_BYTES = 50 * 1024 * 1024;

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function downloadBlob(blob: Blob, name: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

/** File name without its last extension: "report.final.pdf" -> "report.final". */
export function stripExt(name: string): string {
  const dot = name.lastIndexOf(".");
  return dot > 0 ? name.slice(0, dot) : name;
}

/** Localized messages for {@link parsePageRanges} errors. */
export interface PageRangeMessages {
  empty: string;
  invalidTokenInSpec: (spec: string) => string;
  rangeOutOfBounds: (from: number, to: number, pageCount: number) => string;
  pageOutOfBounds: (page: number, pageCount: number) => string;
  invalidToken: (token: string) => string;
}

/** Default (English) messages for {@link parsePageRanges}. */
export const DEFAULT_PAGE_RANGE_MESSAGES: PageRangeMessages = {
  empty: "empty",
  invalidTokenInSpec: (spec: string) => `invalid token in "${spec}"`,
  rangeOutOfBounds: (from: number, to: number, pageCount: number) =>
    `page range ${from}-${to} is out of bounds (1-${pageCount})`,
  pageOutOfBounds: (page: number, pageCount: number) =>
    `page ${page} is out of bounds (1-${pageCount})`,
  invalidToken: (token: string) => `invalid token "${token}"`,
};

/**
 * Parses a page-range spec such as "1-3,5, 8-10" into 0-based page indices,
 * keeping the order written and removing duplicates. Throws an Error with a
 * human-readable message when the spec is invalid or out of bounds.
 */
export function parsePageRanges(
  spec: string,
  pageCount: number,
  messages: PageRangeMessages = DEFAULT_PAGE_RANGE_MESSAGES,
): number[] {
  const trimmed = spec.trim();
  if (!trimmed) throw new Error(messages.empty);
  const pages: number[] = [];
  const seen = new Set<number>();
  for (const part of trimmed.split(",")) {
    const token = part.trim();
    if (!token) throw new Error(messages.invalidTokenInSpec(spec));
    const range = /^(\d+)\s*-\s*(\d+)$/.exec(token);
    if (range) {
      const from = Number(range[1]);
      const to = Number(range[2]);
      if (from < 1 || to > pageCount || from > to) {
        throw new Error(messages.rangeOutOfBounds(from, to, pageCount));
      }
      for (let p = from; p <= to; p++) {
        if (!seen.has(p - 1)) {
          seen.add(p - 1);
          pages.push(p - 1);
        }
      }
    } else if (/^\d+$/.test(token)) {
      const p = Number(token);
      if (p < 1 || p > pageCount) {
        throw new Error(messages.pageOutOfBounds(p, pageCount));
      }
      if (!seen.has(p - 1)) {
        seen.add(p - 1);
        pages.push(p - 1);
      }
    } else {
      throw new Error(messages.invalidToken(token));
    }
  }
  if (pages.length === 0) throw new Error(messages.empty);
  return pages;
}
