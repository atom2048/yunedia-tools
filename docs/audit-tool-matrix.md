# Tool Operation-Quality Matrix — Phase H1 / I3 Audit

- Date: 2026-11-16
- Method: every component file behind the 124 registry entries was read (128 component files; huge files skimmed for structure + key handlers). Persistence was spot-checked against actual `@yunedia/state` / raw `localStorage` / IndexedDB usage in code, not the registry alone.
- Coverage: 124 / 124 rows. The 4 BLOCKED tools have no component (portal placeholder only) and are marked as such.
- Excluded by instruction (already fixed): state persistence (Phase A), portal search/palette (B), share reconnect (B), PDF drop/reorder/save (B), timer presets/keyboard (B), flashcard SRS + CSV/stats (H), wake lock (H), workspace studio (G).

Legend — Steps: actions from page load to first useful result (0 = result on load). Persist: ✓ = matches registry; ✗ = mismatch. Copy/Export: form or "none".

Cross-cutting facts that apply to many rows below:

- Shared `.yt-btn` is ~36px tall — below the 44px touch target used as this repo's own standard (Phase B). Noted only where it bites hardest.
- Shared `.yt-table` has no overflow wrapper; tables called out per tool.
- Several older tools persist via raw `localStorage` keys (`yt-*`) instead of the versioned `@yunedia/state` envelope: clock zones, timer, pomodoro settings, counter, metronome, measure, scoreboard, step-counter, gpa, latex, lunch-picker, fun games' best scores, workspace. Functionally fine, but no schema versioning / corruption handling.

## Category: time (apps/time, apps/schedule, apps/notes)

| Tool | App | Steps | Mobile | Errors | Persist | Copy/Export | Main gap vs group best |
|---|---|---|---|---|---|---|---|
| clock | time | 0 | World-clock table (4 cols) unwrapped, squeezes phones | n/a (no free input) | ✓ LS (raw `yt-world-clock`) | none | No copy/share of times; stopwatch has CSV+copy |
| timezone-converter | time | 0 | ok | Visible, specific ("valid date and time", role=alert) | ✓ none (lost on reload) | none | No persist or copy, while clock persists zones |
| timer | time | 1 preset / 5 manual | ok | Visible, specific (">0 duration") | ✓ LS (raw `yt-timers`) | none | Existing timer cannot be edited; delete + recreate |
| pomodoro | time | 1 | ok | Silent clamp — invalid durations coerced to ≥1, no message | ✓ LS (raw settings + state session) | none | No skip-phase button; interval progresses automatically |
| interval-timer | time | 1 | ok | Silent clamp to per-field minimums | ✓ LS (`@yunedia/state`) | none | Single config only; no named/savable presets |
| stopwatch | time | 1 | Lap table unwrapped | n/a; clipboard failure silently swallowed | ✓ LS (`@yunedia/state`, resumes running) | CSV download + copy w/ feedback (group best) | Laps cannot be deleted/annotated; Reset unconfirmed |
| calendar | time | 0 | Risk — 8-col table, day buttons minWidth 2.4rem, no scroll wrapper, cramped ~360px | n/a | ✓ none | none | No month/year jump; distant dates need many Prev clicks |
| date-difference | time | 0 | ok | Visible ("Enter two valid dates") | ✓ none | none | Reversed range hidden by `Math.abs`; no direction/swap (tz-converter has swap) |
| business-days | time | 0 | ok | Generic date error; malformed custom-holiday lines silently ignored | ✓ none (holidays lost on reload) | none | Holidays hardcoded to Japan 2026 only |
| age-calculator | time | 1 | ok | Best in group — distinct future-date vs invalid-date errors | ✓ none | none | Rich result (age, total days, next birthday) has no copy/share |
| schedule | schedule | ~5 create; name+clicks respond | Response table has overflowX (good); create rows + 150px mark buttons nowrap, tight | Visible, specific — per-field + API 400/404/429 mapped distinctly | ✓ server (name only in raw LS) | Share link w/ copy; no response export, no ICS | Created event cannot be edited or deleted; no .ics for chosen slot |
| memo | notes | 2 | ok (sidebar stacks) | Visible — import failure, storage unavailable; deletes via `window.confirm` | ✓ IDB (`lib/idb.ts`, debounced autosave) | .md download, JSON export/import; no plain copy | No pinning/tags; updated-at order only; substring search |
| list | notes | 4 | Item rows: checkbox + 3 small ↑/↓/× buttons; button-only reorder, no drag | Mostly silent — empty name/item blocked without message; storage error shown | ✓ IDB (component via `lib/idb.ts`) | none | Only notes tool with zero export/import (memo and counter both have it) |
| counter | notes | 1 | ok | Silent — invalid step ignored; storage error shown | ✓ LS (raw `yt-counters`, own loader, not `@yunedia/state`) | CSV history download; no copy | Delete has no confirm/undo (memo/list confirm); history silently capped at 200 |

## Category: qr-text (apps/qr-text, apps/visual)

| Tool | App | Steps | Mobile | Errors | Persist | Copy/Export | Main gap vs group best |
|---|---|---|---|---|---|---|---|
| qr-generator | qr-text | 1 (auto-generates, 200ms debounce) | ok | Generation error shown; URL/text never validated | ✓ SS (Wi-Fi password memory-only, correct) | PNG download, SVG download; no clipboard copy | No copy-to-clipboard, colours, logo, styling options |
| qr-scanner | qr-text | 2 | Video full-width; no torch/flip shortcut; camera switch only after start | Specific — permission, no-camera, decode, no-QR-in-image; file fallback exists | ✓ none | Copy result; open-link w/ safety warning | No torch, drag-drop/paste image, barcode formats, scan history |
| text-counter | qr-text | 1 (live) | ok | No error UI; target NaN silently coerced to 0 | ✓ SS (target not persisted) | Copy input text only | No stats export, file upload, reading-time, keyword density |
| text-transform | qr-text | 3+ (Apply click) | ok; flags field w-24 narrow | Visible, specific (regex/flags, role=alert) | ✓ SS (output memory-only) | Copy output, use-as-input, handoff link | Not live — Apply required, unlike counter/compare which auto-update |
| text-compare | qr-text | 2 (auto-diff, 300ms debounce) | ok (stacks below md) | Diff failure role=alert; both-empty silently empty | ✓ SS | Copy diff as +/− plaintext | No ignore case/whitespace, file upload, inline editing |
| translate | qr-text | 3 | ok | Visible failure + detail; unsupported/same-language as muted notes | ✓ SS (output memory-only) | Copy output only | Download guidance lacks exact size and cancel; only 13 English-centric pairs |
| paint | visual | 1 | Good touch (PointerEvents, capture, touchAction:none, scaled coords); 26px preset swatches tiny | Silent throughout — image/IDB/save failures swallowed | ✗ Registry says none; code uses IDB canvas+history + LS settings | PNG download; image import; no SVG/clipboard | Undo capped 30 memory / 20 persisted; no zoom, layers, text, fill |
| color-picker | visual | 0–1 | RGB/HSV rows nowrap may squeeze | Visible invalid-colour alert; blur silently reverts invalid | Partial LS — raw LS recents only; current colour not persisted | Copy HEX/RGB/HSL w/ feedback | No eyedropper, alpha channel, current-colour persistence |
| palette-generator | visual | 0–1 | ok (large swatch targets) | Invalid HEX via ColorField alert | ✓ none | Click swatch copies HEX; copy CSS vars/HEX list | No locking, random generation, saved palettes, file export |
| gradient-generator | visual | 0–1 | Remove-stop button tiny (4px×10px padding) | Invalid HEX via ColorField alert | ✓ none | Copy CSS only | Stop positions fixed evenly; no drag/percentage control; max 4 stops |
| contrast-checker | visual | 0–1 | ok | Invalid HEX alert; adjust outcomes reported specifically | ✓ none | none | No copy/export at all, unlike every sibling visual tool |

## Category: pdf-image (apps/media) + sharing map

| Tool | App | Steps | Mobile | Errors | Persist | Copy/Export | Main gap vs group best |
|---|---|---|---|---|---|---|---|
| pdf-tools | media | ~3 | ok; 6 tabs crowded, long filenames squeeze reorder buttons | Specific — 50MB cap, corrupt/password PDF named, range errors detailed | ✓ none (leave warning) | Single PDF download; PNG per page, one by one | No ZIP for multi-page PNG export — many manual downloads |
| image-tools | media | ~3 | ok; 44px buttons | Partial — decode error specific; oversized image has no cap/warning | Registry "none" outdated — explicit Save Work in IDB via `@yunedia/state` (by design) | Single PNG/JPG/WebP download | No crop or batch editing |
| image-ocr | media | ~3 | ok | Weak — one generic failure for corrupt file, network, engine alike | ✓ none (leave warning) | Copy text, .txt download | English/Japanese only; no batch, PDF input, layout/confidence output |
| background-remove | media | ~3 | ok | Weak — one generic error blames connection even for corrupt files | ✓ none (leave warning) | Transparent PNG download | No size/format precheck before heavy model download; single image only |
| closet | media | ~2 | Mostly ok; long form before grid | Specific — name required, photo unreadable, save/load/delete failures | ✓ IDB (`lib/closet-db.ts`) | none | No export/import/backup — browser-data loss destroys the whole wardrobe |
| map | map | ~2 view; ~4 save | Handled — 70vh map, sidebar stacks; pins only 20px | Mostly specific (search, location denied vs unavailable, save); IDB load fails silently | ✓ IDB (`lib/idb.ts`) | none | No directions, place editing, or export; no copy coordinates/share link |

## Category: dev (apps/dev)

Shared finding for all 21: every editor is a plain `<textarea class="yt-textarea yt-code">` — no line numbers, syntax highlighting, or error-position highlighting anywhere in the app; undo is native textarea undo only. Persistence is via `usePersistentState` (`@yunedia/state`, session backend unless noted) and matches the registry in every row.

| Tool | Steps | Mobile | Errors | Copy/Export | Main gap vs group best |
|---|---|---|---|---|---|
| json-formatter | Paste + click (not live) | ok | role=alert; raw `JSON.parse` message, position only inside text | CopyButton (output); no download | No line numbers/highlight/sample; no large-input guard |
| json-schema | 1 click (example preloaded) | ok | Best in set — AJV allErrors with instancePath + schemaPath; parse errors labelled schema vs data | none (no CopyButton import) | No copy/export, highlighting; no schema generation from data |
| data-convert | Pick formats + paste + Convert | ok | Prefix + raw parser message; no row/line position | CopyButton; no download | Has Load-sample (rare); still no highlight/line numbers |
| url-encode | Paste + mode + click | ok | Decode: generic message, no position of bad `%` escape | CopyButton; no download | No sample, live conversion, query-string breakdown |
| html-entities | Paste + mode + click | ok | Silent — invalid entities pass through unflagged | CopyButton; no download | No sample, live mode, entity lookup table, error handling |
| minify | Paste + language + click (async) | ok | Prefix + raw message; no line/column | CopyButton; no download | No download of minified file, beautify, sample |
| excel-to-html | Pick file → instant preview | ok (overflowX wrapper) | Prefix + raw XLSX read error | CopyButton (HTML); no download | Preview/copy capped at 500 rows (noted); no visible HTML textarea, no `<th>` option |
| unicode | Type → live table; click for escape output | ok (overflowX wrapper) | Silent — invalid unescape sequences unflagged | CopyButton (escaped output only) | Table capped at 200 chars (noted); escaped output not live |
| base64 | Paste + click; file encodes instantly | ok | Visible localized "Invalid Base64"; no character position | CopyButton ×2 + download decoded bytes (group best) | No live conversion/sample; 10MB file into textarea will jank |
| uuid | 1 click Generate | Mostly ok; validator input flex-basis 320px tight <360px | Generic "not valid format"; valid shows version/variant | CopyButton (bulk list only) | v4/v7 only; no v1/v3/v5, per-row copy, download |
| hash | Type/pick file + Compute | Risk — results table unwrapped (break-all mitigates) | Near-unreachable; empty input silently hashes empty string | CopyButton per algorithm | No HMAC/compare field; whole file in memory, no size limit |
| jwt | Paste + Decode | ok (`<pre>` overflowX, signature break-all) | Specific — "exactly 3 parts", which part is invalid | CopyButton header + payload; signature not copyable | No sample token, live decode, verification, coloured segments |
| regex-tester | 0 (defaults preloaded, live) | ok | Live raw SyntaxError; no position pointer | CopyButton = TSV of all matches | No replace mode, explanation, samples; caps noted (pattern 500, text 20,000) |
| cron-parser | 0 (default + live; 6 presets) | Risk — field/next-runs tables unwrapped | Best specificity — localized value/step/range/field errors with offending value | none | No human-readable summary sentence, copy/export, `@daily` aliases, timezone |
| markdown-preview | 0 (sample preloaded, live) | ok | Silent — malformed Markdown just renders | CopyButton copies sanitized HTML only | No code highlighting, line numbers, sync scroll, toolbar; no .md/.html download |
| mermaid-editor | Edit + click Render (not live) | ok (overflowX preview) | Prefix + raw Mermaid message; no line highlight | CopyButton (SVG) + SVG download | No live/debounced render, PNG export, zoom/pan |
| browser-info | 0 (auto on mount) | ok-ish (table unwrapped, break-all values) | n/a — per-row N/A | CopyButton "Copy all" TSV | No JSON export, refresh, connection/WebGL/permissions data |
| http-check | URL prefilled + Send | ok | Excellent explanatory failure card (CORS/DNS/mixed) but actual error discarded; bad URL silently coerced to https:// | none | No POST/headers/body/redirect chain/history; 20s timeout |
| ui-reference | 0 (type to filter, live) | Risk — tables unwrapped; 3-col CSS table wide on phones | n/a — explicit "no results" state | none (entries not copyable) | No code examples, MDN links; small fixed dataset |
| speed-test | 1 click (phases auto-run) | ok | Per-phase specific messages; no per-phase retry | none | No history/chart, server choice, shareable result |
| seo-tools | Paste HTML + Analyze (or Fetch mode) | Highest risk — checklist table unwrapped, nowrap cells; SERP card maxWidth 640px | Specific for empty HTML/invalid URL; fetch failure generic, HTTP status swallowed | none | No report copy/download, sample HTML; large HTML in plain 10-row textarea |

## Category: ai (apps/ai)

Shared findings: all 10 match registry storage "none" (inputs never persisted; models live only in `transformers-cache`). Pricing data in `api-cost` / `model-compare` shows "Prices as of 2026-11-16" with source links (`PRICES_AS_OF` in `apps/ai/src/lib/pricing.ts`) — freshness display is the group benchmark. **No inference or download cancel exists anywhere** — busy buttons only disable; progress is per-file text lines, no aggregate %. `ModelEnvironment.tsx` shows measured download size/date, WebGPU/WASM support, storage estimate, and a delete-cache button, but passively — it never gates a run.

| Tool | Steps | Mobile | Errors | Copy/Export | Main gap vs group best |
|---|---|---|---|---|---|
| token-counter | Pick model + paste (live) | ok | Tokenizer load failure silent — "Loading…" persists after one auto-retry | none | No load-error/retry guidance; no copy of counts |
| api-cost | 0 (defaults give instant cost) | ok | Invalid/negative silently coerced to 0; cached silently clamped | none | No scenario export |
| model-compare | 0 (table instant; tick ≤3) | Risk — 7-col table needs horizontal scroll; tiny checkboxes | >3 selection shows specific error | none | No CSV/copy export of the table |
| vram-calculator | 0 (8B preset prefilled) | ok | Invalid/negative silently fallback; >80GB gives specific multi-GPU guidance | none | No export/shareable configuration |
| prompt-diff | Paste 2 texts (live diff) | ok | None surfaced; one-sided input diffs despite "both fields" hint | none | No copy/download of unified diff; no swap/clear |
| image-classification | Pick image + Classify (first run downloads ~88MB ViT) | ok | Generic "Something went wrong: \<raw message\>"; no unsupported-browser guidance | none | No cancel; no aggregate progress |
| summarize | Paste + options + Summarize | ok | Empty run: specific "at least a few sentences" | none | Extractive frequency scoring only, no model (disclosed in UI); no copy/export of summary |
| ai-transcription | Pick model/language + upload or record + Transcribe | ok | Mic-denied and no-audio specific; model/decode failures generic raw message | Copy + .txt download (group best) | No cancel for long jobs; .txt has no timestamps, no SRT/VTT; imports ModelEnvironment/ModelDownloadSize but never renders them |
| text-similarity | Type 2 texts (live) | ok | None; empty shows hint; >5,000-char Levenshtein truncation disclosed | none | No export; lexical only, no shared-token highlighting |
| semantic-search | Paste 2–20 docs + query + Search | ok | Specific doc-count/empty-query errors; model failure generic | none | Steep first run — no one-click sample corpus; no cancel/export |

## Category: audio-sensors (apps/sensors)

| Tool | App steps | Mobile | Errors | Persist | Copy/Export | Main gap vs group best |
|---|---|---|---|---|---|---|
| audio-recorder | 1 click + mic prompt | ok | Excellent — unsupported/denied/IDB failures specific, role=alert, recovery advice (group best) | ✓ IDB (`lib/idb.ts`) | Play, download, delete w/ confirm per recording | No rename or share |
| text-to-speech | Type + 1 click | ok | Unsupported shown; `utterance.onerror` silently resets to idle | ✓ none | none (n/a playback) | Worst error handling in group — synthesis failure / empty voice list invisible |
| audio-transcription | 1 click + mic prompt | ok | Excellent — unsupported panel, denied specific, error code included | ✓ none (audio never stored) | Copy w/ feedback, .txt download, clear | No file-upload transcription; Chrome-only recognition, audio goes to Google (disclosed?) — verify disclosure text |
| volume-meter | 1 click + mic prompt | ok | Good — unsupported/denied specific w/ recovery advice | ✓ none | none (n/a live meter) | No level history/log export |
| frequency-analyzer | Mic: 1 click; File: 2 steps | ok (canvas width:100%) | Denied/decode specific; unsupported lacks browser guidance; no getUserMedia pre-check — missing mic misreported as permission denied | ✓ none | none | Dominant frequency/note cannot be copied or saved |
| tone-generator | 1 click (440Hz default) | ok | Web Audio unsupported only | ✓ none (settings reset each visit) | none (n/a) | Thinnest feature set — no presets, duration timer, sweep, WAV download |
| metronome | 1 click (100 BPM default) | ok | Web Audio unsupported only | ✓ LS (raw `yt-metronome`, not `@yunedia/state`) | none (n/a) | No volume control or count-in |
| sound-effects | 1 click per tile | ok | Web Audio unsupported only; playback failures silent | ✓ none (volume not remembered) | none | Effects are synthesized in code (`lib/effects.ts`) but cannot be downloaded; no stop-all |
| compass | 1 click (+iOS permission) | ok (phone-first) | Good — denied specific; no-sensor card after 2s w/ explanation | ✓ none | none (n/a) | Unsupported message bare — no alternative browser/device guidance, unlike recorder |
| measure | 0 (ruler on load) | Pointer events + touchAction:none good; calibration box maxWidth distorts card ratio | n/a; uncalibrated state labelled approximate, mm withheld until calibrated | ✓ LS (raw `yt-measure-pxmm`, shared with vision-check) | none | Accuracy depends entirely on physical-card calibration; no numeric calibration input |
| step-counter | 1 click (+iOS permission) | ok | Excellent — denied specific; no-data after 2.5s explains desktop has no accelerometer | ✓ LS (raw daily key; step-length not saved) | none | Page must stay open/unlocked; daily total/distance not exportable |
| scoreboard | Type name + Add per player; tap steppers | ok; score buttons smallish, 6px gaps | n/a; empty-name Add disabled, max-players note shown | ✓ LS (raw `yt-scoreboard`) | none | Remove player and Reset-all are instant — no confirm/undo, accidental loss |
| vision-check | 6+ answers per test | ok (plates min(320px,90vw)) | n/a; uncalibrated acuity warned but test still allowed | ✓ none for results (correct by design) | none | Longest flow in group; results (X/6, ≈20/x) cannot be copied; no per-eye test, no mid-test restart |
| health-calculators | 0 (defaults show BMI instantly) | ok | Partial — age out-of-range specific; invalid height/weight silently show "—" unexplained | ✓ none (correct by design) | none | Disclaimer exemplary (not medical advice, formula limits) but silent invalid-input gap undermines clarity; results not copyable |

## Category: study (apps/study)

| Tool | Steps | Mobile | Errors | Persist | Copy/Export | Main gap vs group best |
|---|---|---|---|---|---|---|
| gpa-calculator | 0 (prefilled, live) | ok | Invalid/negative credits ignored, generic alert, not per-row | ✓ LS (raw `yt-gpa-calculator`) | none | No result copy, formula/steps, target-GPA solver |
| credit-manager | Add category, then courses | Course table unwrapped — 5 cols squeeze/overflow on small screens | Empty name specific; non-numeric credits silently coerced to 0 | ✓ IDB (`yunedia-study` via lib) | none | No export/backup, course editing, progress summary |
| latex-editor | 0 (prefilled formula, live) | ok (preview overflow-x) | Specific KaTeX parse message, role=alert (group best) | ✓ LS (raw `yt-latex-editor`) | none | No copy-LaTeX, PNG/SVG export despite palette + examples |
| flashcards | Many if empty (deck → edit → cards → study) | ok; forecast date/count only in hover `title` (touch-invisible) | Name/card-required, import error + skipped count, IDB errors specific | ✓ IDB | CSV export + import | SRS (SM-2) and stats verified present; no card editing or Anki export; forecast hidden in hover title |
| math-problems | 1 click Generate | ok | n/a (no free input) | ✓ none (set lost on reload) | none | No print/download worksheet; steps bundled with answers only |
| arithmetic-practice | 1 click Start, Enter per problem | ok | Empty/NaN answer silently ignored; wrong answer reveals correct one | ✓ none (score session-only) | none | No difficulty/range settings, history, persistent best score |
| bibliography | ~3 fields (live) | ok | Partial input → specific alert; year format unvalidated | ✓ none | Copy (plain text only) | Copy loses italics; no multi-entry list, DOI/ISBN autofill |
| doi-lookup | Paste DOI + submit | ok | Distinct invalid-DOI / 404 / fetch-failed messages (group best) | ✓ none | Copy citation (APA only) | No BibTeX/MLA/Chicago, unlike bibliography's styles |
| circuit-calculator | 0 most tabs (Ohm: exactly 2 of V/I/R/P) | ok | Ohm/LED specific; divider/RC generic; invalid resistor silently filtered | ✓ none | none | No formulas (V=IR, divider, τ=RC) or worked steps anywhere |
| statistics | Paste data (live); regression separate tab | ok | Invalid tokens listed by value; bad-line count shown | ✓ none | none | No copy/export, formulas, regression chart |
| matrix | 0 (prefilled 2×2, live) | Worst in group — 64px cells, nowrap rows, 5×5 ≈336px + padding, no overflow wrapper | Invalid cells → 0 with warning; singular/dimension errors specific | ✓ none | none | No copy, paste-matrix input, worked steps for det/inverse |
| base-converter | 0 (prefilled 255, live) | ok (break-all results) | Specific localized invalid-digit error | ✓ none | Copy result w/ feedback | No positional-expansion steps; integers only |
| truth-table | 0 (prefilled, Generate to change) | ok (overflow-x wrapper) | Specific localized parse error | ✓ none | none | No intermediate subformula columns; no copy |
| set-operations | 0 (prefilled, live) | Risk — full-width table, long mono results no wrap/break | None possible; duplicates silently deduped | ✓ none | none | No Venn diagram, copy, worked example beyond defaults |
| probability | 0 per tab | Mostly ok; counting/dice rows lack flex-wrap | Counting/binomial/dice specific; normal a>b silently yields negative probability | ✓ none | none | No formulas (nCr/nPr/binomial), no normal-curve graph, no copy |
| function-graph | 0 (prefilled, Redraw click to change) | Risk — canvas fixed 720×460 in overflow-x, squashed by max-width:100% | Specific first parse error + range error; undefined points silently gapped | ✓ none | none | No PNG download, cursor trace/coordinates, real zoom |

## Category: finance (apps/calc, apps/finance)

Shared finding: all 10 calc tools live-compute from prefilled defaults and **none has any copy or download** — the single largest group-wide gap. All match registry persistence (session via `usePersistentState`) except calculator (see row).

| Tool | App | Steps | Mobile | Errors | Persist | Copy/Export | Main gap |
|---|---|---|---|---|---|---|---|
| calculator | calc | Type expr + "=" / Enter | ok | Div-zero/syntax specific, role=alert; empty "=" silent no-op | Partial — expr via session state; history (50) in raw LS `yt-calc-history` (registry LS ✓ overall) | none | No copy of result/history |
| scientific-calculator | calc | Type/paste or tap example + Evaluate | ok | Invalid/div-zero specific, result cleared; empty run silent | ✓ SS | none | No history (basic calculator has 50-entry history), no copy |
| percentage | calc | 0 (3 modes live) | ok | Div-zero specific (B/C); empty → silent "—"; negatives unflagged | ✓ SS | none | No copy; empty-field behaviour unexplained |
| discount | calc | 0 (live breakdown) | ok | Price<0 / % outside 0–100 specific; negative tax rate silently ignored | ✓ SS | none | Group-best breakdown table, but no copy/export of it |
| tax-calculator | calc | 0 (live) | ok | Negative amount specific only if non-empty; empty amount/rate → result silently vanishes | ✓ SS | none | Only 10%/8%/custom presets; silent-empty worse than discount's explicit errors |
| split-bill | calc | 0 (live) | ok | People 0/non-integer, total<0 specific (non-empty only); empty silent | ✓ SS | none | Result is typically shared with diners — yet no per-person copy/share; no tip, named/uneven splits |
| unit-converter | calc | 0 (live + factor note) | ok | Empty/non-finite → result silently disappears; conversion exceptions localized | ✓ SS | none | No copy, all-units table, or favourites |
| compound-interest | calc | 0 (live + yearly table ≤50 rows) | Table risk — 4-col yearly table unwrapped | Per-field specific (non-empty only); empty silent | ✓ SS | none | No chart; yearly table not exportable as CSV |
| mortgage | calc | 0 (live + yearly summary + extra-payment savings) | Table risk — yearly table unwrapped | Per-field specific (non-empty only); empty silent | ✓ SS | none | Best calc depth, but no amortization CSV/copy |
| fire-simulator | calc | 0 (live + projection table) | Table risk — projection up to 61 rows unwrapped, longest page in group | Per-field specific; unreachable target handled explicitly | ✓ SS | none | No chart, inflation/withdrawal-rate inputs |
| asset-tracker | finance | ~3 | ok | Specific — name/amount, storage failure, validated import errors | ✓ IDB (`yunedia-finance`); currency in LS | JSON export + replace-all import; no CSV | No history/snapshots over time |
| market-charts | finance | — | — | — | Registry: api / none | — | BLOCKED — no licensed redistributable market data (docs/BLOCKED.md); portal placeholder only, no component |
| real-estate-stats | finance | — | — | — | Registry: api / none | — | BLOCKED — MLIT reinfolib API key requires operator's own registration; no component |

## Category: fun (apps/fun)

| Tool | Steps | Mobile | Errors | Persist | Copy/Export | Main gap vs group best |
|---|---|---|---|---|---|---|
| random-number | 1 click (defaults prefilled) | ok | Exemplary — count 1–100, min<max, unique>range each specific, role=alert (group benchmark) | ✓ none | Copy results w/ success/failure feedback | Only lacks history |
| dice | 1 click (2d6 default) | ok | None possible (constrained selects) | ✓ none (history in-memory) | none | History/total not copyable, unlike random-number |
| coin-flip | 1 click | ok | None possible | ✓ none (stats reset on reload) | none | Stats vanish on reload; no multi-flip |
| roulette | 1 click (entries prefilled) | Minor — canvas fixed 360px, scales via wrapper | <2 or >24 entries specific; duplicates/empty lines silently filtered | ✓ none (entries/history in-memory) | none | Entries lost on reload (lunch-picker persists); no remove-winner |
| lunch-picker | Worst in group — first visit empty: type + Add per candidate, then Pick | ok | Pick with 0 candidates specific; empty add silently ignored; duplicates allowed silently | ✓ LS (raw `yt-lunch-candidates`) | none | No preset starter candidates (roulette starts prefilled); no copy/share |
| team-splitter | Paste names + Split | ok | Specific — <2 names, teams out of range, size<1 | ✓ none (re-paste every visit) | Copy all teams w/ feedback | Names not persisted, unlike lunch-picker |
| order-picker | Type ≥2 items + Shuffle | ok | <2 items specific, role=alert | ✓ none | Copy order w/ feedback | Thinnest tool — no persist, history, reshuffle count |
| math-game | Start → answer + Enter × rounds (60s) | ok | Empty/non-numeric answer silently ignored (NaN return) | ✓ LS (raw best score per difficulty) | none | Score not shareable; silent empty-answer vs random-number's explicit errors |
| memory-game | 0 (board auto-dealt) | ok (6×5 cells ~50px on phones) | None possible | ✓ LS (raw best moves) | none | In-progress game lost on reload; no pause/resume or share |
| puzzle-game | 0 (auto-dealt) | ok (tap works; arrow keys desktop-only) | None possible | ✓ LS (raw best seconds) | none | No drag/swipe moves, board persist, or share |
| card-game | 0 (auto-starts) | Minor — two 110px cards + 2rem gap tight at 320px | None possible | ✓ LS (raw best streak) | none | No probability hint (remaining higher/lower counts); no share |
| fortune | 1 click | ok | n/a | ✓ none | none | Entertainment-only by design; nothing material |

## Category: sharing (apps/share, apps/portal)

| Tool | App | Steps | Mobile | Errors | Persist | Copy/Export | Main gap vs group best |
|---|---|---|---|---|---|---|---|
| file-share | share | ~5 host (create, copy link, wait, pick, Send) | ok | Specific — expired/host-missing/rate-limit/server; no preflight for oversized file | ✓ none (WebRTC memory only) | Copy room link; download received file one at a time | Single file only; no folder/multi-send or resume; ~1GB memory ceiling |
| chat | share | ~3 host (name, TTL, Create) | ok | Specific — name required, expired/rate/server; **disconnected Send silently no-ops** | ✓ server (last 100 msgs, deleted at expiry) | Copy invite link only | No transcript export/search; conversation vanishes at expiry |
| camera-share | share | ~3 host (TTL, Start, allow) | ok | Specific unsupported/expired/host-missing; **any getUserMedia failure reported as "denied"** | ✓ none | Copy share link only | Video-only (`getUserMedia({video:true})`) — no mic/audio, snapshot, recording |
| location-share | share | ~3 host (TTL, Start, allow) | ok (OSM iframe 100%×340px) | Best in group — denied vs unavailable distinguished + expired/rate/server | ✓ none | Copy link; Open-in-OSM/Map links | Static OSM embed iframe — no trail/history or interactive Leaflet like map |
| live-directory | share | — | — | — | Registry: api / none | — | BLOCKED — no platform API chosen/approved; no component |
| trend | share | — | — | — | Registry: api / none | — | BLOCKED — trend APIs restricted/paid; no component |
| workspace | portal | 0 (favourites/recents/memo/todos immediate); Studio: add input + steps + Run | ok; todo row `flexWrap:nowrap` squeezes narrow screens; Studio reorder via ↑/↓ buttons (touch-friendly) | Studio per-row/input errors role=alert, incompatible steps block Run — **but invalid workflow-import JSON silently swallowed**; empty todo silently ignored | ✓ LS (raw `yt-workspace-*` keys; Studio workflows in engine LS; inputs deliberately never persisted) | Studio: per-artifact copy + download, workflow export/import JSON; Workspace itself: none | Workspace has no export/import backup for memo/todos/favourites, unlike Studio it hosts |

## Registry-vs-implementation persistence mismatches

1. **paint** — registry declares `none`; code persists canvas + history to IndexedDB and settings via `saveState` (localStorage). Registry row should be corrected to reflect reality (or the declaration documented as intentional). Found by direct code read, `apps/visual/src/components/Paint.tsx`.
2. **image-tools** — registry declares `none`; the explicit Save Work / Restore feature (Phase B, user-triggered only) stores the source blob + settings in IndexedDB. Defensible design, but the registry declaration does not describe it.
3. **calculator** — registry declares localStorage; the expression itself is session-persisted and only the 50-entry history is in localStorage. Minor, worth a registry note.
4. Raw-key persistence (no `@yunedia/state` envelope, no schema version): clock zones, timer, pomodoro settings, counter, metronome, measure, scoreboard, gpa, latex, lunch-picker, workspace, fun games. Not user-visible today; a future schema change has no migration path for these.

---

## Prioritized fix list (max 15, by user impact)

Excludes everything already fixed in Phases A/B/D/G/H as instructed.

1. **AI model tools + translate — no inference/download cancel** (image-classification, ai-transcription, semantic-search, translate). Problem: first-run downloads of tens of MB and long inferences can only be abandoned by leaving the page; progress is per-file text with no aggregate %. Fix: run inference in a Web Worker (or keep pipeline refs) with an explicit Cancel button that terminates the worker / aborts the load, plus aggregate progress %. Size: L.
2. **Dev tools — shared editor quality** (all 21, worst: json-formatter, seo-tools, markdown-preview, mermaid-editor). Problem: plain textareas everywhere — no line numbers, syntax highlighting, or error-position highlighting; JSON errors surface only as raw parser text. Fix: one shared lightweight editor component (line-number gutter + error line highlight from parsed position + optional CodeMirror-style highlighting for JSON/HTML/Markdown), adopted by the text-input tools. Size: L.
3. **Calc group — zero copy/export in all 10 tools**. Problem: results people most want to share (split-bill per-person amounts, mortgage/compound yearly tables) cannot be copied or downloaded at all. Fix: add the shared CopyButton to every result display and CSV download for the three table tools (compound-interest, mortgage, fire-simulator). Size: M.
4. **Shared touch targets — `.yt-btn` ≈36px tall platform-wide** (`packages/ui/src/global.css`). Problem: below the 44px standard the repo itself applied in Phase B; affects every app, worst on dense tools (list ↑/↓/×, scoreboard steppers, paint 26px swatches, gradient remove-stop). Fix: raise base button min-height to 44px (compact variant only where density is essential, min 40px), enlarge the named micro-buttons. Size: S.
5. **Closet + Workspace — no backup for user-owned data**. Problem: closet (IDB wardrobe) and portal workspace (memo/todos/favourites in LS) have no export/import; browser-data loss is total and unrecoverable, while sibling tools (memo, asset-tracker, Studio) already have JSON export/import. Fix: reuse the existing export/import pattern in both. Size: M.
6. **PDF tools — multi-page PNG export is one download per page**. Problem: images→PDF works in bulk but PDF→PNG forces N manual downloads. Fix: bundle page PNGs (and multi-file results) into a ZIP via a lightweight zip writer (e.g. fflate, lazy-loaded). Size: M.
7. **QR scanner — capture robustness**. Problem: no torch toggle, no camera flip before start, no drag-drop/paste of images, no scan history; mobile scanning in poor light is the common failure case. Fix: torch/flip controls where `MediaTrackCapabilities` allows, paste/drop image decode via the existing file path, in-memory scan history list with copy. Size: M.
8. **Sensor/share error-state accuracy pass**. Problem: text-to-speech swallows synthesis errors entirely; frequency-analyzer reports a missing microphone as "permission denied"; camera-share reports every getUserMedia failure as denial; chat's Send silently no-ops while disconnected. Fix: per-tool error mapping (NotFoundError vs NotAllowedError vs generic), a visible TTS error state, and a disabled-with-reason Send button in chat. Size: M.
9. **Study tables on mobile — matrix and credit-manager**. Problem: matrix 5×5 grid (≈336px + padding, nowrap, no overflow wrapper) overflows small phones; credit-manager's 5-column course table squeezes. Fix: wrap both in overflow-x containers and shrink matrix cells on small screens (48px), matching truth-table's existing wrapper pattern. Size: S.
10. **Schedule — created events are immutable, no calendar export**. Problem: a typo in a slot means creating a whole new event and re-sharing the link; the decided slot cannot be added to a calendar. Fix: host-token-based edit/delete of slots and title, plus an .ics download for the confirmed slot. Size: M.
11. **Study calculators — no formulas, steps, or result copy** (circuit-calculator, probability, statistics, truth-table). Problem: learning tools that show only answers; H5 asks for formula/途中計算 display. Fix: formula + substituted-values line under each result (the data is already computed), and CopyButton on result blocks. Size: M.
12. **Map — saved places are read-only and trapped**. Problem: no place editing, no coordinate copy / share link / export, and IndexedDB load failure is silent (empty list looks like data loss). Fix: edit name/note inline, copy-coords + JSON export buttons, visible load-error state with retry. Size: M.
13. **Paint — silent failures + registry correction**. Problem: image-open, IDB save, and restore failures are all swallowed, so users can lose a drawing believing it was saved; the registry also misdeclares its storage as "none". Fix: surface save/restore errors with the group's standard error banner, show a "saved" timestamp, and correct the registry row to indexedDB. Size: S.
14. **Health calculators — invalid input silently shows "—"**. Problem: out-of-range height/weight produces an unexplained blank in a health context where clarity is the product's stated value; age errors are specific, body metrics are not. Fix: per-field range errors mirroring the existing age validation, in all 12 locales. Size: S.
15. **Silent-failure cleanup bundle**. Problem: workspace Studio swallows invalid workflow-import JSON (user thinks the import worked); token-counter leaves "Loading…" forever after a tokenizer failure; list blocks empty names/items with no message. Fix: visible error on import parse failure, tokenizer error state with retry button, inline hint text in list. Size: S.

---

## Accessibility sweep (Phase I3)

Scope: `packages/ui/src/BaseLayout.astro`, `packages/ui/src/global.css`, and 5 representative components (CommandPalette, Stopwatch, Paint, MapApp, QrScanner), plus spot checks (Closet, ImageClassification, calc tools). Defects are listed, not fixed.

### What is already sound

- Global `:focus-visible { outline: 2px solid var(--yt-accent); outline-offset: 2px }` (`global.css:100-103`).
- Skip link present and correctly revealed on focus (`.yt-skip-link`, `global.css:110-124`).
- Form controls keep a visible focus state: `.yt-input/.yt-select/.yt-textarea:focus` swaps border to `--yt-accent` plus a 3px ring shadow (`global.css:444-450`) — the `outline: none` there is compensated.
- `<html lang={localeTag} dir="rtl">` for Arabic (`BaseLayout.astro:34`).
- Header icon controls carry `aria-label` (search, language, theme — `BaseLayout.astro:98,110,120`); nav landmarks labelled.
- Result regions use `aria-live="polite"` in 33 component files (calc tools are exemplary).
- Images carry `alt` (Closet uses the item name; ImageClassification preview labelled); Paint's canvas has `role="img"` + `aria-label` (`Paint.tsx:659-660`); QrScanner's mode tabs use `role="tablist"` + `aria-selected`.

### Concrete defects

1. **Command palette input has no visible focus indicator.** `.yt-palette-input:focus { outline: none }` (`global.css:671-673`) with no replacement ring and no `:focus-within` style on `.yt-palette` — unlike the form controls above, nothing compensates. Keyboard users tabbing into the palette see only a text caret.
2. **Dark theme never redefines `--yt-danger` / `--yt-success`.** The dark token block (`global.css:31-41`) overrides bg/surface/text/accent but not danger/success, so light-theme `#dc2626` and `#15803d` render on `#0e0f14`: ≈3.9:1 and ≈3.3:1 respectively — below WCAG AA 4.5:1 for the normal-size error/success text these tokens colour (stopwatch Stop button, error banners, timer done states).
3. **`prefers-reduced-motion` is half-implemented.** The media query (`global.css:530-533`) only shortens `animation-duration`; transitions (brand-mark rotate/scale on hover, button transforms, `yt-rise`) still run for users who requested reduced motion.
4. **No `::placeholder` styling anywhere.** Placeholder text is the only guidance in several tools (e.g. json-formatter has a placeholder instead of a sample); browser-default placeholder grey is typically ~2.3–3:1, below AA, and differs per browser/theme.
5. **Stopwatch results are not announced.** `Stopwatch.tsx` has zero `aria-live`/`role="timer"` (grep: 0) — the running display and newly added laps are invisible to screen-reader users, while sibling calc tools announce results. The buttons themselves are fine (visible text labels + `aria-keyshortcuts`).
6. **Paint canvas is pointer-only and not focusable.** The canvas (`Paint.tsx:655-661`) has `role="img"` + label but no `tabIndex` and no keyboard drawing path or explanatory note — keyboard users encounter a labelled image they cannot interact with, with no indication that drawing requires a pointer.
7. **Sub-44px interactive targets beyond `.yt-btn`.** Paint colour preset swatches are 26px; gradient-generator's remove-stop button has 4px×10px padding; list reorder/delete buttons and scoreboard steppers are compact `.yt-btn`s with 6px gaps. WCAG 2.2 AA target-size minimum (24px, 2.5.8) is met, but these fall short of the 44px standard applied elsewhere in this repo and are error-prone on touch.
8. **Map pins are 20px targets** (`MapApp.tsx` saved/search markers) with no enlarged hit area — hard to tap precisely on mobile, and keyboard interaction depends entirely on Leaflet defaults.

### Contrast notes (shared tokens, computed)

- Light: `--yt-text` #14161c on #ffffff ≈ 15.9:1; `--yt-text-soft` #5b6472 on #ffffff ≈ 5.9:1, on `--yt-bg-soft` #f4f5fa ≈ 5.5:1 — pass AA.
- Light accent text `--yt-accent` #4f46e5 on white ≈ 6.3:1; on `--yt-accent-soft` #eef0fe ≈ 5.7:1 — pass AA.
- Light `--yt-danger` #dc2626 on white ≈ 4.8:1 and `--yt-success` #15803d ≈ 4.9:1 — pass AA for normal text, with little margin.
- Dark: `--yt-text-soft` #9aa3b2 on #0e0f14 ≈ 7.5:1 — pass. Dark danger/success are the exception (defect 2 above).
- The input focus ring shadow alone (`--yt-accent-soft` #eef0fe on white ≈ 1.1:1) would fail non-text contrast, but the simultaneous border-colour change to `--yt-accent` carries the indicator — acceptable, worth preserving if the ring is ever restyled.
