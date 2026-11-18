# UI-6 Preparation — 12-Language Copy Audit

Audit date: 2026-11-18. Scope: **audit only** — no code, locale files, or
deploys were changed. Raw results: `~/workspace/.tmp/ui6-i18n-audit/`
(extractor + JSONL dump of 55,211 string instances, leak findings,
state-copy results, layout raw geometry, terminology tables).

## Method and what was exhaustive vs sampled

Exhaustive (every string / every key):

- **Key completeness** — repo `scripts/i18n-audit.mjs`: 636 locale
  dictionaries in 2,325 source files, plus `packages/i18n` (73 keys)
  and the registry/visual JSON overlays. Result: **0 problems**.
- **Value identity** — custom extractor
  (`.tmp/ui6-i18n-audit/extract-strings.mjs`) pulled every string value
  from every inline locale dict, every per-locale const table
  (packages/i18n style), and the registry/visual overlays:
  55,211 instances from 285 files. Each non-English value was compared
  character-for-character with its English counterpart
  (≈4,100–4,200 compared strings per locale).
- **Dist sentence leakage** — repo `scripts/i18n-dist-scan.mjs` at
  `--per-locale 500`: 1,108 built pages checked (every app, every
  locale), comparing long English prose sentences against the same
  page in each locale. Result: **0 leak pages** (see §1.3 for the only
  two flags, both by design).

Sampled:

- **State copy** — 19 components, ≥2 per template class A–I, plus the
  shared `packages/i18n` dict, the video processor string table, the
  portal content module, and the visual overlay leaves. Every value
  (≈11,000) was verified to literally ship in the owning app's dist
  (JS/HTML), not just exist in source.
- **Layout** — 15 pages × 4 locales (en control, de, pt-BR, ar) ×
  2 widths (390px, 320px) = 120 loads in local headless Chromium;
  4,236 button/tab/label/heading element pairs compared against en.
- **RTL** — all 15 pages in ar at both widths (30 loads) with
  direction/alignment/glyph instrumentation.
- **Terminology** — 10 core terms, exhaustive over the extracted
  corpus (shared dict + all component tables).

Exclusion rules for the identity check (identical-to-English is NOT a
leak when): the value has no letters (numbers/symbols/units only); it
is a URL, path, email, or file name; it consists solely of brand tokens
("Yunedia Tools"); it is an all-caps acronym/unit cluster ≤10 chars
(PDF, JSON, °C, KB…); it is placeholder-only or a single character.
Surviving identical values were classified STRONG (≥2 words or
≥12 chars with Latin prose), MODERATE (single Latin word in a
non-Latin locale), WEAK (single word in a Latin-script locale —
plausible cognate), and then **adjudicated by hand**: math notation
(`P(X = k)`, `f(x) =`), international unit names (Celsius, Kilobyte),
technical proper nouns (WebAssembly, JSON Schema, JWT), internal
identifiers (`toolId` values), sample/example data, and words that are
spelled identically in the target language (fr "15 minutes",
"Union A ∪ B", "Classification"; es "factorial") are not leaks.

By-design English-only classes (shared static 404, KaTeX errors, CSV
headers, sample data) were excluded throughout, per the brief.

## 1. Coverage

### 1.1 Per-locale results

| Locale | Strings compared | Identical to en (raw S/M/W) | Genuine leaks after adjudication |
|---|---|---|---|
| ja | 4,208 | 24 / 15 / 4 | **0** |
| es | 4,123 | 42 / 0 / 53 | **0** |
| fr | 4,133 | 44 / 0 / 101 | **0** |
| de | 4,140 | 37 / 0 / 111 | **1** |
| pt-BR | 4,130 | 42 / 0 / 63 | **0** |
| ko | 4,106 | 22 / 14 / 4 | **0** |
| zh-Hans | 4,111 | 28 / 14 / 4 | **0** |
| zh-Hant | 4,112 | 28 / 14 / 4 | **0** |
| hi | 4,120 | 28 / 14 / 4 | **0** |
| ar | 4,120 | 25 / 14 / 4 | **0** |
| id | 4,126 | 47 / 0 / 91 | **3** |

S/M/W = STRONG / MODERATE / WEAK candidates before adjudication.
Even before adjudication, ≥97.9% of compared strings differ from
English in every locale; after adjudication the genuine leak rate is
0.00–0.07%. The Phase A–E "12-language completion" claim **holds** in
the current build.

### 1.2 The genuine leaks (complete list)

| # | Locale | File | Key | English string shipped |
|---|---|---|---|---|
| 1 | id | `apps/media/src/components/Closet.tsx` | `editTitle` | "Edit item" |
| 2 | id | `apps/ai/src/components/ModelCompare.tsx` | `input` | "Input $/MTok" |
| 3 | id | `apps/ai/src/components/ModelCompare.tsx` | `output` | "Output $/MTok" |
| 4 | de | `apps/dev/src/components/SeoTools.tsx` | `keywordLabel` | "Keyword (optional)" |

In each case every other locale translates the string; only the
listed locale kept the English. Indonesian is the only locale with
more than one genuine leak.

### 1.3 Where the raw candidates actually were (per app)

Raw STRONG candidates concentrate in a few files and are almost all
adjudicated non-leaks:

| File | Raw STRONG | Adjudication |
|---|---|---|
| `apps/portal/src/i18n/content.ts` | 66 | `toolId` identifiers (`asset-tracker`, …) — not UI copy |
| `apps/study/src/components/ProbabilityCalculator.tsx` | 57 | math notation (`P(X ≤ k)`, `Φ(z) = P(Z ≤ z)`) |
| `apps/calc/src/components/UnitConverter.tsx` | 49 | international unit names (Celsius, Kibibyte) |
| `apps/study/src/components/FunctionGraph.tsx` | 36 | notation (`f(x) =`, `x min`) |
| `apps/dev/src/components/SeoTools.tsx` | 34 | SEO technical terms (see §1.4) + genuine leak #4 |
| `apps/ai/src/components/SemanticSearch.tsx` | 20 | sample documents (by-design class); query placeholder §1.4 |
| `apps/dev/src/components/JsonSchemaTool.tsx`, `JwtTool.tsx` | 11 + 10 | proper nouns "JSON Schema", "JWT (JSON Web Token)" in all locales |
| `apps/share/src/components/{CameraShare,ChatRoom,LocationShare}.tsx` | 7 | fr "15/30/60 minutes" — spelled identically in French; correct |

The dist scan's only two flags in 1,108 pages were the portal
`/design-system/` gallery's missing hreflang alternates — by design
(`alternates={false}` + `noindex` on the UI-1 gallery page), not a
copy defect.

### 1.4 Retentions worth a consistency decision (not counted as leaks)

- **SEO checklist names** in `SeoTools.tsx` stay in English in several
  locales: `checkDescription` "Meta description" (ar, es, fr, hi, id,
  pt-BR), `checkRobots` "Meta robots" (+ zh-Hans, zh-Hant),
  `checkTwitter` "Twitter card" (es, fr, hi, id, pt-BR),
  `checkViewport` "Viewport meta" (hi, zh-Hans, zh-Hant). In the
  Latin locales these are industry terms; in ar/zh/hi they render as
  Latin-script islands inside localized prose.
- **Indonesian technical labels**: `AudioEditor.tsx` `sampleRate`
  "Sample rate", `HashTool.tsx` `digest` "Digest (hex)",
  `UnicodeTool.tsx` `codePoint` "Code point", `BrowserInfo.tsx`
  `userAgent` "User agent" (also pt-BR), `PdfTools.tsx` `marginPt`
  "Margin (pt)", `TokenCounter.tsx` `model` "Model / tokenizer".
- **Hindi**: `AudioEditor.tsx` `normalizeTitle` "Peak normalization"
  in Latin script.
- **German**: `TextSimilarity.tsx` `textA`/`textB` "Text A"/"Text B"
  (orthographically valid German, but the only locale that did not
  localize the label pair).
- **Example query placeholder**: `SemanticSearch.tsx`
  `queryPlaceholder` "How do plants make food?" ships in English in
  10 locales (es, fr, de, pt-BR, ko, zh-Hans, zh-Hant, hi, ar, id);
  ja translated it, so it is meant to be localized. The companion
  `docsPlaceholder` (sample documents) is sample data — by-design
  class — and is not counted.

### 1.5 Documentation discrepancy found

`packages/tool-registry/src/i18n-extra.ts` carries a header comment
claiming "Tool guides (how-to / notes / FAQ) remain English for these
locales". That is **stale**: guides are localized in the current
build (verified directly in dist — e.g. the es clock page renders its
full prose in Spanish — and by the 1,108-page dist scan finding zero
leaked English prose sentences). The comment should be corrected in
UI-6 so nobody plans work against it.

## 2. State-copy coverage

Sample (≥2 per class): A Pomodoro, Stopwatch · B TaxCalculator,
AssetTracker · C JsonFormatter, TextCompare · D PdfTools,
VideoProcessor (+ its string table) · E Paint (via visual overlays),
VolumeMeter · F ImageClassification, Summarize · G Flashcards,
StatisticsCalculator · H WorkflowStudio (via portal content),
Workspace · I ChatRoom, FileShare — plus the shared `packages/i18n`
dict (73 keys × 12 locales = 876 values, presence-verified in both the
portal and share dists), the portal content module (3,902 values),
and the visual overlay leaves (103 leaves × 12 = 1,236 values).

Results:

- **Missing locales: 0.** Every sampled string exists in all
  12 locales in source.
- **Missing from dist: 0 genuine.** Every value was found in the
  owning app's shipped JS/HTML. Apparent misses during the scan all
  resolved to build artifacts: HTML-escaped apostrophes (`&#39;`) in
  French strings, build-time placeholder substitution (`__CONTACT__`),
  and JS template-literal compilation of the visual contrast messages
  (`{hex}` → `${…}`) — each verified present by direct grep.
- **State-vocabulary subset** (keys/values matching idle, processing,
  done, error, empty, unsaved, permission, success, connect states):
  ≈1,800 values checked. The single identical-to-English flag was
  Pomodoro fr `cycleProgress` = "Cycle" — which is correct French.
- The video processor table deserves a note: it is typed against the
  English entry (`Record<Locale, ProcessorStrings>`), so a missing
  key is a type error; all 54 keys × 12 locales are present and
  translated (Indonesian verified directly: "Pilih file video",
  "Memproses…", "Selesai").
- The shared realtime state vocabulary (`live.connected`,
  `live.connecting`, `live.disconnected`, `live.reconnecting`,
  `home.noResults`, `handoff.tooLarge`, `action.dismiss` for toasts)
  is complete in all 12 locales and ships in the share dist.

**Verdict: no state string ships in English only, and none falls back
at runtime, in the sampled set.** The unsaved-work warnings, empty
states, success toasts, and permission-error strings are covered.

## 3. Layout breakage from copy length

15 pages × de/pt-BR/ar (+ en control) × 390px/320px; 4,236 element
pairs compared, 2,376 with measurable line counts on both sides.

| Page | Locale | Width | Element | Measurement |
|---|---|---|---|---|
| Paint (`apps/visual`, `/paint/`) | pt-BR | 320px | Brush-size row: label span "Tamanho do pincel: 6px" + range input | Page `scrollWidth` 341px vs viewport 320px → **+21px horizontal overflow**; the row's right edge sits at 341px where en ("Brush size: 6px") fits inside 320px |

That is the only page-level overflow found. Everything else:

- **Clipped text (nowrap/hidden with scrollWidth > clientWidth): 0**
  across all 4,236 compared elements.
- **Wrap to 3+ lines where en is 1 line: 0.** 79 elements wrap exactly
  one line more than en (1→2 or 2→3) — graceful heading wraps,
  concentrated in pt-BR/de h1/h3 at 320px (e.g. token-counter pt-BR
  h1 "Contador de tokens de LLM" 1→2 lines; tax-calculator FAQ
  headings de/pt-BR 2→3 lines). Not breakage.
- PDF tools (the UI-0 F1 page): 0 docume
...[truncated 5836 chars]