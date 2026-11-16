# Phase R — Search quality, multilingual quality, natural sharing

Phase R of Yunedia Tools 3.0 (2026-11-17). This document records the R1
data state, the R2 task-intent page decisions (accepted and rejected,
with reasons), the R3 multilingual audit method and fixes, and the R4
sharing audit. Statuses stay honest throughout: nothing here claims
verification that did not happen.

## R1 — Real-data SEO analysis: not possible yet (documented, not skipped)

The coordinator re-checked Google Search Console on 2026-11-17
(~02:43 JST):

- The domain property `yunedia.com` was created on 2026-11-16. The
  Performance report renders, but every figure is a literal 0: 0
  clicks, 0 impressions, CTR 0%, position 0, and "no data" for queries
  and pages. There is no query data to analyse — no impressions exist
  yet, so no CTR, ranking or cannibalisation conclusion can be drawn
  from real data.
- The Pages (indexing) report is still processing ("check again in a
  day"): no indexed / not-indexed counts and no exclusion reasons are
  available.
- Sitemaps: 18/18 accepted, including the video sitemap submitted in
  the same session (144 pages discovered). Bing Webmaster Tools holds
  the 16 pre-video sitemaps (16/16 success, ~2.9K URLs, 0 errors);
  the video sitemap submission to Bing was dispatched separately.

Consequence: R1 is deferred by data, not by choice. The earliest
meaningful re-check is when the indexing report finishes processing
(days) and impressions have accumulated (weeks). Everything in R2–R4
below is therefore based on the structural audits and the competitor
demand data in `docs/competitor-gaps.md` (onl.jp monthly users,
October 2026), not on invented search data.

## R2 — Task-intent pages: 2 accepted, 7 rejected

Gate applied to every candidate: the variant must differ from the
parent tool page in at least one way a user can feel — a different
preloaded state, dedicated explanatory content that only applies to
that intent, or a different workflow — and the difference must be
substantive enough to carry a full page of honest content in 12
locales. A different title or a single different default is not
enough (that is the doorway-page pattern the project prohibits).

### Accepted

**1. Wi-Fi QR Code Generator — `qr-wifi`, https://qr.yunedia.com/wifi (new registry entry).**
QR is a top-5 demand category (onl.jp QR reader 175k users/month) and
"Wi-Fi QR" is the single most common reason people open a QR
generator. The difference is real on all three axes: the page opens
with the Wi-Fi form preselected (`initialTab="wifi"` on the shared
`QrGenerator` island — the same component, no forked logic); the
guidance is Wi-Fi-specific and exists nowhere else on the site
(a printed code is equivalent to the password itself, so prefer a
guest network; hidden-SSID handling; the 2.4/5 GHz band is not part of
the code); and the workflow ends at a printed handout for guests, not
at a generic download. It is registered as its own tool because it has
its own URL, its own content and its own search intent; the password
persistence prohibition is unchanged (the password is never stored,
and the page is `ads: false` as a credential-handling page). Spec:
`docs/tools/qr-wifi.md`.

**2. BMI Calculator — `bmi-calculator`, https://health.yunedia.com/bmi (new registry entry).**
BMI is one tab inside the Health Calculators bundle, but it is the
health calculation people search for by name. The dedicated page adds
two things the bundle does not have: imperial units (ft/in/lb, exact
conversion constants) for the large audience that thinks in feet and
pounds, and the full WHO category table as static content in all 12
locales. The calculation itself is extracted into a unit-tested pure
module (`apps/sensors/src/lib/bmi.ts`: value, category boundaries,
healthy weight range, conversion, plausibility) instead of being
re-implemented. The adults-only gate (no results under 18) and the
bundle's framing wording are carried over verbatim; nothing is
persisted. Spec: `docs/tools/bmi-calculator.md`.

Both tools ship as IMPLEMENTED (built, unit-tested where logic
exists, not yet deployed or browser-verified). The published-URL
model in `health.json` counts every non-BLOCKED tool (the app
sitemaps list them from the moment the apps deploy), so deploying
this phase's builds raises the count by 48 — 24 subdomain pages plus
24 portal-side entries — from 3,264 to 3,312, independent of the
later registry flip to DEPLOYED.

### Rejected (with reasons — these stay rejected unless real query data says otherwise)

**Preset-duration timer pages ("5-minute timer", "10-minute timer", …).**
The timer already ships preset chips for 1/3/5/10/15/30/60 minutes, so
the only difference would be one pre-tapped chip and one saved click.
A matrix of duration pages is the textbook doorway pattern, and the
demand data we hold (onl.jp timer 270k/month) is for the timer tool as
a whole — it shows no per-duration demand. A dedicated preset page
would also need its own ephemeral state to avoid polluting the shared
multi-timer store. Revisit only if GSC query data ever shows
per-duration queries.

**Pomodoro variants (50/10, 90-minute focus).** A defaults-only
difference. The pomodoro page already exposes every length as a
setting and explains the classic 25/5 pattern in its FAQ; a variant
page would be the same tool wearing a different title.

**Tabata / interval intent page.** The interval timer already exists
as its own tool with Tabata in its keywords; an intent page would
duplicate a tool, not a variant of one.

**"Word counter" variant of the text counter.** The text counter
already counts characters, words, sentences and paragraphs (plus
report-character targets). A word-counter page would be a re-title of
the same screen.

**QR scanner variants (e.g. "scan QR from image").** The scanner
already has both camera and image-file modes with their own labels;
a variant would land on the same screen with one mode preselected —
thinner than the Wi-Fi case, where the guidance content itself is
different.

**Countdown-to-a-date (shareable countdown page).** Genuinely
different, but it is a new tool (a new state model and a URL-parameter
design with its own privacy questions), not an intent variant of an
existing page. Backlog for a feature phase; out of R2 scope.

**Alarm clock / world clock board.** Both are new features (time-of-day
scheduling; a multi-zone board), not variants of existing pages. The
timezone converter already covers conversion intent.

**BMR as a second health extraction.** Plausible later — it is a
bundle tab like BMI — but restraint wins this phase: one extraction
from the health bundle, and BMI has both the strongest standalone
search identity and a standard category table to carry as content.
Recorded as a possible follow-up, not implemented.

## R3 — Multilingual quality & translation sync

### Source-level key parity — `scripts/i18n-audit.mjs` (new, kept in the repo)

The audit extracts every locale-keyed dictionary in the codebase
(component string tables, page content records, the shared
`packages/i18n` dictionaries, the tool-registry translation overlays
and the visual app's overlay files) and compares the key set of every
locale against English, including array lengths for list content
(how-to steps, FAQ entries). It was verified non-vacuous by a
mutation test: deleting one key from the Korean table of the video
processor strings made the audit report exactly that one missing key.

Final clean run: **631 locale dictionaries across 2,255 source
files; no missing keys, no extra keys, no array-length mismatches.**

- `packages/i18n`: 12 dictionaries × 67 keys, complete (64 before
  this phase; +3 for the chrome fix below).
- Tool-registry overlays (`.i18n-work/batch1–4` + categories):
  144 tools × (name + description) × 10 locales, 11 categories,
  complete — including the two new R2 tools.
- Visual app overlays: 103 leaf strings × 10 locales, complete.

Three exemptions are coded into the script with their reasons:
`search-synonyms.ts` (per-language synonym inventories differ by
design — they are data, not translations), `packages/engine`
STOPWORDS (keyed by language-detection codes, including non-UI
"it"), and the portal's `notFoundLines` (a `Partial` by design — the
shared 404 keeps its en/ja blocks and adds one line per locale).

### Real gap found and fixed: hardcoded English chrome

`packages/ui/src/BaseLayout.astro` rendered three English strings on
every page in every locale: the skip link ("Skip to content") and the
`aria-label`s "Main" and "Footer". Key parity could not catch this —
the strings were never in any dictionary. Fix: three new shared keys
(`nav.skipToContent`, `nav.mainLabel`, `footer.navLabel`) translated
in all 12 dictionaries, and BaseLayout now renders them through the
translator. Verified in built output (e.g. the Japanese Wi-Fi page's
skip link reads 「コンテンツへスキップ」).

### Dist-level leakage scan — `scripts/i18n-dist-scan.mjs` (new, kept in the repo)

Built pages were sampled per app per locale (up to 3 pages × 17 apps
× 12 locales = **398 pages**) and checked for: English prose
sentences (≥ 40 chars, ≥ 6 words, ≥ 2 real words) reappearing
verbatim in a non-English page; `<html lang>` equal to the locale's
BCP-47 tag; self-referential canonical; the full hreflang set;
og:image presence; and a localized skip link.

Results: **0 leaked prose sentences; lang correct on 398/398;
canonical self-referential on 398/398; hreflang (12 locales +
x-default) complete on 398/398; skip link localized on 352/352
non-English pages.** The documented by-design residuals (shared
static 404 pages, KaTeX error text, CSV format headers, sample/demo
data) are outside the prose test's scope by construction; symbol
clusters such as the calculator keypad are excluded by the
real-words requirement. The two new R2 pages were additionally
verified individually in en/ja/ar (canonical, x-default target,
lang, dedicated content present).

## R4 — Natural sharing & revisits

Rule applied: copy affordances are added only where the result is a
finished artifact a user would paste elsewhere; nothing puts user
content into a URL (the `packages/ui` handoff rules are untouched),
and no watermarks, share walls or funneling were added anywhere.

### og:image — the platform-wide gap, fixed at the shared layout

No page on the platform had an `og:image` (only `og:type/title/
description/url` and `twitter:card: summary`). Fix at the shared
level: a branded 1200×630 card (`scripts/gen-og-image.py`, static
brand content only — no tool or user content) copied to every app's
`public/og.png` like `favicon.svg`, referenced from BaseLayout with
`og:image` + width/height/alt, `twitter:card` upgraded to
`summary_large_image` with `twitter:image`. Dist scan confirms
og:image on 398/398 sampled pages (was 0).

### Tool audit table

| Tool(s) | Result | Before | Action |
|---|---|---|---|
| QR Code Generator + Wi-Fi variant | QR image, payload text | PNG/SVG download only; payload copyable only by manual selection | **Added** copy-payload button and a copy-image (PNG) button that renders only when the browser exposes the async clipboard image API — never a dead button; Download PNG remains the fallback |
| Text Summarizer | Extracted summary | No way to take the result | **Added** copy-summary button (the ai app gains the standard per-app CopyButton) |
| BMI Calculator (new in R2) | BMI + category + range | — | Ships with a one-click copy of its one-line summary |
| Calculator family + Unit Converter (calc) | Numeric results | CopyButton on results (Phase B/H) | Verified present, unchanged |
| Mortgage / Compound Interest / FIRE | Figures + tables | CopyButton + CSV download | Verified present, unchanged |
| Password Generator | Passwords + entropy | Copy per password and in bulk | Verified present, unchanged |
| JSON / Base64 / Hash / JWT / UUID / URL / HTML entities / Unicode / Minify / Data Convert / Markdown / Mermaid (dev) | Transformed text | CopyButton on outputs | Verified present, unchanged |
| Health Calculators bundle | BMI/BMR/fat summary | CopyButton summary + CSV | Verified present, unchanged |
| Text Counter / Transform / Compare, Translator | Counts, transformed text, translation | Clipboard copy present | Verified present, unchanged |
| Bibliography / DOI Lookup / Base Converter (study) | Citation, metadata, value | Copy present | Verified present, unchanged |
| Color Picker / Gradient / Palette | Colour values, CSS | Per-value copy buttons | Verified present, unchanged |
| Contrast Checker | Ratio + adjusted colour | Adjusted colour is written into the hex field itself | Unchanged — the result lands in a selectable field by design; sibling colour tools carry the copy buttons |
| Image OCR | Recognised text | Per-page copy + combined download (Phase O3) | Verified present, unchanged |
| PDF / Image / Scan / Table→CSV / Bulk Rename / CSV Workbench / Video / Audio Editor | Files | Download is the natural affordance (PDF/PNG/ZIP/CSV/WAV/subtitles) | Unchanged — clipboard copy of binary results is not the natural action |
| Workflow Studio | Step outputs, workflows | Export/import JSON, batch ZIP | Verified present, unchanged |
| Schedule + Share tools | Rooms and events | The capability link is the share mechanism (copy at creation; high-entropy, expiring) | Verified present, unchanged; no user content placed in URLs |
| Token Counter / API Cost / VRAM / Text Similarity / Statistics / Matrix | Read-at-a-glance numbers and tables | None | Unchanged — multi-value readouts with no single canonical result string; a copy button would copy an arbitrary subset |
| Stopwatch | Lap times | Clipboard copy present | Verified present, unchanged |

## Verification summary for this phase

- Unit tests: **601 passing** (592 baseline + 9 new BMI tests in
  apps/sensors), every suite green; typecheck clean; lint 0 errors
  (1 pre-existing warning); performance budgets PASS for all apps.
- All 17 apps build; the two new tools are fully wired through the
  generators (registry → i18n-extra, search index, implementation
  status, locale wrappers, health model).
- NOT done here, by design: deployment and browser verification of
  the new pages (the coordinator lands this phase), and R1 analysis
  (no search data exists yet — see above).

