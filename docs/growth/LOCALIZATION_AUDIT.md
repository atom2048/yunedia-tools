# Search localization audit — Yunedia Tools 6.0, Phase G6 (2026-11-19)

What remained un-localized for search after G2, what this phase
verified, fixed and deliberately left alone. "Search" splits into
two surfaces with different evidence: **external** (Google/Bing
results — measurable only through GSC/Bing, still 未取得) and
**on-site** (the portal search and command palette — fully
measurable locally, and the surface this phase could act on).

## Re-verification of the G2 premises

- **hreflang / canonical / titles / descriptions**: re-censused on
  the fresh production build with `scripts/seo-census.py` (the G2
  census tool) — the G2 result stands: hreflang complete and
  mutually consistent in 12 locales + x-default, no duplicate
  titles or descriptions, no orphaned directory pages beyond the
  known utility set. (Numbers in the phase deploy log.)
- **Names and descriptions**: complete. A registry census (all
  144 tools × 12 locales) finds zero missing name or description
  values — every locale resolves to a real translation, never the
  English fallback. The 8 names identical to English (Timer in
  de/id, Stopwatch in id, Memo in id, Paint in id, Minify in de,
  Roulette in fr/id) are loanwords, not gaps.
- **Portal landing copy**: `scripts/i18n-audit.mjs` (key parity
  across every locale-keyed dictionary, including the portal
  content module) passes with no gaps, as it did before this
  phase. No English leftovers were found in locale landing copy
  by that audit; judging *stylistic* quality of 12 locales'
  marketing copy is not locally verifiable and is not claimed.

## The one real gap: search keywords existed only in en/ja

The registry's `keywords` (synonyms and task words consumed by the
portal search and the generated search index) carried English and
Japanese for all 144 tools — and **nothing** for the other ten
locales (census: 144/144 missing in each of es, fr, de, pt-BR, ko,
zh-Hans, zh-Hant, hi, ar, id).

Impact, stated precisely: the portal search matches names and
descriptions in every locale, so a Spanish user typing the tool's
Spanish name always found it. What was missing is the *task-word*
layer in those languages — the synonyms and phrasings nobody puts
in a name ("cuenta atrás" for the timer, "zeichen zählen" for the
text counter). English and Japanese users had that layer; the
other ten locales did not.

### Fix

`packages/tool-registry/src/keywords-i18n.ts` (new, hand
maintained, mirroring the i18n-extra overlay pattern without
touching the generated file) adds the ten locales for **25 tools**:
the 20 class-A tools (SEO_OPPORTUNITIES.md), the remaining G3
priority tools (data-convert, csv-workbench, workspace), and the
QR family (qr-wifi, qr-scanner). Terms are factual task words in
each language, parallel to the en/ja lists. The search index was
regenerated (`scripts/gen-search-index.mjs`).

Scope honesty: the remaining 119 tools still have en/ja keywords
only. That is a deliberate quality-over-coverage order, not an
oversight: names/descriptions already make every tool findable in
every locale, and keyword lists are only worth adding as reviewed
translations. The extension path is mechanical — add a tool's ten
locales to the same overlay file; the regression suite below
picks it up automatically when the tool is added to
`KEYWORD_CASE_TOOL_IDS`.

### Proof

The portal search-quality suite (`apps/portal/src/lib/
search-quality-cases.ts`) now generates a case from the first
keyword term of each covered tool × locale (250 new cases, level
top-3). Full set: **640 cases, Top-1 98.6%, Top-3 100%**
(name 100%/100%, phrase 97.2%/100%, typo 100%/100%; details in
`docs/search-quality.md`). The sub-100% Top-1 sits entirely in
the generated top-3 cases with generic first terms ("pdf",
"json"), where a sibling tool legitimately ranks first.

## Defect found by the new cases: Arabic folding

One generated case failed: the Arabic qr-scanner keywords
("قارئ رمز qr") found nothing. Root cause in
`foldForMatch` (`apps/portal/src/lib/search.ts`): fields mixing
Arabic with Latin words take an NFD step that decomposes the
hamza carriers ئ (U+0626) and ؤ (U+0624), while a pure-Arabic
query token is never decomposed — the two sides could never
match. This was latent before G6 because no Arabic field mixed
both scripts with a hamza carrier in a way the old 390 cases
exercised; the new keyword data (Arabic task words alongside
"qr"/"pdf", exactly how users write them) exposed it.

Fix, following the fold's existing normalization policy
(ة → ه, ى → ي): ئ → ي and ؤ → و on both sides, the combining-mark
strip widened to U+0653–U+0655 (the marks such decompositions
produce), and ئ/ؤ added to the fold's trigger set so pure-Arabic
tokens fold too. Regression tests cover both the unit behaviour
and the original failing case through the suite.

## Also audited, no change needed

- **Stopwords**: all 12 locales have per-locale lists
  (`search-synonyms.ts`), applied on top of English.
- **Intent synonyms**: the 13-entry table already carries
  multilingual phrase sets (es/fr/de/pt-BR/ko/zh/hi/ar/id
  variants for its tools).
- **Script folding**: Latin accents, Arabic variants, spaceless
  CJK/Hangul/Arabic containment matching and squashed names were
  already in place from Phase P1 and re-verified by the suite.

## What remains external and unmeasured

Everything about how the 12 locales perform in Google/Bing —
which locale pages earn impressions, whether localized titles
match real query phrasing, per-locale CTR — still requires GSC
and Bing Webmaster data, which remain 未取得 (owner account;
BASELINE.md §6). No keyword or title in this phase was tuned to
imagined query data: the additions are factual task vocabulary,
and any future re-basing waits for the same owner-access item as
G2's classification.
