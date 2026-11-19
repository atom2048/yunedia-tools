# Tool priorities — Yunedia Tools 6.0, Phase G3 (2026-11-19)

Scoring of all 140 published (DEPLOYED) tools on the nine G3
axes, the weights and their rationale, and the 15-tool priority
set that G3/G4 then audited and improved
(`docs/growth/TASK_COMPLETION_AUDIT.md`).

## Honesty note — two axes are unmeasured, for every tool

Per-tool traffic and per-tool completion rates **do not exist
yet**: the G1 event pipeline is implemented but collection is
disabled pending owner approval (`ANALYTICS_PRIVACY.md` §8), and
Cloudflare cannot split page views per tool (`BASELINE.md`
§3.4). Both axes are therefore scored **未計測** for all 140
tools — no tool was given an invented traffic or completion
figure. Their combined weight (20 of 100) is redistributed
pro-rata over the seven judgeable axes, so the ranking below is
a structural prior, not a measurement. When collection has run
for a few weeks, this table must be re-based on the measured
axes and this note replaced.

## Axes, weights, and how each was judged

Original weights (G3 brief): search demand 20, current traffic
10, completion rate 10, repeat-use 15, differentiation 15,
shareability 10, implementation effort 8 (inverse), technical
risk 6 (inverse), operating cost 6 (inverse). After removing
the two unmeasured axes and redistributing ×1.25:

| Axis | Weight | Source of the score (1–5, 5 = invest) |
|---|---|---|
| 検索需要 search demand | .250 | The G2 class (`SEO_OPPORTUNITIES.md`): A=5 … F=1. An inference from query-class structure, **not** GSC data. |
| 現在の流入 current traffic | — | **未計測** (all tools). Excluded. |
| タスク完了率 completion rate | — | **未計測** (all tools). Excluded. |
| 再訪性 repeat use | .1875 | Structure of the task: daily/weekly utilities (clock, timers, memo, flashcards) 5; regular professional use 4; occasional 3; rare 2; one-off 1. |
| 差別化余地 differentiation | .1875 | Room to beat incumbents: on-device processing of files people dislike uploading (PDF/image) and the unique Workspace = 5; commodity utilities = 3; owned by platform defaults (translate) = 1. |
| 共有されやすさ shareability | .125 | Produces an artifact or text that travels (QR image, formatted text, files) 4–5; personal/sensitive outputs 1–2. |
| 実装工数 effort (inverse) | .100 | Small flow/instrumentation fix = 5 … heavy engine work = 2. Category defaults with per-tool overrides. |
| 技術的リスク risk (inverse) | .075 | Deterministic client code = 5; runtime model downloads / camera / WebRTC = 2–3. |
| 運営費 operating cost (inverse) | .075 | Pure static client = 5; server/hybrid or relayed sharing = 2–3. |

Scores were assigned as category defaults (the eleven registry
categories) plus explicit per-tool overrides where the default
is wrong for a specific tool (e.g. `bmi-calculator` sits in the
sensors app category but is a trivial reactive calculator, so
its effort/risk were corrected to the calculator values;
`workspace` repeat 5 / differentiation 5; `translate`
differentiation 1). The full input table is reproducible from
the registry plus the G2 classes; the ranking is a judgement
aid, and the selection below states every place it was
overruled and why.

## The priority set (15)

Selected from the ranking under three stated filters:
(1) the tool's completion must be **verifiable in the local
harness** (camera/WebRTC/model-download tools cannot be —
`qr-scanner` ranks 16 but is excluded on this filter, its
completion needs a camera);
(2) **category coverage**, so the improvement and
instrumentation patterns proven here transfer to the remaining
125 tools;
(3) the chains and assets the G3/G4 briefs name explicitly
(Workspace Studio; the CSV → JSON chain).

| Priority tool | Rank | Why it is in |
|---|---|---|
| qr-generator | 1 | Top score; already G1-instrumented; QR is the canonical search-led utility. |
| text-counter | 2 | Top score; needed the reactive-tool completion rule (now in METRICS_DEFINITIONS §1.1). |
| image-tools | 3 | A-class, differentiation 5; was uninstrumented and had no related links. |
| pdf-tools | 4 | A-class, differentiation 5; G1-instrumented; had no related links (the PDF→OCR path did not exist). |
| image-ocr | 9 | A-class; the OCR end of the PDF/document chains. Completion not locally verifiable (tesseract.js fetches its worker/language data at runtime) — audited for landing and intake, with the limit stated. |
| background-remove | 8 | A-class, differentiation 5; same local-verification limit (@imgly model resources). |
| base64 | 5 | A-class developer staple; was uninstrumented. |
| json-formatter | 6 | A-class; the audit found its advertised error-location feature silently dead on current Chrome — fixed in this phase. |
| data-convert | 20 | B-class; the receiving end of two handoff chains (JSON formatter, CSV workbench); was uninstrumented and landed handed-off CSV in a JSON-configured form — fixed. |
| csv-workbench | 56 | Mid-table score, pulled in by filter (3): it is the source end of the brief's CSV整形→JSON変換 chain and had no handoff out at all — added. |
| timer | 12 | A-class, repeat 5; G1-instrumented; restore behaviour re-verified. |
| stopwatch | 25 | A-class; was uninstrumented — the §1.1 stopwatch signal (stop with a recorded result) is now implemented. |
| percentage | 15 | A-class reactive calculator; instrumented under the new reactive rule. |
| unit-converter | 17 | A-class reactive converter; instrumented under the new reactive rule. |
| workspace | 103 | Score is low **because demand is 1 by construction** (class E — not search-led). Pulled in by filter (3): it is the platform's differentiation asset (differentiation 5, repeat 5) and the G3 brief names it explicitly. Its growth channel is retention and the tools around it, not search. |

Pattern-follower addition outside the 15:
`password-generator` (rank 23, A-class) was instrumented in
the same dev-app batch at near-zero marginal cost (generator
signal: a user-caused generation). Also audited as spot checks
but not selected: `age-calculator` (rank 7 — a single-input
reactive calculator; the percentage/unit-converter pattern
covers it), `qr-wifi` (shares the QrGenerator island with
qr-generator and its G1 instrumentation), `timezone-converter`
(reactive converter, same pattern), `flashcards` (rank 14 —
its improvement surface is a learning-UX project of its own;
first candidate for the next batch).

## Full scoring table (140 tools)

未計測 axes （流入・完了率） are omitted from the columns — they
are unmeasured for every row. 合計 is the weighted total on the
seven judged axes (weights above), on a 1–5 scale.

| # | Tool | Class | 需要 | 再訪 | 差別化 | 共有 | 工数(逆) | リスク(逆) | 運営費(逆) | 合計 |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | qr-generator | A | 5 | 4 | 4 | 4 | 4 | 5 | 5 | 4.40 |
| 2 | text-counter | A | 5 | 4 | 4 | 4 | 4 | 5 | 5 | 4.40 |
| 3 | image-tools | A | 5 | 3 | 5 | 4 | 3 | 4 | 5 | 4.22 |
| 4 | pdf-tools | A | 5 | 3 | 5 | 4 | 3 | 4 | 5 | 4.22 |
| 5 | base64 | A | 5 | 4 | 3 | 4 | 4 | 5 | 5 | 4.21 |
| 6 | json-formatter | A | 5 | 4 | 3 | 4 | 4 | 5 | 5 | 4.21 |
| 7 | age-calculator | A | 5 | 5 | 3 | 2 | 4 | 5 | 5 | 4.15 |
| 8 | background-remove | A | 5 | 3 | 5 | 4 | 3 | 3 | 5 | 4.15 |
| 9 | image-ocr | A | 5 | 3 | 5 | 4 | 3 | 3 | 5 | 4.15 |
| 10 | qr-wifi | B | 4 | 4 | 4 | 4 | 4 | 5 | 5 | 4.15 |
| 11 | text-compare | B | 4 | 4 | 4 | 4 | 4 | 5 | 5 | 4.15 |
| 12 | timer | A | 5 | 5 | 3 | 2 | 4 | 5 | 5 | 4.15 |
| 13 | timezone-converter | A | 5 | 5 | 3 | 2 | 4 | 5 | 5 | 4.15 |
| 14 | flashcards | B | 4 | 5 | 3 | 3 | 4 | 5 | 5 | 4.03 |
| 15 | percentage | A | 5 | 3 | 3 | 3 | 5 | 5 | 5 | 4.00 |
| 16 | qr-scanner | B | 4 | 4 | 4 | 4 | 4 | 3 | 5 | 4.00 |
| 17 | unit-converter | A | 5 | 3 | 3 | 3 | 5 | 5 | 5 | 4.00 |
| 18 | color-picker | B | 4 | 3 | 5 | 4 | 3 | 4 | 5 | 3.97 |
| 19 | cron-parser | B | 4 | 4 | 3 | 4 | 4 | 5 | 5 | 3.96 |
| 20 | data-convert | B | 4 | 4 | 3 | 4 | 4 | 5 | 5 | 3.96 |
| 21 | markdown-preview | B | 4 | 4 | 3 | 4 | 4 | 5 | 5 | 3.96 |
| 22 | minify | B | 4 | 4 | 3 | 4 | 4 | 5 | 5 | 3.96 |
| 23 | password-generator | A | 5 | 4 | 3 | 2 | 4 | 5 | 5 | 3.96 |
| 24 | regex-tester | B | 4 | 4 | 3 | 4 | 4 | 5 | 5 | 3.96 |
| 25 | stopwatch | A | 5 | 4 | 3 | 2 | 4 | 5 | 5 | 3.96 |
| 26 | url-encode | B | 4 | 4 | 3 | 4 | 4 | 5 | 5 | 3.96 |
| 27 | uuid | B | 4 | 4 | 3 | 4 | 4 | 5 | 5 | 3.96 |
| 28 | random-number | A | 5 | 3 | 2 | 4 | 5 | 5 | 5 | 3.94 |
| 29 | clock | B | 4 | 5 | 3 | 2 | 4 | 5 | 5 | 3.90 |
| 30 | date-difference | B | 4 | 5 | 3 | 2 | 4 | 5 | 5 | 3.90 |
| 31 | pomodoro | B | 4 | 5 | 3 | 2 | 4 | 5 | 5 | 3.90 |
| 32 | video-gif | A | 5 | 3 | 4 | 4 | 3 | 3 | 4 | 3.89 |
| 33 | bmi-calculator | A | 5 | 3 | 3 | 2 | 5 | 5 | 5 | 3.88 |
| 34 | base-converter | B | 4 | 4 | 3 | 3 | 4 | 5 | 5 | 3.84 |
| 35 | bibliography | B | 4 | 4 | 3 | 3 | 4 | 5 | 5 | 3.84 |
| 36 | gpa-calculator | B | 4 | 4 | 3 | 3 | 4 | 5 | 5 | 3.84 |
| 37 | matrix | B | 4 | 4 | 3 | 3 | 4 | 5 | 5 | 3.84 |
| 38 | probability | B | 4 | 4 | 3 | 3 | 4 | 5 | 5 | 3.84 |
| 39 | statistics | B | 4 | 4 | 3 | 3 | 4 | 5 | 5 | 3.84 |
| 40 | video-compress | A | 5 | 3 | 4 | 4 | 2 | 3 | 4 | 3.79 |
| 41 | video-convert | A | 5 | 3 | 4 | 4 | 2 | 3 | 4 | 3.79 |
| 42 | calculator | B | 4 | 3 | 3 | 3 | 5 | 5 | 5 | 3.75 |
| 43 | compound-interest | B | 4 | 3 | 3 | 3 | 5 | 5 | 5 | 3.75 |
| 44 | discount | B | 4 | 3 | 3 | 3 | 5 | 5 | 5 | 3.75 |
| 45 | mortgage | B | 4 | 3 | 3 | 3 | 5 | 5 | 5 | 3.75 |
| 46 | scientific-calculator | B | 4 | 3 | 3 | 3 | 5 | 5 | 5 | 3.75 |
| 47 | split-bill | B | 4 | 3 | 3 | 3 | 5 | 5 | 5 | 3.75 |
| 48 | tax-calculator | B | 4 | 3 | 3 | 3 | 5 | 5 | 5 | 3.75 |
| 49 | bulk-rename | C | 3 | 3 | 5 | 4 | 3 | 4 | 5 | 3.72 |
| 50 | contrast-checker | C | 3 | 3 | 5 | 4 | 3 | 4 | 5 | 3.72 |
| 51 | document-scan | C | 3 | 3 | 5 | 4 | 3 | 4 | 5 | 3.72 |
| 52 | gradient-generator | C | 3 | 3 | 5 | 4 | 3 | 4 | 5 | 3.72 |
| 53 | palette-generator | C | 3 | 3 | 5 | 4 | 3 | 4 | 5 | 3.72 |
| 54 | table-to-csv | C | 3 | 3 | 5 | 4 | 3 | 4 | 5 | 3.72 |
| 55 | browser-info | C | 3 | 4 | 3 | 4 | 4 | 5 | 5 | 3.71 |
| 56 | counter | B | 4 | 4 | 3 | 2 | 4 | 5 | 5 | 3.71 |
| 57 | csv-workbench | C | 3 | 4 | 3 | 4 | 4 | 5 | 5 | 3.71 |
| 58 | hash | B | 4 | 4 | 3 | 2 | 4 | 5 | 5 | 3.71 |
| 59 | html-entities | C | 3 | 4 | 3 | 4 | 4 | 5 | 5 | 3.71 |
| 60 | json-schema | C | 3 | 4 | 3 | 4 | 4 | 5 | 5 | 3.71 |
| 61 | mermaid-editor | C | 3 | 4 | 3 | 4 | 4 | 5 | 5 | 3.71 |
| 62 | seo-tools | C | 3 | 4 | 3 | 4 | 4 | 5 | 5 | 3.71 |
| 63 | unicode | C | 3 | 4 | 3 | 4 | 4 | 5 | 5 | 3.71 |
| 64 | dice | B | 4 | 3 | 2 | 4 | 5 | 5 | 5 | 3.69 |
| 65 | roulette | B | 4 | 3 | 2 | 4 | 5 | 5 | 5 | 3.69 |
| 66 | business-days | C | 3 | 5 | 3 | 2 | 4 | 5 | 5 | 3.65 |
| 67 | calendar | C | 3 | 5 | 3 | 2 | 4 | 5 | 5 | 3.65 |
| 68 | interval-timer | C | 3 | 5 | 3 | 2 | 4 | 5 | 5 | 3.65 |
| 69 | text-transform | D | 2 | 4 | 4 | 4 | 4 | 5 | 5 | 3.65 |
| 70 | subtitle-editor | B | 4 | 3 | 4 | 4 | 3 | 3 | 4 | 3.64 |
| 71 | video-extract-audio | B | 4 | 3 | 4 | 4 | 3 | 3 | 4 | 3.64 |
| 72 | video-join | B | 4 | 3 | 4 | 4 | 3 | 3 | 4 | 3.64 |
| 73 | video-trim | B | 4 | 3 | 4 | 4 | 3 | 3 | 4 | 3.64 |
| 74 | health-calculators | B | 4 | 3 | 3 | 2 | 5 | 5 | 5 | 3.63 |
| 75 | speed-test | B | 4 | 4 | 2 | 4 | 4 | 4 | 4 | 3.62 |
| 76 | arithmetic-practice | C | 3 | 4 | 3 | 3 | 4 | 5 | 5 | 3.59 |
| 77 | circuit-calculator | C | 3 | 4 | 3 | 3 | 4 | 5 | 5 | 3.59 |
| 78 | function-graph | C | 3 | 4 | 3 | 3 | 4 | 5 | 5 | 3.59 |
| 79 | jwt | B | 4 | 4 | 3 | 1 | 4 | 5 | 5 | 3.59 |
| 80 | latex-editor | C | 3 | 4 | 3 | 3 | 4 | 5 | 5 | 3.59 |
| 81 | math-problems | C | 3 | 4 | 3 | 3 | 4 | 5 | 5 | 3.59 |
| 82 | set-operations | C | 3 | 4 | 3 | 3 | 4 | 5 | 5 | 3.59 |
| 83 | truth-table | C | 3 | 4 | 3 | 3 | 4 | 5 | 5 | 3.59 |
| 84 | coin-flip | B | 4 | 2 | 2 | 4 | 5 | 5 | 5 | 3.50 |
| 85 | fire-simulator | C | 3 | 3 | 3 | 3 | 5 | 5 | 5 | 3.50 |
| 86 | paint | D | 2 | 3 | 5 | 4 | 3 | 4 | 5 | 3.47 |
| 87 | excel-to-html | D | 2 | 4 | 3 | 4 | 4 | 5 | 5 | 3.46 |
| 88 | http-check | D | 2 | 4 | 3 | 4 | 4 | 5 | 5 | 3.46 |
| 89 | ui-reference | D | 2 | 4 | 3 | 4 | 4 | 5 | 5 | 3.46 |
| 90 | ai-transcription | B | 4 | 3 | 4 | 3 | 3 | 2 | 4 | 3.44 |
| 91 | token-counter | B | 4 | 3 | 4 | 3 | 3 | 2 | 4 | 3.44 |
| 92 | list | D | 2 | 5 | 3 | 2 | 4 | 5 | 5 | 3.40 |
| 93 | memo | D | 2 | 5 | 3 | 2 | 4 | 5 | 5 | 3.40 |
| 94 | video-resize | C | 3 | 3 | 4 | 4 | 3 | 3 | 4 | 3.39 |
| 95 | video-rotate | C | 3 | 3 | 4 | 4 | 3 | 3 | 4 | 3.39 |
| 96 | video-stills | C | 3 | 3 | 4 | 4 | 3 | 3 | 4 | 3.39 |
| 97 | doi-lookup | D | 2 | 4 | 3 | 3 | 4 | 5 | 5 | 3.34 |
| 98 | audio-recorder | B | 4 | 3 | 3 | 2 | 3 | 3 | 5 | 3.28 |
| 99 | audio-transcription | B | 4 | 3 | 3 | 2 | 3 | 3 | 5 | 3.28 |
| 100 | metronome | B | 4 | 3 | 3 | 2 | 3 | 3 | 5 | 3.28 |
| 101 | text-to-speech | B | 4 | 3 | 3 | 2 | 3 | 3 | 5 | 3.28 |
| 102 | team-splitter | C | 3 | 2 | 2 | 4 | 5 | 5 | 5 | 3.25 |
| 103 | workspace | E | 1 | 5 | 5 | 3 | 3 | 3 | 3 | 3.25 |
| 104 | file-share | C | 3 | 4 | 4 | 3 | 3 | 2 | 2 | 3.22 |
| 105 | api-cost | C | 3 | 3 | 4 | 3 | 3 | 2 | 4 | 3.19 |
| 106 | fortune | D | 2 | 3 | 2 | 4 | 5 | 5 | 5 | 3.19 |
| 107 | model-compare | C | 3 | 3 | 4 | 3 | 3 | 2 | 4 | 3.19 |
| 108 | text-similarity | C | 3 | 3 | 4 | 3 | 3 | 2 | 4 | 3.19 |
| 109 | vram-calculator | C | 3 | 3 | 4 | 3 | 3 | 2 | 4 | 3.19 |
| 110 | video-contact-sheet | D | 2 | 3 | 4 | 4 | 3 | 3 | 4 | 3.14 |
| 111 | audio-editor | C | 3 | 3 | 3 | 2 | 3 | 3 | 5 | 3.03 |
| 112 | compass | C | 3 | 3 | 3 | 2 | 3 | 3 | 5 | 3.03 |
| 113 | measure | C | 3 | 3 | 3 | 2 | 3 | 3 | 5 | 3.03 |
| 114 | tone-generator | C | 3 | 3 | 3 | 2 | 3 | 3 | 5 | 3.03 |
| 115 | lunch-picker | D | 2 | 2 | 2 | 4 | 5 | 5 | 5 | 3.00 |
| 116 | math-game | D | 2 | 2 | 2 | 4 | 5 | 5 | 5 | 3.00 |
| 117 | memory-game | D | 2 | 2 | 2 | 4 | 5 | 5 | 5 | 3.00 |
| 118 | order-picker | D | 2 | 2 | 2 | 4 | 5 | 5 | 5 | 3.00 |
| 119 | puzzle-game | D | 2 | 2 | 2 | 4 | 5 | 5 | 5 | 3.00 |
| 120 | summarize | C | 3 | 3 | 3 | 3 | 3 | 2 | 4 | 3.00 |
| 121 | prompt-diff | D | 2 | 3 | 4 | 3 | 3 | 2 | 4 | 2.94 |
| 122 | video-tools | B | 4 | 1 | 4 | 1 | 3 | 3 | 4 | 2.89 |
| 123 | camera-share | E | 1 | 4 | 4 | 3 | 3 | 2 | 3 | 2.80 |
| 124 | location-share | E | 1 | 4 | 4 | 3 | 3 | 2 | 3 | 2.80 |
| 125 | frequency-analyzer | D | 2 | 3 | 3 | 2 | 3 | 3 | 5 | 2.78 |
| 126 | scoreboard | D | 2 | 3 | 3 | 2 | 3 | 3 | 5 | 2.78 |
| 127 | sound-effects | D | 2 | 3 | 3 | 2 | 3 | 3 | 5 | 2.78 |
| 128 | step-counter | D | 2 | 3 | 3 | 2 | 3 | 3 | 5 | 2.78 |
| 129 | volume-meter | D | 2 | 3 | 3 | 2 | 3 | 3 | 5 | 2.78 |
| 130 | asset-tracker | E | 1 | 4 | 2 | 1 | 5 | 5 | 5 | 2.75 |
| 131 | card-game | F | 1 | 2 | 2 | 4 | 5 | 5 | 5 | 2.75 |
| 132 | semantic-search | D | 2 | 3 | 3 | 3 | 3 | 2 | 4 | 2.75 |
| 133 | translate | D | 2 | 3 | 1 | 4 | 4 | 3 | 5 | 2.75 |
| 134 | chat | E | 1 | 4 | 4 | 3 | 3 | 2 | 2 | 2.72 |
| 135 | schedule | E | 1 | 4 | 3 | 2 | 4 | 3 | 2 | 2.59 |
| 136 | image-classification | D | 2 | 3 | 2 | 3 | 3 | 2 | 4 | 2.56 |
| 137 | closet | E | 1 | 4 | 2 | 1 | 3 | 4 | 5 | 2.48 |
| 138 | credit-manager | E | 1 | 3 | 2 | 1 | 4 | 5 | 5 | 2.46 |
| 139 | map | E | 1 | 2 | 2 | 3 | 3 | 3 | 3 | 2.13 |
| 140 | vision-check | F | 1 | 3 | 1 | 1 | 3 | 3 | 5 | 2.03 |

## What the scores cannot say

The ranking orders *where to look first*; it does not measure
value delivered. Two structural biases are recorded so nobody
over-reads it: category defaults flatten real differences
inside a category (two tools with identical rows may differ
greatly in practice), and the demand axis inherits every caveat
of the G2 classification — it is a structural inference made
while GSC data is 未取得. The first re-basing trigger is G1
collection producing four weeks of per-tool started/completed
counts; the second is GSC access. Until then, improvements are
justified per tool by the audit evidence in
`TASK_COMPLETION_AUDIT.md`, never by this table alone.
