# Task-completion audit — Yunedia Tools 6.0, Phase G3/G4 (2026-11-19)

Real-operation audit of the 15 priority tools
(`TOOL_PRIORITIES.md`), the problems it found, the fixes that
shipped in this phase, and the retention / related-flow
verification for G4.

## Method and limits

Same method as G1: the production site is unreachable from
this VM, so each app's **real production build** (`pnpm -r
build`) was served locally (`scripts/local-dist-server.mjs`)
and driven in Chromium (Playwright) at a 390×844 viewport —
real file fixtures (two PDFs), real typing/pasting/clicking,
real downloads captured. 52 checks in audit mode, 63 in
analytics mode (adds one beacon-sequence check per instrumented
tool, with the G1 opt-in injected and `collect.yunedia.com`
intercepted locally — no live collector exists yet, so no
real-network firing is claimed).

Stated limits:

- **image-ocr** and **background-remove** completions are not
  locally verifiable: tesseract.js fetches its worker/language
  data and @imgly fetches model resources at runtime. Both
  were audited for landing and file intake only.
- **qr-scanner** needs a camera and is excluded from the
  priority set for that reason (see TOOL_PRIORITIES.md).
- Landing criterion: the tool's primary input/control renders
  within the first 844px viewport on a 390px-wide screen.

## Per-tool results

Steps = user actions from landing to the verified outcome.

| Tool | Steps | Outcome verified | Notes |
|---|---|---|---|
| qr-generator | type + pick size (2) | PNG download produced | G1 instrumentation re-verified ([started, completed]). |
| qr-wifi | — | covered by the shared QrGenerator island (G1) | spot check only. |
| text-counter | type/paste (1) | counts (chars/words/lines) shown; session restore of typed text verified | restored text alone fires no completion (reactive rule). |
| timer | set + start (2) | reaches the finished state; running timer + remaining time survive reload | G1 signals re-verified. |
| stopwatch | start/lap/stop (3) | lap listed; laps CSV download produced; running state + lap survive reload | instrumented in this phase. |
| pdf-tools | pick 2 files + merge (2) | merged PDF download produced; non-PDF intake shows an error instead of failing silently | G1 signals re-verified. |
| image-tools | pick file (1) | edited image download produced | instrumented in this phase. |
| image-ocr | pick file (1) | intake only — completion not locally verifiable (limit above) | landing in first viewport. |
| background-remove | pick file (1) | intake only — completion not locally verifiable (limit above) | landing in first viewport. |
| json-formatter | paste + format (2) | pretty JSON produced; invalid JSON shows an error **with line/column** (see problem 1) | instrumented in this phase. |
| base64 | type + encode (2) | base64 output produced | instrumented in this phase. |
| data-convert | sample + convert (2) | JSON→CSV output produced; handed-off CSV now detected (problem 5) | instrumented in this phase. |
| csv-workbench | paste + load (2) | editable table renders; JSON download produced; chain to data-convert carries the table (G4) | instrumented in this phase. |
| unit-converter | 2 selects + input (3, reactive) | 100 cm → 1 m shown | instrumented in this phase (reactive rule). |
| percentage | 2 inputs (reactive) | 20% of 150 = 30 shown | instrumented in this phase (reactive rule). |
| password-generator | 1 click | fresh 20-char password generated | pattern-follower instrumentation (outside the 15). |
| age-calculator | 1 input | age computed | spot check. |
| workspace | input + add step + run (3) | chain output produced | landing fixed (problem 2); G1 signals re-verified. |

All 15 priority tools pass landing (primary control in the
first viewport), task completion, and outcome production,
except the two stated intake-only limits.

## Problems found and fixed

1. **JSON error location was silently dead on current Chrome**
   (json-formatter, data-convert). The feature advertises
   line/column and highlights the error line, but it parsed the
   position out of V8's `SyntaxError` message — current Chrome
   messages no longer carry one, so the lookup always returned
   null and the UI silently degraded to a bare message.
   Fix: a strict JSON grammar scanner
   (`findJsonErrorIndex` in `@yunedia/core-dev`, unit-tested)
   computes the first failure position deterministically;
   `locateJsonError` falls back to it. Verified in the harness:
   the failure probe now asserts the line/column text.
   Hypothesis: error position is the difference between fixing
   a large pasted JSON in seconds and giving up; the fix is
   verified by the probe above, and once G1 collection is live
   the json-formatter failed→completed ratio tests it in
   production.

2. **Workspace Studio was buried under its own dashboard**
   (workspace). The page rendered favorites, recents, quick
   memo, to-do and the 140-tool grid first; the studio's first
   input sat ~4,000px down. Fix: the studio section now renders
   directly under the intro; the dashboard widgets remain on
   the page below it. Verified: the studio input is now the
   page's first control, inside the first viewport.

3. **Recently-used missed the main arrival path** (all tools,
   G4). Recents were recorded only when a visitor clicked an
   internal link; a search visitor who lands on a tool, uses it
   and leaves — the dominant pattern — was never recorded, so
   "Recently used" systematically lacked exactly the tools that
   had been used. Fix: BaseLayout now also records the current
   page's own tool on load, through the same id map and the
   same ids-only cookie. Verified both ways in the harness:
   card click records `["timer"]`; a bare direct visit records
   `["workspace"]` (reproduced with the production hostname
   resolved to the local server).

4. **Four tools had no related-tool links at all**
   (pdf-tools, image-tools, background-remove, json-formatter):
   their registry `related` was empty, so their pages rendered
   no next-step section — including the PDF→OCR path. Fix:
   related entries added along the work (pdf-tools →
   image-ocr/image-tools/document-scan; image-tools →
   image-ocr/background-remove/pdf-tools; background-remove →
   image-tools/image-ocr/pdf-tools; json-formatter →
   data-convert/json-schema/minify). Contract check's
   related-linked count rose to 54.

5. **Handed-off CSV landed in a JSON-configured converter**
   (data-convert). The handoff mechanism carries text but not
   its format, and the receiving form defaulted to JSON in →
   JSON out, so the brief's CSV→JSON chain produced a
   JSON-shaped non-result. Fix: on handoff, the format is
   detected (JSON parses → json; otherwise a comma-bearing
   first line that the CSV parser accepts → csv) and the form
   opens configured for what actually arrived. Verified in the
   harness chain test (format=csv asserted).

6. **CSV workbench had no way forward** (csv-workbench, G4).
   After shaping a table, the only exits were downloads; the
   natural continuation (convert the result) required a manual
   copy-paste into data-convert. Fix: a Next steps handoff link
   carrying the current table as CSV in the `#h=` fragment —
   explicit click, nothing leaves the device, same 8,000-char
   guard and too-large note as the existing handoffs. Verified
   end-to-end in the harness.

Not changed, deliberately: no features were added "because
competitors have them". Presets/shortcuts in the time tools,
PDF reorder/compression comparison and similar candidates from
the brief were checked against the audit evidence — the time
tools already restore state and expose presets, PDF merge
already supports reorder — and no failure was observed that
they would fix.

## G4 retention verification (real operation)

- **Favorites**: star on a home tool card → the tool appears
  on My Yunedia → survives reload. Pass.
- **Recently used**: click path and direct-visit path both
  record ids only (problem 3). Pass.
- **My Yunedia** renders favorites + recents from the same
  on-device stores the privacy policy describes. Pass.
- **Workspace restore**: studio input persists across reload
  (G1-verified behaviour re-checked by the timer/stopwatch/
  text-counter restore probes in this harness run). Pass.
- No dark patterns were added; nothing in this phase touches
  registration, countdowns or prompts.

## Instrumentation added

Ten tools gained G1 completion signals (json-formatter,
data-convert, csv-workbench, base64, password-generator,
text-counter, unit-converter, percentage, stopwatch,
image-tools) — signals and the reactive-tool rule are recorded
in `ANALYTICS_PRIVACY.md` §11 and `METRICS_DEFINITIONS.md`
§1.1/§7. Beacon sequences verified per tool in analytics mode
(63/63). Collection itself remains disabled pending the
owner-approval package (`ANALYTICS_PRIVACY.md` §8) — unchanged
by this phase.
