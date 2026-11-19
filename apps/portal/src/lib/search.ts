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
 *
 * Phase P1 (measured in docs/search-quality.md): per-locale
 * stopwords are stripped from multi-token queries so natural task
 * phrases are judged on content words; a deterministic intent table
 * (search-synonyms.ts) rescues task phrases whose wording the
 * registry does not use; matching is script-folded (Latin accents,
 * Arabic diacritics and letter variants) so "cronometro" finds
 * "Cronómetro" and "مؤقت" finds "مؤقّت"; spaceless-script tokens
 * (CJK, Hangul, Arabic) also match when they CONTAIN a name or
 * keyword term, because those queries arrive as one unsegmented
 * string; and squashed names match ("qrcode" finds
 * "QR Code Generator").
 */
import { lt, type LocalizedText } from "@yunedia/tool-registry/localized";
import type { Locale } from "@yunedia/i18n";
import { STOPWORDS, SYNONYMS, SYNONYM_SCORE } from "./search-synonyms.js";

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

const ARABIC_RE = /[\u0600-\u06FF]/;
const NON_LATIN_SCRIPT_RE =
  /[\u0900-\u097F\u0400-\u04FF\u3040-\u30FF\u3400-\u4DBF\u4E00-\u9FFF\uAC00-\uD7A3]/;
const FOLD_INTERESTING_RE =
  /[\u0300-\u036F\u00C0-\u024F\u1E00-\u1EFF\u0622\u0623\u0624\u0625\u0626\u0629\u0649\u064B-\u0652\u0670\u0640]/;
const SPACELESS_SCRIPT_RE =
  /[\u0600-\u06FF\u3040-\u30FF\u3400-\u4DBF\u4E00-\u9FFF\uAC00-\uD7A3]/;

/**
 * Fold a string for comparison: strip Latin combining accents
 * (NFD) so unaccented typing matches accented names, and normalize
 * Arabic (tashkeel and tatweel removed, آ/أ/إ → ا, ة → ه, ى → ي,
 * ئ → ي, ؤ → و) so the unvocalized spelling users type matches
 * vocalized names. The hamza carriers ئ/ؤ must be mapped here, not
 * left to the Latin branch: in a mixed Arabic+Latin string the NFD
 * step below would otherwise decompose them (ئ → ي + U+0654) while
 * a pure-Arabic query token stays composed, and the two sides
 * would never match (found by the Phase G6 keyword cases). The
 * combining-mark strip therefore also covers U+0653–U+0655, the
 * marks such a decomposition produces.
 * Scripts where combining marks are load-bearing (Devanagari) or
 * irrelevant (CJK, Hangul) pass through unchanged, as does anything
 * with nothing to fold (the common fast path).
 */
export function foldForMatch(text: string): string {
  if (!FOLD_INTERESTING_RE.test(text)) return text;
  let out = text;
  if (ARABIC_RE.test(out)) {
    out = out
      .replace(/[\u064B-\u0655\u0670\u0640]/g, "")
      .replace(/[\u0622\u0623\u0625]/g, "\u0627")
      .replace(/\u0629/g, "\u0647")
      .replace(/\u0649/g, "\u064A")
      .replace(/\u0626/g, "\u064A")
      .replace(/\u0624/g, "\u0648");
  }
  if (
    /[A-Za-z\u00C0-\u024F\u1E00-\u1EFF]/.test(out) &&
    !NON_LATIN_SCRIPT_RE.test(out)
  ) {
    out = out.normalize("NFD").replace(/[\u0300-\u036F]/g, "");
  }
  return out;
}

/**
 * Drop per-locale function words from a multi-token query. Never
 * empties the token list: if every token is a stopword, the
 * original tokens are kept (the user typed nothing else).
 */
function stripStopwords(tokens: string[], locale: Locale): string[] {
  if (tokens.length <= 1) return tokens;
  const stop = new Set<string>();
  for (const word of STOPWORDS.en) stop.add(foldForMatch(word));
  const extra = STOPWORDS[locale];
  if (extra) for (const word of extra) stop.add(foldForMatch(word));
  const kept = tokens.filter((token) => !stop.has(foldForMatch(token)));
  return kept.length > 0 ? kept : tokens;
}

/** Tool ids whose intent phrases appear in the (folded) raw query. */
function synonymHitsFor(query: string): Map<string, number> {
  const folded = foldForMatch(query.toLowerCase());
  const hits = new Map<string, number>();
  for (const entry of SYNONYMS) {
    const matched = entry.match.some((set) =>
      set.every((part) => folded.includes(foldForMatch(part.toLowerCase()))),
    );
    if (matched) hits.set(entry.tool, SYNONYM_SCORE);
  }
  return hits;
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
  const t = foldForMatch(token);
  const fields = foldedTool(tool);
  let best = -1;
  for (const n of fields.names) {
    if (n === t) return SCORE.nameExact;
    if (n.startsWith(t)) best = Math.max(best, SCORE.namePrefix);
    else if (n.includes(t)) best = Math.max(best, SCORE.namePart);
  }
  const id = tool.id.toLowerCase();
  if (id === t) best = Math.max(best, SCORE.idExact);
  else if (id.includes(t)) best = Math.max(best, SCORE.idPart);
  // Squashed-name match: "qrcode" should find "QR Code Generator".
  // An exact squashed equality (90) sits below a true name match
  // (100) and above a name prefix (60); a squashed containment is a
  // name-part match.
  if (best < SCORE.namePart && t.length >= 4) {
    for (const squashed of fields.squashedNames) {
      if (squashed === t) {
        best = Math.max(best, 90);
        break;
      }
      if (squashed.includes(t)) {
        best = Math.max(best, SCORE.namePart);
        break;
      }
    }
  }
  // Contained-term match: spaceless-script queries arrive as one
  // unsegmented token ("PDFを結合したい"), so the direction of the
  // substring test flips — a name or keyword term contained IN the
  // token counts. Restricted to CJK / Hangul / Arabic tokens of 3+
  // characters, where containment is the natural reading; Latin
  // tokens keep the strict direction so filler words cannot match
  // by accident.
  if (
    best < SCORE.namePart &&
    SPACELESS_SCRIPT_RE.test(t) &&
    Array.from(t).length >= 3
  ) {
    // Whole-name containment first: the token IS this tool's name
    // plus extra characters (a repeated character, a particle, a
    // verb ending). Worth 55 — more than a name-term containment
    // (50), which sibling tools sharing the term ("VRAM 计算器"
    // vs "计算器") also earn.
    let wholeNameHit = false;
    for (const n of fields.names) {
      if (n.length >= 2 && t.includes(n)) {
        wholeNameHit = true;
        break;
      }
    }
    if (wholeNameHit) {
      best = Math.max(best, 55);
    } else {
      for (const term of fields.nameTokens) {
        if (term.length >= 2 && t.includes(term)) {
          best = Math.max(best, SCORE.namePart);
          break;
        }
      }
    }
  }
  if (best < SCORE.keywords) {
    for (const kw of fields.keywords) {
      if (kw.includes(t)) {
        best = Math.max(best, SCORE.keywords);
        break;
      }
    }
    if (
      best < SCORE.keywords &&
      SPACELESS_SCRIPT_RE.test(t) &&
      Array.from(t).length >= 3
    ) {
      for (const term of fields.keywordTokens) {
        if (term.length >= 2 && t.includes(term)) {
          best = Math.max(best, SCORE.keywords);
          break;
        }
      }
    }
  }
  if (best < SCORE.description) {
    for (const desc of fields.descriptions) {
      if (desc.includes(t)) {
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
    const phrase = tokens.map((token) => foldForMatch(token)).join(" ");
    if (foldForMatch(lt(tool.name, locale).toLowerCase()).includes(phrase)) {
      total += SCORE.phraseBonus;
    }
  }
  return total;
}

/* ------------------------------------------------------------------ */
/* Folded field cache                                                  */
/* ------------------------------------------------------------------ */

/**
 * Per-tool folded field values, computed once and cached by object
 * identity. Folding every localized name, keyword string and
 * description on every token of every query was the main cost of
 * the Phase P1 matching (see docs/search-quality.md); the search
 * index entries are stable objects for the life of a page, so a
 * WeakMap keyed on them pays the fold once per tool and never
 * retains entries past the page.
 */
interface FoldedTool {
  names: string[];
  keywords: string[];
  descriptions: string[];
  squashedNames: string[];
  wholeNames: string[];
  nameTokens: string[];
  keywordTokens: string[];
  descriptionTokens: string[];
}

const foldedCache = new WeakMap<SearchableTool, FoldedTool>();

function splitTerms(value: string): string[] {
  return value
    .split(FIELD_TOKEN_SPLIT)
    .map((term) => term.trim())
    .filter((term) => term.length > 0);
}

function foldedTool(tool: SearchableTool): FoldedTool {
  const cached = foldedCache.get(tool);
  if (cached) return cached;
  const names = localizedValues(tool.name).map((value) =>
    foldForMatch(value.toLowerCase()),
  );
  const keywords = localizedValues(tool.keywords).map((value) =>
    foldForMatch(value.toLowerCase()),
  );
  const descriptions = localizedValues(tool.description).map((value) =>
    foldForMatch(value.toLowerCase()),
  );
  const folded: FoldedTool = {
    names,
    keywords,
    descriptions,
    squashedNames: names.map((name) => name.replace(/[\s-]+/g, "")),
    wholeNames: localizedValues(tool.name).map((value) =>
      foldForMatch(value.toLowerCase().trim()),
    ),
    nameTokens: names.flatMap(splitTerms),
    keywordTokens: keywords.flatMap(splitTerms),
    descriptionTokens: descriptions.flatMap(splitTerms),
  };
  foldedCache.set(tool, folded);
  return folded;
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
  return foldForMatch(text.toLowerCase())
    .split(FIELD_TOKEN_SPLIT)
    .map((token) => token.trim())
    .filter((token) => token.length > 0);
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
function fuzzyTokenScore(tool: SearchableTool, rawToken: string): number {
  const token = foldForMatch(rawToken);
  const maxDistance = fuzzyThreshold(charLength(token));
  if (maxDistance === 0) return -1;
  const tokenLength = charLength(token);
  const fields = foldedTool(tool);
  let best = -1;
  // Whole localized names first (with the small bonus above), so a
  // tool actually called "Calculator" beats the many tools that
  // merely contain the word, e.g. "Age Calculator".
  for (const whole of fields.wholeNames) {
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
    fuzzyFieldScore(fields.nameTokens, token, maxDistance, FUZZY_SCORE.name),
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
        fields.keywordTokens,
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
        fields.descriptionTokens,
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
  const rawTokens = tokenize(query);
  if (rawTokens.length === 0) return tools;
  const tokens = stripStopwords(rawTokens, locale);
  // Intent phrases rescue their tool even when a filler word defeats
  // the strict token AND; a rescued score never lowers an exact one.
  const hits = synonymHitsFor(query);
  const scored: { tool: T; score: number; index: number }[] = [];
  tools.forEach((tool, index) => {
    let score = scoreTool(tool, tokens, locale);
    const hit = hits.get(tool.id);
    if (hit !== undefined) score = Math.max(score, hit);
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
  const tokens = tokenize(query).map((token) => foldForMatch(token));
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
      squashedNames.push(foldForMatch(name.toLowerCase()).replace(/\s+/g, ""));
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
