/**
 * Shared tool search for the portal (home search + command palette).
 *
 * The query is split into tokens; a tool must match EVERY token (AND).
 * Each token scores by its best-matching field, in this order:
 * exact name > name prefix > name substring > id > keywords > description.
 * Names, descriptions and keywords are checked in every locale, so a
 * query in any released language can find the tool.
 *
 * Typo tolerance: when fewer than FUZZY_FALLBACK_LIMIT tools match
 * exactly, the remaining tools are retried with fuzzy token matching
 * (see fuzzyTokenScore) and appended after the exact hits, so a real
 * match never ranks below a guessed one.
 */
import { lt, type LocalizedText } from "@yunedia/tool-registry";
import type { Locale } from "@yunedia/i18n";

export interface SearchableTool {
  id: string;
  name: LocalizedText;
  description: LocalizedText;
  keywords?: LocalizedText;
  category: string;
}

/** Split a query into lowercase tokens (ASCII and full-width spaces). */
export function tokenize(query: string): string[] {
  return query
    .toLowerCase()
    .split(/[\s　]+/)
    .map((token) => token.trim())
    .filter((token) => token.length > 0);
}

function localizedValues(text: LocalizedText | undefined): string[] {
  if (!text) return [];
  return Object.values(text).filter(
    (value): value is string => typeof value === "string" && value.length > 0,
  );
}

const SCORE = {
  nameExact: 100,
  namePrefix: 60,
  namePart: 50,
  idExact: 48,
  idPart: 40,
  keywords: 30,
  description: 10,
  phraseBonus: 25,
} as const;

/** Best field score for one token, or -1 when the token does not match. */
function tokenScore(tool: SearchableTool, token: string): number {
  let best = -1;
  for (const name of localizedValues(tool.name)) {
    const n = name.toLowerCase();
    if (n === token) return SCORE.nameExact;
    if (n.startsWith(token)) best = Math.max(best, SCORE.namePrefix);
    else if (n.includes(token)) best = Math.max(best, SCORE.namePart);
  }
  const id = tool.id.toLowerCase();
  if (id === token) best = Math.max(best, SCORE.idExact);
  else if (id.includes(token)) best = Math.max(best, SCORE.idPart);
  if (best < SCORE.keywords) {
    for (const kw of localizedValues(tool.keywords)) {
      if (kw.toLowerCase().includes(token)) {
        best = Math.max(best, SCORE.keywords);
        break;
      }
    }
  }
  if (best < SCORE.description) {
    for (const desc of localizedValues(tool.description)) {
      if (desc.toLowerCase().includes(token)) {
        best = Math.max(best, SCORE.description);
        break;
      }
    }
  }
  return best;
}

/**
 * Score a tool against a tokenized query. Returns -1 when any token
 * fails to match (AND semantics); higher is more relevant.
 */
export function scoreTool(
  tool: SearchableTool,
  tokens: string[],
  locale: Locale,
): number {
  if (tokens.length === 0) return 0;
  let total = 0;
  for (const token of tokens) {
    const score = tokenScore(tool, token);
    if (score < 0) return -1;
    total += score;
  }
  // Bonus when the whole phrase appears in the current locale's name.
  if (tokens.length > 1) {
    const phrase = tokens.join(" ");
    if (lt(tool.name, locale).toLowerCase().includes(phrase)) {
      total += SCORE.phraseBonus;
    }
  }
  return total;
}

/* ------------------------------------------------------------------ */
/* Typo tolerance                                                      */
/* ------------------------------------------------------------------ */

/**
 * How far a query token may drift from a field token and still count
 * as a fuzzy match, by query-token length. Short tokens get no slack:
 * at 1-3 characters a single edit changes the meaning entirely.
 */
export function fuzzyThreshold(tokenLength: number): number {
  if (tokenLength >= 7) return 2;
  if (tokenLength >= 4) return 1;
  return 0;
}

/**
 * Damerau-Levenshtein distance (optimal string alignment variant:
 * insertion, deletion, substitution and adjacent transposition each
 * cost 1), bounded by `maxDistance`. Returns maxDistance + 1 as soon
 * as the true distance is known to exceed the bound, so callers can
 * use it as a cheap reject filter.
 */
export function damerauLevenshtein(
  a: string,
  b: string,
  maxDistance: number = Number.POSITIVE_INFINITY,
): number {
  const left = Array.from(a);
  const right = Array.from(b);
  const m = left.length;
  const n = right.length;
  if (m === 0) return n;
  if (n === 0) return m;
  if (Math.abs(m - n) > maxDistance) return maxDistance + 1;
  let prev2: number[] | null = null;
  let prev: number[] = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= m; i++) {
    const cur: number[] = [i];
    let rowMin = i;
    for (let j = 1; j <= n; j++) {
      const cost = left[i - 1] === right[j - 1] ? 0 : 1;
      let value = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + cost);
      if (
        prev2 !== null &&
        j > 1 &&
        left[i - 1] === right[j - 2] &&
        left[i - 2] === right[j - 1]
      ) {
        value = Math.min(value, prev2[j - 2] + 1);
      }
      cur[j] = value;
      if (value < rowMin) rowMin = value;
    }
    // Every edit path crosses this row (a transposition lands two
    // rows down, but the diagonal step into the row in between costs
    // no more than the transposition itself), so the row minimum
    // bounds the final distance from below.
    if (rowMin > maxDistance) return maxDistance + 1;
    prev2 = prev;
    prev = cur;
  }
  return prev[n];
}

const FIELD_TOKEN_SPLIT = /[\s\-_/,.、，・:：;；()（）[\]【】"'“”‘’|]+/;

/** Split a field value into lowercase word tokens for fuzzy matching. */
function fieldTokens(text: string): string[] {
  return text
    .toLowerCase()
    .split(FIELD_TOKEN_SPLIT)
    .map((token) => token.trim())
    .filter((token) => token.length > 0);
}

function allFieldTokens(values: string[]): string[] {
  const tokens: string[] = [];
  for (const value of values) tokens.push(...fieldTokens(value));
  return tokens;
}

function charLength(text: string): number {
  return Array.from(text).length;
}

const FUZZY_SCORE = {
  name: 45,
  id: 35,
  keywords: 20,
  description: 5,
} as const;
const FUZZY_EDIT_PENALTY = 3;
/**
 * Extra points when the token is close to a tool's whole name rather
 * than to one word of it — the fuzzy echo of the exact pass ranking a
 * whole-name match (100) above a name substring (50). Kept small so
 * a one-edit whole-name match (44) still ranks below every exact
 * name tier, and below a one-edit name-token match only when the
 * whole name needed two edits.
 */
const FUZZY_WHOLE_NAME_BONUS = 2;

/** Best fuzzy score of one query token against a list of field tokens. */
function fuzzyFieldScore(
  candidates: string[],
  token: string,
  maxDistance: number,
  base: number,
): number {
  let best = -1;
  const tokenLength = charLength(token);
  for (const candidate of candidates) {
    if (Math.abs(charLength(candidate) - tokenLength) > maxDistance) continue;
    const distance = damerauLevenshtein(token, candidate, maxDistance);
    if (distance <= maxDistance) {
      best = Math.max(best, base - distance * FUZZY_EDIT_PENALTY);
    }
  }
  return best;
}

/**
 * Fuzzy counterpart of tokenScore: same field priority, lower base
 * scores, minus a per-edit penalty. Only whole field tokens are
 * compared (the exact pass already covers substring matches).
 * Returns -1 when no field token is within the distance threshold.
 */
function fuzzyTokenScore(tool: SearchableTool, token: string): number {
  const maxDistance = fuzzyThreshold(charLength(token));
  if (maxDistance === 0) return -1;
  const tokenLength = charLength(token);
  let best = -1;
  // Whole localized names first (with the small bonus above), so a
  // tool actually called "Calculator" beats the many tools that
  // merely contain the word, e.g. "Age Calculator".
  for (const name of localizedValues(tool.name)) {
    const whole = name.toLowerCase().trim();
    if (Math.abs(charLength(whole) - tokenLength) > maxDistance) continue;
    const distance = damerauLevenshtein(token, whole, maxDistance);
    if (distance <= maxDistance) {
      best = Math.max(
        best,
        FUZZY_SCORE.name + FUZZY_WHOLE_NAME_BONUS - distance * FUZZY_EDIT_PENALTY,
      );
    }
  }
  best = Math.max(
    best,
    fuzzyFieldScore(
      allFieldTokens(localizedValues(tool.name)),
      token,
      maxDistance,
      FUZZY_SCORE.name,
    ),
  );
  // The id is a hyphenated slug; compare the whole slug and its parts.
  best = Math.max(
    best,
    fuzzyFieldScore(
      [tool.id.toLowerCase(), ...fieldTokens(tool.id)],
      token,
      maxDistance,
      FUZZY_SCORE.id,
    ),
  );
  if (best < FUZZY_SCORE.keywords) {
    best = Math.max(
      best,
      fuzzyFieldScore(
        allFieldTokens(localizedValues(tool.keywords)),
        token,
        maxDistance,
        FUZZY_SCORE.keywords,
      ),
    );
  }
  if (best < FUZZY_SCORE.description) {
    best = Math.max(
      best,
      fuzzyFieldScore(
        allFieldTokens(localizedValues(tool.description)),
        token,
        maxDistance,
        FUZZY_SCORE.description,
      ),
    );
  }
  return best;
}

/** Exact hits required before the fuzzy fallback is skipped. */
export const FUZZY_FALLBACK_LIMIT = 3;

/** Filter and rank tools for a query, keeping registry order on ties. */
export function searchTools<T extends SearchableTool>(
  tools: T[],
  query: string,
  locale: Locale,
): T[] {
  const tokens = tokenize(query);
  if (tokens.length === 0) return tools;
  const scored: { tool: T; score: number; index: number }[] = [];
  tools.forEach((tool, index) => {
    const score = scoreTool(tool, tokens, locale);
    if (score >= 0) scored.push({ tool, score, index });
  });
  scored.sort((a, b) => b.score - a.score || a.index - b.index);
  if (scored.length >= FUZZY_FALLBACK_LIMIT) {
    return scored.map((entry) => entry.tool);
  }
  // Typo tolerance: retry the tools that failed the exact pass,
  // letting each token fall back to a fuzzy field-token match when it
  // has no exact one (AND semantics are kept across tokens). Fuzzy
  // hits are appended after every exact hit.
  const exactIds = new Set(scored.map((entry) => entry.tool.id));
  const fuzzy: { tool: T; score: number; index: number }[] = [];
  tools.forEach((tool, index) => {
    if (exactIds.has(tool.id)) return;
    let total = 0;
    for (const token of tokens) {
      const exact = tokenScore(tool, token);
      const score = exact >= 0 ? exact : fuzzyTokenScore(tool, token);
      if (score < 0) return;
      total += score;
    }
    fuzzy.push({ tool, score: total, index });
  });
  fuzzy.sort((a, b) => b.score - a.score || a.index - b.index);
  return [
    ...scored.map((entry) => entry.tool),
    ...fuzzy.map((entry) => entry.tool),
  ];
}

/**
 * "Did you mean" candidates for a query that found nothing: the
 * tools whose names are closest to the query by edit distance. Each
 * query token is compared with every token of every localized name,
 * and the space-stripped query with space-stripped names (so "stop
 * watch" can suggest "Stopwatch"). A tool qualifies when its best
 * distance fits the same thresholds as fuzzy matching; results are
 * ordered by distance, with whole-name matches winning ties, then
 * registry order.
 */
export function suggestTools<T extends SearchableTool>(
  query: string,
  tools: T[],
  limit = 3,
): T[] {
  const tokens = tokenize(query);
  if (tokens.length === 0 || limit <= 0) return [];
  const joined = tokens.join("");
  const joinedThreshold = fuzzyThreshold(charLength(joined));
  const scored: { tool: T; distance: number; whole: boolean; index: number }[] =
    [];
  tools.forEach((tool, index) => {
    const nameTokens = new Set<string>();
    const squashedNames: string[] = [];
    for (const name of localizedValues(tool.name)) {
      for (const part of fieldTokens(name)) nameTokens.add(part);
      squashedNames.push(name.toLowerCase().replace(/\s+/g, ""));
    }
    let tokenBest = Number.POSITIVE_INFINITY;
    for (const token of tokens) {
      const maxDistance = fuzzyThreshold(charLength(token));
      if (maxDistance === 0) continue;
      for (const candidate of nameTokens) {
        if (Math.abs(charLength(candidate) - charLength(token)) > maxDistance) {
          continue;
        }
        const distance = damerauLevenshtein(token, candidate, maxDistance);
        if (distance <= maxDistance && distance < tokenBest) {
          tokenBest = distance;
        }
      }
    }
    let wholeBest = Number.POSITIVE_INFINITY;
    if (joinedThreshold > 0) {
      for (const squashed of squashedNames) {
        if (Math.abs(charLength(squashed) - charLength(joined)) > joinedThreshold) {
          continue;
        }
        const distance = damerauLevenshtein(joined, squashed, joinedThreshold);
        if (distance <= joinedThreshold && distance < wholeBest) {
          wholeBest = distance;
        }
      }
    }
    const best = Math.min(tokenBest, wholeBest);
    if (best !== Number.POSITIVE_INFINITY) {
      // On a distance tie, a tool whose whole name is close beats a
      // tool that merely contains a close word ("Calculator" before
      // "Age Calculator" for the query "calculater").
      scored.push({ tool, distance: best, whole: wholeBest <= tokenBest, index });
    }
  });
  scored.sort(
    (a, b) =>
      a.distance - b.distance ||
      Number(a.whole === false) - Number(b.whole === false) ||
      a.index - b.index,
  );
  return scored.slice(0, limit).map((entry) => entry.tool);
}

/* ------------------------------------------------------------------ */
/* Local-only search-miss log                                          */
/* ------------------------------------------------------------------ */

/**
 * Privacy note: this is NOT analytics and involves no tracking. When
 * a search produces no results, the query string — and only the
 * query string — is kept in this browser's localStorage under
 * "yt-search-misses" (most recent first, duplicates removed, capped
 * at 50 entries). The log is never sent anywhere and never read by
 * any UI; it exists solely so the site operator can inspect failed
 * queries on their own device when improving tool names and
 * keywords. Clearing site data removes it.
 */
export const SEARCH_MISS_KEY = "yt-search-misses";
const SEARCH_MISS_LIMIT = 50;

export function recordSearchMiss(query: string): void {
  const normalized = query.trim().toLowerCase();
  if (normalized.length === 0) return;
  try {
    const storage = globalThis.localStorage;
    if (!storage) return;
    let entries: string[] = [];
    try {
      const parsed: unknown = JSON.parse(
        storage.getItem(SEARCH_MISS_KEY) ?? "[]",
      );
      if (Array.isArray(parsed)) {
        entries = parsed.filter(
          (value): value is string => typeof value === "string",
        );
      }
    } catch {
      entries = [];
    }
    if (entries[0] === normalized) return;
    entries = [
      normalized,
      ...entries.filter((entry) => entry !== normalized),
    ];
    storage.setItem(
      SEARCH_MISS_KEY,
      JSON.stringify(entries.slice(0, SEARCH_MISS_LIMIT)),
    );
  } catch {
    // Storage unavailable (private mode, storage disabled): the log
    // is best-effort and silently skipped.
  }
}

/** Canonical tool URL for a locale (mirrors toolUrl in the registry). */
export function toolUrlFor(
  subdomain: string,
  path: string,
  locale: Locale,
): string {
  const base = `https://${subdomain}.yunedia.com`;
  return locale === "en" ? `${base}${path}` : `${base}/${locale}${path}`;
}
