/**
 * Shared loader for the generated /search-index.json (see
 * scripts/gen-search-index.mjs). The home search, the personal
 * sections and the command palette all read this one file instead of
 * embedding the full tool data as island props in the page HTML.
 */
import { useEffect, useState } from "react";
import type { LocalizedText } from "@yunedia/tool-registry";

/** One entry of the generated /search-index.json. */
export interface SearchIndexEntry {
  id: string;
  category: string;
  categoryName: LocalizedText;
  subdomain: string;
  path: string;
  name: LocalizedText;
  description: LocalizedText;
  keywords?: LocalizedText;
  available: boolean;
  status: string;
}

/** Module-level cache: the index is fetched once per page, on demand. */
let cachedIndex: SearchIndexEntry[] | null = null;
let indexPromise: Promise<SearchIndexEntry[]> | null = null;

export function loadSearchIndex(): Promise<SearchIndexEntry[]> {
  if (cachedIndex) return Promise.resolve(cachedIndex);
  if (!indexPromise) {
    indexPromise = fetch("/search-index.json")
      .then((res) => {
        if (!res.ok) throw new Error(`search index: ${res.status}`);
        return res.json() as Promise<SearchIndexEntry[]>;
      })
      .then((data) => {
        cachedIndex = data;
        return data;
      })
      .catch((error) => {
        indexPromise = null;
        throw error;
      });
  }
  return indexPromise;
}

export function getCachedSearchIndex(): SearchIndexEntry[] | null {
  return cachedIndex;
}

/**
 * React hook form of loadSearchIndex: starts the fetch on mount and
 * returns null while the index is loading, or an empty array when
 * loading failed (the same states the command palette already used).
 */
export function useSearchIndex(): SearchIndexEntry[] | null {
  const [index, setIndex] = useState<SearchIndexEntry[] | null>(cachedIndex);
  useEffect(() => {
    if (cachedIndex) {
      setIndex(cachedIndex);
      return;
    }
    let cancelled = false;
    loadSearchIndex()
      .then((data) => {
        if (!cancelled) setIndex(data);
      })
      .catch(() => {
        if (!cancelled) setIndex([]);
      });
    return () => {
      cancelled = true;
    };
  }, []);
  return index;
}
