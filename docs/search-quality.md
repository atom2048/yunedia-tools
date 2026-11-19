# Search quality (Phase P1)

Portal search quality is guarded by a curated regression suite:
`apps/portal/src/lib/search-quality-cases.ts` defines the cases and
`apps/portal/src/lib/search-quality.test.ts` runs them against the
real registry data through the production implementation
(`apps/portal/src/lib/search.ts`). Re-run with:

```bash
pnpm --filter @yunedia/app-portal exec vitest run src/lib/search-quality.test.ts
```

## The case set

640 cases over all 12 locales (en 45, ja 36, es/fr/de 57 each,
pt-BR 57, zh-Hans 57, ko/id 56, ar 55, hi 54, zh-Hant 53):

- **name** (288): the query is a tool's own localized name (24 tools
  × 12 locales, generated from the registry). Expected: rank 1.
- **phrase** (327): natural task phrases a real user types ("merge
  pdf files", "PDFを結合したい", "dividir la cuenta entre amigos"),
  including synonyms the registry does not use ("countdown",
  "warikan", "aa制"). Expected: rank 1 when the intent is
  unambiguous, top 3 when several tools could plausibly serve it.
  250 of these are generated (Phase G6): for the 25 tools whose
  registry keywords cover all 12 locales, the first keyword term
  of each of the ten locales beyond en/ja, expected in the top 3.
- **typo** (25): misspellings, transpositions, missing accents or
  diacritics ("calculater", "cronometro", "مؤقت" for "مؤقّت"),
  small-kana and repeated-character variants. Expected: rank 1,
  or top 3 where the typo is genuinely ambiguous.

## Measured rates

Baseline = the implementation before Phase P1 (tokenized AND search
with the bounded fuzzy fallback, no stopwords, no intent table, no
script folding), measured 2026-11-17 against the 142-tool registry.
Final = after Phase P1, same machine, same harness.

| Slice | Baseline Top-1 | Baseline Top-3 | Final Top-1 | Final Top-3 |
|---|---|---|---|---|
| All (390) | 85.4% | 85.4% | **100%** | **100%** |

Phase G6 (2026-11-19) extended the set to 640 cases with the
generated keyword cases above and fixed an Arabic folding defect
they exposed: in a mixed Arabic+Latin field, `foldForMatch`'s NFD
step decomposed the hamza carriers ئ/ؤ while a pure-Arabic query
token stayed composed, so the two sides could never match. The
fold now maps ئ → ي and ؤ → و (and strips the U+0653–U+0655 marks
such a decomposition produces). Measured on the 640-case set:
Top-1 98.6%, Top-3 **100%** (name 100%/100%, phrase 97.2%/100%,
typo 100%/100%). The sub-100% Top-1 is entirely the generated
keyword cases whose declared level is top 3 — generic first terms
such as "pdf" legitimately rank a sibling first.
| name (288) | 100% | 100% | 100% | 100% |
| phrase (77) | 29.9% | 29.9% | 100% | 100% |
| typo (25) | 88.0% | 88.0% | 100% | 100% |
| ja (36) | 77.8% | 77.8% | 100% | 100% |
| en (45) | 82.2% | 82.2% | 100% | 100% |
| es (32) | 81.3% | 81.3% | 100% | 100% |
| pt-BR (32) | 81.3% | 81.3% | 100% | 100% |
| fr (32) | 84.4% | 84.4% | 100% | 100% |
| ar (30) | 83.3% | 83.3% | 100% | 100% |
| zh-Hant (28) | 85.7% | 85.7% | 100% | 100% |
| ko (31) | 87.1% | 87.1% | 100% | 100% |
| hi (29) | 89.7% | 89.7% | 100% | 100% |
| de (32) | 90.6% | 90.6% | 100% | 100% |
| zh-Hans (32) | 90.6% | 90.6% | 100% | 100% |
| id (31) | 93.5% | 93.5% | 100% | 100% |

Targets were Top-1 ≥ 90% and Top-3 = 100% on the curated set; the
suite asserts both, plus per-case level satisfaction, on every run.
Baseline Top-1 equals Top-3 because almost every failure was a
zero-result: when the old search found a tool at all, it usually
ranked it first. The defect was recall on natural phrasing, not
ranking.

## What moved the numbers

All deterministic data and rules — no paid APIs, no model calls.

1. **Stopword stripping** (`search-synonyms.ts` STOPWORDS): per-locale
   function words ("the", "with", "を", "de", "mit", …) are dropped
   from multi-token queries inside `searchTools`, so a natural task
   phrase is judged on its content words. The list never empties the
   query, and content verbs (make, generate, convert) are
   deliberately not stopwords. This alone turned most "(none)"
   phrase failures into matches.
2. **Intent/synonym table** (`search-synonyms.ts` SYNONYMS): task
   phrases mapped to the tool that serves them, matched as
   substring sets against the folded raw query (order-free, so
   spaceless CJK phrases work). A hit rescues the tool at score 95 —
   above every partial exact match, below an exact whole-name match
   (100), so typing another tool's exact name still wins (guarded
   by a test: "QR-Code-Scanner" in German finds the scanner, not
   the synonym-rescued generator).
3. **Script folding** (`foldForMatch`): Latin accents are stripped
   (NFD) and Arabic is normalized (tashkeel/tatweel removed,
   آ/أ/إ → ا, ة → ه, ى → ي) on both queries and fields. Fixes
   "cronometro" → "Cronómetro", "chronometre" → "Chronomètre",
   "مؤقت" → "مؤقّت", "الة حاسبة" → "آلة حاسبة". Devanagari combining
   marks are load-bearing and are never stripped.
4. **Contained-term matching**: spaceless-script tokens (CJK,
   Hangul, Arabic, 3+ characters) also match when they CONTAIN a
   name or keyword term — the natural direction for unsegmented
   queries like "文字数を数えたい". Whole-name containment scores 55,
   above the 50 a sibling earns for sharing a name term ("VRAM 计算器"
   vs "计算器"), which keeps the plain calculator first for
   "计算器器".
5. **Squashed-name matching**: "qrcode" now finds "QR Code
   Generator" (squashed equality 90, containment = name-part 50).

No registry keywords were changed: the failures were all in
matching, not in the registry data, so `search-index.json` and
`docs/IMPLEMENTATION_STATUS.md` regenerate byte-identical.

## Performance (scripts/bench/run.mjs, 142 entries, median ms)

The first P1 implementation re-folded every field value on every
token and was ~2-3× slower on the exact paths. The shipped version
caches each tool's folded fields once (WeakMap keyed on the tool
object), which also removed repeated lowercasing/splitting work the
original code did per token — the final numbers are faster than
the pre-P1 baseline on every search path except `suggestTools`
(+0.6 ms on a path that only runs after a zero result).

| Case | Before P1 | After P1 | Delta |
|---|---|---|---|
| exact 'calculator' | 1.622 | 0.797 | −51% |
| exact multi-token 'pdf merge' | 3.188 | 1.035 | −68% |
| typo/fuzzy 'calculater' | 23.192 | 14.180 | −39% |
| zero-result 'zxqvbnm' | 32.839 | 22.051 | −33% |
| japanese '電卓' | 1.792 | 0.565 | −69% |
| suggestTools (zero-result) | 6.621 | 7.263 | +10% |

Lab numbers on the development VM (shared vCPU); see
docs/benchmarks.md for the environment notes. The fuzzy fallback
remains bounded exactly as before (runs only when fewer than 3
tools match, same per-length edit thresholds), so the zero-result
path cannot blow up: it is the fuzzy row above plus suggestTools.

## Guardrails kept

- AND semantics are unchanged for content tokens: "json timer"
  still returns nothing (asserted against the real registry).
- The did-you-mean (`suggestTools`) and local zero-result logging
  (`recordSearchMiss`, unchanged, still never leaves the browser)
  behave as before; the existing search tests were extended, not
  replaced (29 pre-existing tests pass unchanged).
- Synonym entries are kept specific: no bare tool names, no entry
  that fires on an existing test query.
