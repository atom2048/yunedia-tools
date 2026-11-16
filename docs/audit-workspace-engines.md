# Audit — Workspace Engines (Phase G)

Read-only audit for Phase G (executable Workspace). Date: 2026-11-16.
Scope: the processing logic behind the 5 guide workflows on
`/workspace`, the pure packages that already exist, heavy-library
loading, the current Workspace page, and the origin/dependency
constraints that decide where an engine layer can live.

Method: source inspection only. No files were changed, no build or
browser run was performed for this audit. Bundle figures are quoted
from `docs/PERFORMANCE.md` (Phase C baseline, measured
2026-11-16 14:06–14:20 JST, local `dist` + production curl) and are
flagged where the code has since diverged from that document.

## 0. Verdict in one page

- The text and data workflows (3 and 5) are already mostly engine-
  ready: their logic lives in pure packages (`@yunedia/core-text`,
  `@yunedia/core-dev`) and the components are thin wrappers.
- The media workflows (1 and 2) have **no shared library at all**.
  Every operation is a closure inside a React panel component in
  `apps/media`, coupled to `useState`, canvas refs, object URLs and
  direct downloads. Only `apps/media/src/lib/files.ts` (page ranges,
  download, byte formatting) is UI-free.
- The audio workflow (4) is split: Whisper transcription and
  extractive summarization both exist, but each is private to its
  component file in `apps/ai`, and they have never been connected.
  Summarization is **not** a Transformers model — it is a small
  frequency-based extractive algorithm in `Summarize.tsx`.
- Three steps required by the Phase G goal **do not exist anywhere**
  in the codebase: image **crop**, **JSON Schema generation from
  data** (the schema tool only validates), and a **workflow runner**
  (no step registry, no artifact store, no cancellation, no caching).
- The portal app (`tools.yunedia.com`) currently depends on none of
  the processing libraries. See §7 for the exact dependency facts;
  they force the engine into shared `packages/*` plus new portal
  dependencies, loaded lazily from the Workspace island only.

UI-coupling scale used below:

| Level | Meaning |
|---|---|
| L0 | Pure package function, no DOM/React, testable in Vitest today |
| L1 | UI-free module inside one app (`apps/*/src/lib/`), browser APIs only |
| L2 | Pure-ish function defined inside a component file; extractable verbatim |
| L3 | Logic embedded in a React component: reads/writes state, refs, object URLs, triggers downloads |
| L4 | Bound to a specific origin's storage (IndexedDB/localStorage of one subdomain) |

---

## 1. Packages that already exist — the natural engine base

All packages are pnpm-workspace packages whose `exports` point at
TypeScript source (`./src/index.ts`); consumers compile them at build
time. There is no runtime code sharing between apps.

### 1.1 `@yunedia/core-text` — `packages/core-text/src/index.ts` (253 lines, L0)

Header comment states the design intent: "Pure functions, no DOM
access, so the same code runs in the browser, in Web Workers and in
tests."

| Export | Signature |
|---|---|
| `TextCounts` | interface: `characters, charactersNoWhitespace, codePoints, words, lines, sentences, paragraphs, bytes, reportCharacters` |
| `countText(text)` | `(string) => TextCounts` — grapheme/word/sentence via `Intl.Segmenter` |
| `replaceLiteral(text, search, replacement)` | `=> { result, count }` |
| `replaceRegex(text, pattern, flags, replacement)` | `=> { result, count }`; pattern length capped at 500 |
| `removeWhitespace(text, mode)` | mode: `"all" \| "trim-lines" \| "collapse"` |
| `dedupeLines(text)` | `=> { result, removed }` |
| `removeEmptyLines(text)` | `=> string` |
| `sortLines(text, order, locale?)` | `Intl.Collator` numeric sort |
| `convertCase(text, mode)` | mode: `"upper" \| "lower" \| "title" \| "sentence"` |
| `convertWidth(text, mode)` | mode: `"half" \| "full"` (NFKC building blocks) |
| `DiffLine` | `{ type: "same" \| "added" \| "removed", text }` |
| `diffLines(a, b, maxLines = 5000)` | LCS line diff; throws over the cap |
| `diffChars(a, b)` | LCS char diff; degrades to whole-line add/remove when `m*n > 1_000_000` |

Consumers today: `apps/qr-text` (TextCounter/TextCompare/
TextTransform), `apps/notes` (MemoApp counts). **Not** a dependency
of `apps/portal` or `apps/dev`.

### 1.2 `@yunedia/core-dev` — `packages/core-dev/src/index.ts` (371 lines) + `cron.ts` (L0)

| Export | Notes |
|---|---|
| `checkJson(text)` | `=> { valid: boolean, error?: string }` |
| `formatJson(text, indent = 2)` | `JSON.parse` + `stringify` |
| `minifyJson(text)` | |
| `sortJsonKeys(text, indent = 2)` | recursive key sort, arrays keep order |
| `jsonToCsv(value)` | array-of-objects or single value; header = union of keys; CRLF line endings; nested objects `JSON.stringify`-ed into a cell |
| `csvToJson(text)` | `=> Record<string, string>[]`; first row is the header |
| `parseCsvRows(text)` | `=> string[][]`; quote-aware CSV parser |
| `bytesToBase64(bytes, urlSafe?)`, `base64ToBytes(text)` | hand-rolled, no `atob` dependency |
| `encodeBase64Text(text, urlSafe?)`, `decodeBase64Text(text)` | UTF-8 safe |
| `encodeHtmlEntities(text, mode)`, `decodeHtmlEntities(text)` | modes `"minimal" \| "named" \| "numeric"` |
| `escapeUnicode(text, style)`, `unescapeUnicode(text)`, `codePointInfo(text)` | |
| `isValidUuid(text)`, `parseUuid(text)`, `generateUuidV4(random)`, `generateUuidV7(random, nowMs)` | random source is injected — engine-friendly |
| `decodeJwt(token)` | decode only, no signature verification |
| `minifyCss(css)`, `minifyHtml(html)` | conservative, semantics-preserving |
| `parseCron(expr)`, `nextRuns(expr, from, count)`, `describeCron(expr)` | from `cron.ts`, re-exported |

Consumer today: `apps/dev` only. **Not** a dependency of
`apps/portal`.

### 1.3 Other pure packages (not on the 5 workflow paths, listed for completeness)

- `@yunedia/core-math` (`packages/core-math/src/index.ts`, depends on
  `decimal.js`): `percentOf`, `whatPercent`, `percentChange`,
  `applyDiscounts`, `addTax`, `removeTax`, `splitBill`,
  `compoundInterest`, `unitCategories` + `convertUnit`,
  `evaluateExpression`, `formatNumber`, `monthlyLoanPayment`,
  `amortizationSchedule`, `fireProjection`.
- `@yunedia/core-color` (`packages/core-color/src/index.ts`):
  `hexToRgb`, `rgbToHex`, `rgbToHsl`, `hslToRgb`, `rgbToHsv`,
  `hsvToRgb`, `parseColor`, `formatRgb`, `formatHsl`,
  `relativeLuminance`, `contrastRatio`, `wcagCheck`,
  `generatePalette`, `gradientStops`, `cssGradient`.
- `@yunedia/core-time` (`packages/core-time/src/index.ts`):
  `parseISODate`, `toISODate`, `addDays`, `daysBetween`,
  `addMonthsClamped`, `dateDifference`, `isWeekend`, `isBusinessDay`,
  `countBusinessDays`, `addBusinessDays`, `calculateAge`,
  `remainingMs`, `splitDuration`, `formatHMS`, `convertTimeZone`,
  `zoneOffsetMs`, `listTimeZones`.
- `@yunedia/core-study` (`packages/core-study/src/index.ts`):
  `descriptiveStats`, `linearRegression`, matrix ops (`matrixAdd`,
  `matrixMultiply`, `matrixTranspose`, `matrixScalar`, `determinant`,
  `matrixInverse`), `evaluateLogic`, set ops, `factorial`,
  `permutations`, `combinations`, `binomialPmf`, `binomialCdf`,
  `normalCdf`, `diceDistribution`, circuit helpers (`ohmsLaw`,
  `resistorsSeries/Parallel`, `voltageDivider`, `rcTimeConstant`,
  `ledResistor`), `convertBase`, and the SM-2 SRS set
  (`createSrsState`, `normalizeSrsState`, `gradeSrsCard`, `isSrsDue`,
  `countSrsDue`, `isSrsStudied`, `SrsState`, `SrsGrade`).

### 1.4 `@yunedia/state` — `packages/state/src/` (L1, browser storage)

- `src/index.ts`: versioned-envelope storage —
  `saveState(tool, name, data, opts)`, `loadState(tool, name,
  fallback, opts)`, `removeState`, `clearToolState`, `clearAllState`,
  `listStateTools`, `stateKey` (`yt-state:<tool>:<name>` keys),
  backends `"local" | "session"`, corruption discard, quota pruning;
  `guardUnsaved(condition)` (beforeunload); IndexedDB blob store —
  database `yunedia-tools-state`, single store `blobs`:
  `idbPut(tool, name, Blob | ArrayBuffer | string)`,
  `idbGet<T>(tool, name)`, `idbDelete(tool, name)`.
- `src/react.ts`: `usePersistentState(tool, name, initial, opts)`
  (debounced, flushes on pagehide/visibilitychange).

This is the only existing cross-tool storage primitive, and it is
**per-origin**: an IndexedDB database created on
`tools.yunedia.com` is a different database from the one on
`memo.yunedia.com`, despite the identical name. See §7.3.

### 1.5 `@yunedia/ui` handoff — `packages/ui/src/handoff.ts` (L1)

`HANDOFF_LIMIT = 8000` (characters), `encodeHandoff(text) =>
"#h=<base64url>" | null`, `decodeHandoffPayload(payload)`,
`readHandoff()` (reads once, strips the fragment via
`history.replaceState`). This is the current cross-subdomain text
channel audited in G4: fragment-only, never sent to a server, but
readable by any script/extension on the receiving page and present
in browser history until stripped. It cannot carry files, and must
never carry secrets (repo `AGENTS.md` persistence rules).

---

## 2. Workflow 1 — Images → PDF

Guide entry (see §6): `image-tools` → `pdf-tools`.
Phase G target: crop → resize → compress → PDF → merge.

### 2.1 Image editing — `apps/media/src/components/ImageTools.tsx` (945 lines)

Everything is one default-exported React component. There is no
`apps/media/src/lib/image*.ts`.

| Operation | Where | Input → Output | Coupling |
|---|---|---|---|
| Decode/load | `loadFile(file, restore?)` closure; `new Image()` + `URL.createObjectURL(file)`; `onload` sets state (`img: HTMLImageElement`, `sourceFile`, `fileName`, `origBytes`, resets edits) | `File` → component state | L3 |
| Resize | state `outW/outH`, helpers `setWidth/setHeight` (aspect lock against `rotatedDims`), `applyPercent(25/50/75/100)` | numbers → numbers | L3 (pure arithmetic, trivially extractable) |
| Rotate/flip | `rotate(delta)` closure (±90° only, resets output size to rotated dims) + render-time canvas transform | state → state | L3 |
| Filter | `applyFilter(ctx, w, h, filter)` — module-level function in the same file; per-pixel loop over `getImageData`; kinds `"none" \| "grayscale" \| "sepia" \| "invert"` | `CanvasRenderingContext2D` → in-place pixels | L2 (operates on a canvas context, no React) |
| Full render + compress/convert | one `useEffect` on `[img, rotation, flipH, flipV, filter, format, quality, outW, outH]`: draws source into an offscreen "step" canvas (rotate/flip), draws scaled into the **visible** canvas ref, applies filter, then `canvas.toBlob(cb, format, quality)`; result kept as `{ bytes, url }` object URL for the download anchor | state → `Blob` (via object URL in state) | L3 — the render target is the preview DOM canvas; "compress" is exactly JPEG/WebP `quality` (default 0.85, range 0.1–1) on this encode. Formats: `image/png \| image/jpeg \| image/webp` |
| Crop | **Does not exist.** No crop, trim, or perspective code exists in `apps/media` or `apps/visual` (grep for `crop` across `apps/**/*.tsx` returns nothing). The G-goal step "切り抜き" must be written from scratch. | — | MISSING |
| Explicit work save | `saveWork/restoreWork/deleteSave` + `sanitizeSettings(raw)`, `parseSavedMeta(raw)`, types `EditSettings`, `SavedWorkMeta { v: 1, savedAt, fileName, settings }`; persists source `File` blob as `idbPut("image-tools", "work-blob", …)` and JSON meta as `"work-meta"` via `@yunedia/state` | settings + blob → IndexedDB (media origin) | L4 |

Extraction note: the render pipeline is a clean
`(HTMLImageElement, EditSettings) => Promise<Blob>` waiting to be
cut out of the effect; `applyFilter` and the settings
sanitizer/validator move with it unchanged.

### 2.2 Images → PDF and PDF merge — `apps/media/src/components/PdfTools.tsx` (1,352 lines)

Six tab panels in one file: `MergePanel`, `RangePanel` (split and
extract), `RotatePanel`, `ToImagesPanel`, `FromImagesPanel`, plus
the `useSinglePdf(s)` hook and `FileList` component. Tab type:
`"merge" | "split" | "rotate" | "extract" | "toImages" |
"fromImages"`. `pdf-lib` is **never statically imported**; every
panel does `await import("pdf-lib")` inside its `run()`.

| Operation | Where | Input → Output | Coupling |
|---|---|---|---|
| Load one PDF | `useSinglePdf(s)` hook: dynamic-imports pdf-lib, `PDFDocument.load(bytes.slice())`, keeps `{ file, bytes: Uint8Array, pageCount }` | `File` → state | L3 |
| Merge | `MergePanel.run()`: `PDFDocument.create()`, per file `PDFDocument.load` → `out.copyPages(src, src.getPageIndices())` → `addPage`, `out.save()`, then `downloadBlob(…, "<first>-merged.pdf")`. List order = page order; `moveFile(i, dir)` reorders | `File[]` (≥2, total ≤ 50 MB) → downloaded PDF | L3 (algorithm itself is ~15 lines, state/download wrapped) |
| Images → PDF | `FromImagesPanel.run()`: per file `doc.embedPng(bytes)` or `doc.embedJpg(bytes)` (PNG/JPEG only), `doc.addPage([img.width, img.height])`, `page.drawImage(img, {x:0,y:0,width,height})`, `doc.save()` → download `"<first>-images.pdf"` | `File[]` → downloaded PDF; page size = image pixel size, 1 image = 1 page, no fit-to-page/margin/orientation options | L3 |
| Shared helpers | `apps/media/src/lib/files.ts` (92 lines): `MAX_TOTAL_BYTES = 50 MiB`, `formatBytes`, `downloadBlob(blob, name)`, `stripExt(name)`, `parsePageRanges(spec, pageCount, messages?) => number[]` (0-based, deduped, order-preserving, localized `PageRangeMessages`) | pure / DOM-download only | L0/L1 — the only engine-shaped code in the media app; it lives in the app, not a package |
| Drop handling | `apps/media/src/lib/use-file-drop.ts` (`useFileDrop(onFiles)`), `apps/media/src/lib/unsaved-guard.ts` (`useUnsavedGuard(active)` → `@yunedia/state` `guardUnsaved`) | React hooks | L3 |

No ZIP output, no batch loop over multiple images through the
editor (ImageTools is strictly single-image), and no PDF
re-compression exists anywhere (PDF "compression" is not a step
today; the only size lever is image encode quality before
embedding).

---

## 3. Workflow 2 — PDF → pages → images → OCR → text

Guide entry: `pdf-tools` → `image-ocr` → `text-counter`.

### 3.1 Page extraction — `PdfTools.tsx`, `RangePanel` (mode `"split" | "extract"`)

`parsePageRanges(range, pdf.pageCount, s.rangeMsgs)` →
`PDFDocument.load(pdf.bytes.slice())` → `out.copyPages(src, pages)`
→ `out.save()` → download `"<name>-split.pdf" | "-extract.pdf"`.
Functionally split and extract are the same operation (keep-list);
there is no "one file per range" splitting. Coupling L3 around an
L0 helper (`parsePageRanges`, §2.2).

### 3.2 PDF → images — `PdfTools.tsx`, `ToImagesPanel`

- Loads via `useSinglePdf` (pdf-lib, for page count/bytes), then in
  `run()`: `const pdfjs = await import("pdfjs-dist")`;
  `pdfjs.GlobalWorkerOptions.workerSrc = workerUrl` where
  `workerUrl` is a **static** top-of-file import
  `pdfjs-dist/build/pdf.worker.min.mjs?url`.
- `pdfjs.getDocument({ data: pdf.bytes.slice() }).promise`; per page
  `getPage(i)` → `getViewport({ scale })` (scale ∈ 1 / 1.5 / 2) →
  render to a detached canvas → `canvas.toBlob(…, "image/png")`.
- Output type in the component is `RenderedPage { page: number,
  url: string }` — object URLs held in a ref array for revocation,
  rendered as a thumbnail grid with individual PNG download
  anchors. **The Blob itself is discarded** after URL creation;
  an engine version must return `Blob[]` instead.
- Progress: `setProgress(s.rendering(done, total))` per page. No
  cancellation; the loop runs to completion. Coupling L3.

### 3.3 OCR — `apps/media/src/components/ImageOcr.tsx` (409 lines)

Single default-exported component; no lib module.

- Local structural type `TesseractWorker { recognize(image: File)
  => Promise<{ data: { text: string } }>, terminate() }`.
- `run()`: `const { createWorker, OEM } = await
  import("tesseract.js")` (dynamic, inside the handler);
  `createWorker(lang, OEM.DEFAULT, { logger })` where `lang` is a
  single Tesseract language code (state, default `"eng"`); the
  logger maps raw statuses through `localizeStatus(s, status)` and
  forwards `progress` (0–1) to state.
- `worker.recognize(file)` → `result.data.text` → state; worker is
  `terminate()`d in a `finally` after every run (no reuse across
  runs). Input is **one image `File` only** — no batch, no PDF
  input, no `Blob`/`canvas` overload used, no confidence/word-box
  output retained.
- Outputs are component state plus `copyText()` (clipboard) and
  `downloadTxt()` (`"<name>.txt"`). Nothing is persisted
  (`useUnsavedGuard(file !== null)`), per repo rules.
- Coupling L3; the extractable core is
  `(image: Blob, lang: string, onProgress) => Promise<string>`
  (~20 lines around `createWorker`/`recognize`/`terminate`).

### 3.4 Text handling after OCR

OCR text today leaves the media origin by manual download/copy.
Inside an engine it would flow to `countText` (§1.1), the text
transforms (§4), or memo storage (§5.3). The guide's third step is
`text-counter` = `apps/qr-text/src/components/TextCounter.tsx`,
which is a thin wrapper: `useMemo(() => countText(text), [text])`,
plus handoff in/out (`readHandoff()` on mount,
`encodeHandoff` "next steps" links). Coupling of the counting step
itself: L0.

---

## 4. Workflow 3 — Text: count → compare → Markdown → save

Guide entry: `text-counter` → `text-compare` → `markdown-preview`.

| Step | Concrete logic | Input → Output | Coupling |
|---|---|---|---|
| Count | `countText` in `@yunedia/core-text` (§1.1), consumed by `TextCounter.tsx` | `string => TextCounts` | L0 |
| Transform (adjacent) | `TextTransform.tsx` (`apps/qr-text`) consumes `replaceLiteral/replaceRegex/removeWhitespace/dedupeLines/removeEmptyLines/sortLines/convertCase/convertWidth` from `@yunedia/core-text`; persists input+options via `usePersistentState` (session) | `string => string` | L0 logic, L3 shell |
| Compare | `TextCompare.tsx` (`apps/qr-text`, 442 lines): `useMemo`/run handler calls `diffLines(original, revised)` from `@yunedia/core-text`; changed-line pairs are refined by the local `CharSegments({ from, to, side })` component calling `diffChars(from, to)`. Inputs are **two** texts (`original`, `revised`, both session-persisted; `original` can arrive via `readHandoff()`). Copy button exports marker-prefixed diff text (logic inline). | `(string, string) => DiffLine[]` | L0 logic, L3 shell. Engine implication: this step needs a **secondary input port**, unlike every other step |
| Markdown render | **Duplicated inline pattern, no shared module.** `apps/dev/src/components/MarkdownPreview.tsx` (142 lines): `const raw = await marked.parse(input); setHtml(DOMPurify.sanitize(raw))` in an effect; `marked` and `dompurify` are **static** imports. Same pair re-implemented in `apps/notes/src/components/MemoApp.tsx` for note preview (`useMemo(() => DOMPurify.sanitize(marked.parse(current.body) as string), …)`). | `string (Markdown) => string (sanitized HTML)` | L2 — two call sites, ~3 lines each, trivially extractable into a package function `renderMarkdown(md): Promise<string>` |
| Save | See §5.3 (memo). The guide workflow ends at preview; "保存" in the G-goal maps to memo storage. | `string => Note` | L4 |

Handoff wiring that already exists for this chain (Phase C):
TextCounter sends to TextCompare and MarkdownPreview; TextTransform
sends its output to TextCounter; receivers call `readHandoff()` on
mount and the handed text overrides saved state. All subject to the
8,000-character limit (§1.5).

---

## 5. Workflow 4 — Audio → transcribe → summarize → memo

Guide entry **as published** has only two steps:
`ai-transcription` → `memo` ("Paste the transcript into a memo").
The summarize step in the Phase G goal is a new chain link; the
summarization logic exists but is a separate, unconnected tool.

### 5.1 Transcription — `apps/ai/src/components/AiTranscription.tsx` (566 lines)

Supporting module: `apps/ai/src/lib/transformers.ts` (52 lines, L1):

- `loadTransformers()` — the **only** loader: `return
  import("@huggingface/transformers")`. Dynamic; called from event
  handlers only, so the runtime is never in the initial bundle.
- `ProgressInfo`, `ProgressFn`, `AnyPipeline` (loosely typed
  pipeline callable), `formatProgress(info)`,
  `makeProgressTracker(setStatus)` (per-file progress lines).

Component-private logic:

| Piece | Where | Detail | Coupling |
|---|---|---|---|
| Model list | `MODELS` const | `Xenova/whisper-tiny`, `Xenova/whisper-base` (labels claim ~40 MB / ~140 MB; measured q8 download sizes in `apps/ai/src/lib/model-info.ts` are 43,622,127 B and 79,677,901 B respectively) | — |
| Audio decode | `decodeTo16kMono(data: ArrayBuffer): Promise<Float32Array>` — module-level in the component file; `AudioContext.decodeAudioData` → `OfflineAudioContext(1, duration*16000, 16000)` resample → `getChannelData(0)` | `ArrayBuffer => Float32Array @16 kHz mono` | L2 (browser APIs, no React) |
| Pipeline cache | `const pipelineCache = new Map<string, AnyPipeline>()` at module level in the component file | per-model, page-lifetime | L2 |
| Run | `run()`: `pipeline("automatic-speech-recognition", modelId, { device: "wasm", dtype: "q8", progress_callback: makeProgressTracker(setStatus) })` via `loadTransformers()`; options `{ return_timestamps, chunk_length_s: 30, stride_length_s: 5, language? }`; output `out.text: string`, optional `out.chunks: { text, timestamp: [number\|null, number\|null] }[]` | `Float32Array => { text, chunks? }` | L3 shell around L2 core |
| Mic input | `toggleRecord()`: `getUserMedia` + `MediaRecorder`, assembles a `Blob` → `ArrayBuffer` | optional engine input source | L3 |
| Cancellation | **None.** No abort path; Phase D notes record inference cancellation as not implemented (would require reworking the pipeline/worker setup). A running transcription cannot be stopped from the UI. | — | MISSING |

Related: `apps/ai/src/lib/model-info.ts` — `MODEL_CACHE_NAME =
"transformers-cache"`, `MODEL_DOWNLOADS: Record<modelId,
{ bytes, files[] }>` (HF-API-measured, dated 2026-11-16),
`formatBytes`; `ModelEnvironment.tsx` renders environment checks
(WebGPU/WASM), `navigator.storage.estimate()`, and a button that
deletes only the `transformers-cache` Cache Storage entry.
`SemanticSearch.tsx` and `ImageClassification.tsx` use the same
`loadTransformers()` pattern (`feature-extraction` with
`Xenova/all-MiniLM-L6-v2`, pooling mean + normalize, cosine via dot
product computed inline; `image-classification` with
`Xenova/vit-base-patch16-224`).

The qr-text Translator (`apps/qr-text/src/components/
Translator.tsx`) is a second, independent Transformers consumer:
its own dynamic `import("@huggingface/transformers")`, its own
`pipelineCache: Map<string, Promise<TranslateFn>>`,
`pipeline("translation", modelId, { device: "wasm", dtype: "q8" })`,
plus local `splitSentences`/`chunkText` helpers. It does not use
`apps/ai/src/lib/transformers.ts` (different app, cannot import it).

### 5.2 Summarization — `apps/ai/src/components/Summarize.tsx` (356 lines) — EXISTS, extractive only

Private functions in the component file (L2, pure, no DOM/React):

- `splitSentences(text): string[]` — whitespace-normalize, regex
  split on `[.!?。！？]` with closing-quote/paren handling.
- `tokenize(sentence): string[]` — Latin words minus `EN_STOPWORDS`;
  CJK runs converted to character bigrams minus `JA_STOPWORDS`
  bigrams.
- `summarize(text, keepCount): ScoredSentence[]` where
  `ScoredSentence { index, text, score }` — score = (Σ word
  frequency / maxFreq) / √tokens × position bonus
  `1 + 0.15 * (1 - index/n)`; returns top-`keepCount` sentences
  re-sorted into original order.
- Component adds mode `"count" | "ratio"` (keep N sentences, or
  keep % of sentences) and joins the result with spaces.

There is **no abstractive/LLM summarization anywhere**, and no
Transformers summarization pipeline is used. Extracting
`summarize(text, { keepCount | keepRatio }) => string` into a
package is a copy of ~90 lines. Stopword sets are module-level
constants in the same file (en + ja only).

### 5.3 Memo storage — two different systems, two different origins

**(a) The real memo app** — `apps/notes` (origin
`memo.yunedia.com`):

- `apps/notes/src/lib/idb.ts` (64 lines, L1): hand-rolled
  promise wrapper, database **`yunedia-notes` v1**, stores
  **`notes`** and **`lists`** (keyPath `id`). API:
  `openDb()`, `getAll<T>(store)`, `put<T>(store, value)`,
  `remove(store, key)`, `clear(store)`; `StoreName = "notes" |
  "lists"`.
- `apps/notes/src/components/MemoApp.tsx` (720 lines): record type
  `Note { id, title, body, createdAt, updatedAt }` (exported);
  `isNote(value)` validator; `newId()` (`crypto.randomUUID`
  fallback); debounced autosave — `scheduleSave` (500 ms) →
  `persist(note)` → `put("notes", note)`, with `flushSave()` before
  context switches; `createNote/deleteCurrent/deleteAll`;
  export current as Markdown (`downloadText` from
  `apps/notes/src/lib/download.ts`, `safeFileName`), export all as
  `yunedia-memo-backup.json`, JSON import validated by `isNote`.
- ListApp uses the same `idb.ts` with store `"lists"`.

**(b) The portal Workspace memo** — `apps/portal/src/components/
Workspace.tsx`: a single plain string in **localStorage**
`yt-workspace-memo` on `tools.yunedia.com`. Unrelated to (a).

**Origin consequence:** IndexedDB and localStorage are scoped per
origin (here: per subdomain). Code running on `tools.yunedia.com`
**cannot** read or write the `yunedia-notes` database on
`memo.yunedia.com`, and cannot import `apps/notes/src/lib/idb.ts`
at runtime (different app bundle; see §7). A Workspace "save to
memo" step on the portal must therefore either (i) write to a
portal-origin store (e.g. `@yunedia/state`'s
`yunedia-tools-state`/`blobs`, or a new portal-local notes DB
reusing the `idb.ts` code via a package), and be honest that it is
a *workspace* memo, not the memo app; or (ii) hand the text to the
memo app via URL fragment (8,000-char cap, §1.5) as today. There is
no third option without a server, and the repo rules forbid
persisting transcription **audio** in any case (only the resulting
text may be saved).

---

## 6. Workflow 5 — JSON → validate → format → schema → CSV

Guide entry: `json-formatter` → `json-schema` → `data-convert`.
Phase G target wording: "構文検証 → 整形 → Schema生成 → CSV変換".

| Step | Concrete logic | Input → Output | Coupling |
|---|---|---|---|
| Validate + format | `apps/dev/src/components/JsonFormatter.tsx` (364 lines) is a **thin shell** over `@yunedia/core-dev`: imports `checkJson, formatJson, minifyJson, sortJsonKeys`. Buttons: format (indent 2/4/tab — tab via a local 3-line `tabify(text)` helper, the only logic in the file), minify, sort keys, validate-only. Input persisted via `usePersistentState("json-formatter", "input", …, { backend: "session" })`; output is state only. Handoff out: formatted output (or input) via `encodeHandoff`. | `string => string / JsonCheck` | L0 logic, L3 shell |
| Schema **validate** | `apps/dev/src/components/JsonSchemaTool.tsx` (353 lines): **static** `import Ajv, { type ErrorObject } from "ajv"`; run logic inline — `JSON.parse` both fields, `new Ajv({ allErrors: true })`, `ajv.validateSchema(schemaObj)` (meta-validation), `ajv.compile(schemaObj)`, `validateFn(dataObj)`, errors mapped to `{ path, message }`. Ships sample `PERSON_SCHEMA`/`PERSON_DATA`. Both fields session-persisted; data field accepts `readHandoff()`. | `(schemaText: string, dataText: string) => { valid, errors[] }` | L2/L3 — Ajv usage is ~30 inline lines, extractable to `validateAgainstSchema(schema, data)` |
| Schema **generate** | **Does not exist.** No schema-inference code exists anywhere in `apps/` or `packages/` (grep for generate/infer-schema patterns returns only Astro's generated `InferEntrySchema` types). The G-goal step "Schema生成" must be written new: a pure `inferSchema(value: unknown): JsonSchema` function (types, required keys, array item merging) is straightforward L0 work and belongs in `@yunedia/core-dev`. | — | MISSING |
| Convert | `apps/dev/src/components/DataConvert.tsx` (280 lines): local (module-level, L2) `parseInput(text, format)` and `serializeOutput(value, format)` for `Format = "json" \| "csv" \| "yaml"`. JSON via native `JSON.parse/stringify`; CSV via `csvToJson`/`jsonToCsv` from `@yunedia/core-dev`; YAML via **static** `import { parse, stringify } from "yaml"`. Input session-persisted; accepts `readHandoff()`. | `(string, Format) => (string, Format)` through an in-memory `unknown` value | L0/L2 |
| Excel (adjacent) | `apps/dev/src/components/ExcelToHtml.tsx`: **static** `import * as XLSX from "xlsx"`; `XLSX.read(buffer)`, `XLSX.utils.sheet_to_json(ws, { header: 1 })`, local `rowsToHtml(rows)`. One-way (spreadsheet → HTML table) only; no JSON/CSV↔Excel conversion exists. | `ArrayBuffer => string (HTML)` | L2/L3 |

CSV caveats an engine must surface (from `core-dev` semantics):
`csvToJson` returns all-string values (numbers/booleans are lost);
`jsonToCsv` stringifies nested objects into cells and unions keys
across rows. A JSON→CSV→JSON round trip is **lossy** — this is the
"変換時にデータが欠落する場合は明示する" case in the G-goal.

---

## 7. Constraints for the engine design

### 7.1 Origin and bundling model (the hard constraint)

- Each app is built and deployed separately (`infra/deploy.py`,
  per-app Worker + Static Assets; host-routing maps subdomains to
  apps). A page on `tools.yunedia.com` loads **only the portal
  app's bundle**. It cannot `import` code from `apps/media`,
  `apps/ai`, `apps/dev`, or `apps/notes` — neither at build time
  (not dependencies) nor at runtime (no cross-app chunk server,
  different origins).
- The **only** build-time sharing mechanism is `packages/*` via
  pnpm workspace (`workspace:*`), whose exports are raw TypeScript
  source compiled into each consuming app.
- Therefore the executable Workspace must be: engine code in new
  (or existing) `packages/*`, consumed by `apps/portal`, with heavy
  libraries as **portal dependencies loaded by dynamic `import()`**
  inside step implementations, so the portal home and other pages
  never pay for them. The Workspace page is already a separate
  route (`/workspace`, own Astro page + `Workspace` island,
  `client:load`), so lazy chunks scoped to that island do not
  affect the portal home budget (portal home HTML ≤ 150,000 B and
  token-counter JS ≤ 400,000 B are CI-guarded by
  `scripts/check-perf-budget.py`; the Workspace island chunk itself
  is currently ~16 KiB per `docs/PERFORMANCE.md`).

### 7.2 Dependency facts (exact, from `package.json` files)

`apps/portal/package.json` dependencies today — complete list:
`@astrojs/react`, `@tailwindcss/vite`, `@yunedia/i18n`,
`@yunedia/tool-registry`, `@yunedia/ui`, `astro`, `react`,
`react-dom`, `tailwindcss`. Nothing else.

| Library / package | Portal | media | ai | dev | notes | qr-text |
|---|---|---|---|---|---|---|
| `@yunedia/core-text` | ✗ | ✗ | ✗ | ✗ | ✓ | ✓ |
| `@yunedia/core-dev` | ✗ | ✗ | ✗ | ✓ | ✗ | ✗ |
| `@yunedia/state` | ✗ | ✓ | ✗ | ✓ | ✗ | ✓ |
| `pdf-lib` | ✗ | ✓ | — | — | — | — |
| `pdfjs-dist` | ✗ | ✓ | — | — | — | — |
| `tesseract.js` | ✗ | ✓ | — | — | — | — |
| `@imgly/background-removal` | ✗ | ✓ | — | — | — | — |
| `@huggingface/transformers` | ✗ | — | ✓ | — | — | ✓ |
| `marked` | ✗ | — | — | ✓ | ✓ | — |
| `dompurify` | ✗ | — | — | ✓ | ✓ | — |
| `ajv` | ✗ | — | — | ✓ | — | — |
| `yaml` | ✗ | — | — | ✓ | — | — |
| `xlsx` | ✗ | — | — | ✓ | — | — |
| `mermaid`, `terser` | ✗ | — | — | ✓ | — | — |
| `gpt-tokenizer`, `diff` | ✗ | — | ✓ | — | — | — |
| `qrcode`, `@zxing/browser` | ✗ | — | — | — | — | ✓ |

So a portal-hosted engine needs, as **new portal dependencies**:
`@yunedia/core-text`, `@yunedia/core-dev`, `@yunedia/state`
(workspace packages — cheap, source-only) and, as lazily imported
runtime libraries: `pdf-lib`, `pdfjs-dist`, `tesseract.js`,
`@huggingface/transformers`, `marked`, `dompurify`, `ajv`,
`yaml`. Per repo rules, changing dependencies requires deleting
`node_modules` + `pnpm-lock.yaml` and reinstalling (pnpm EPERM
quirk, repo `AGENTS.md`).

Alternative considered and rejected by the facts: hosting the
execution UI inside `apps/media`/`apps/ai`/`apps/dev` would keep
dependencies local but fragments the Workspace across three
origins, makes cross-workflow chaining (e.g. OCR text → JSON)
impossible without fragment handoffs, and contradicts the G-goal
requirement that Workspace live at `tools.yunedia.com/workspace`.

### 7.3 Storage constraints

- Per-origin storage (§1.4, §5.3): the engine's artifact store on
  the portal origin must be new. `@yunedia/state`'s
  `idbPut/idbGet/idbDelete` (DB `yunedia-tools-state`, store
  `blobs`, keyed `yt-state:<tool>:<name>`) is the existing
  primitive and is already how ImageTools persists blobs — but on
  the media origin. On the portal it creates the portal-origin
  instance of the same-named DB.
- Repo persistence prohibitions (`AGENTS.md`) bind the engine:
  file bodies are never persisted by default (tools warn via
  `guardUnsaved` instead); transcription audio, camera/mic data,
  JWTs, passwords, Wi-Fi passwords, health data are never
  persisted. An engine artifact store must therefore be
  **in-memory by default**, with persistence only as an explicit
  user action per artifact, and never for the prohibited classes.
- Privacy classification per step (G1/G4): all 5 workflows are
  fully on-device today. The only network fetches involved are
  model files (Transformers/Tesseract language data) from Hugging
  Face / Tesseract CDNs on first use — inputs never leave the
  device. External ad/analytics scripts must not gain access to
  artifacts: keep artifacts in module memory / IndexedDB, never in
  URLs (except the existing ≤8,000-char fragment handoff for
  non-sensitive text), never in logs.

### 7.4 Execution-model gaps (present in every source component)

- **No cancellation anywhere**: all `run()` functions are guarded
  only by a `busy` flag. PDF rendering loops, OCR, merge, and ASR
  cannot be aborted. The engine runner must introduce an
  `AbortSignal`; pdf.js render tasks and Tesseract workers support
  termination, pdf-lib loops can check the signal between files,
  Transformers pipelines cannot be interrupted mid-inference with
  the current setup (flagged in Phase D notes).
- **No progress contract**: three ad-hoc mechanisms exist —
  Tesseract `logger` callback, Transformers `progress_callback`
  (normalized by `makeProgressTracker`), and PdfTools' manual
  `(done, total)` state. The engine needs one
  `onProgress({ step, fraction?, message? })` shape.
- **No Web Worker infrastructure of our own**: heavy work runs on
  the main thread (canvas rendering, pdf-lib), inside Tesseract's
  own worker, inside pdf.js's worker (`pdf.worker.min.mjs`,
  1,344 KiB, loaded only for rendering), or in ONNX Runtime WASM.
  Moving pdf-lib/canvas steps into a Worker is possible (the logic
  is DOM-light except canvas/`URL.createObjectURL`, which need
  `OffscreenCanvas`/transferable redesign) but is new work, not a
  relocation.
- **Error model**: components catch-all to a single localized
  string. An engine needs typed step errors (invalid input,
  unsupported format, too large, model download failed) so the
  runner can stop at the failing step and keep prior artifacts.
- **Limits already encoded**: media inputs ≤ 50 MiB total
  (`MAX_TOTAL_BYTES`); image dimensions clamped to 16,384 px in
  saved-settings validation; `diffLines` ≤ 5,000 lines/side;
  handoff ≤ 8,000 chars; SemanticSearch-style doc caps are
  tool-specific. Engine step definitions should reuse these
  numbers, not invent new ones.

### 7.5 Heavy-library loading and bundle impact (per `docs/PERFORMANCE.md`, with code cross-check)

| Library | Loading today | Size / impact per PERFORMANCE.md |
|---|---|---|
| `pdf-lib` | Dynamic `import("pdf-lib")` inside each PdfTools `run()` (5 call sites) | chunk `es` 428 KiB raw / 177 KiB gz; media app JS total 1,999 KiB raw / 632 KiB gz; PDF page initial JS 272 KiB (pdf-lib excluded until run) |
| `pdfjs-dist` | Dynamic `import("pdfjs-dist")` in `ToImagesPanel.run()`; worker file via static `?url` import (URL string only) | `pdf.worker.min.mjs` 1,344 KiB, fetched only when rendering |
| `tesseract.js` | Dynamic `import("tesseract.js")` in `ImageOcr.run()` | Not separately sized in PERFORMANCE.md ("—"); media totals above include it as a lazy chunk. Language traineddata is fetched at runtime by Tesseract |
| `@huggingface/transformers` | Dynamic only, via `loadTransformers()` (ai) / direct dynamic import (qr-text Translator) | `transformers.web` 874 KiB raw / 226 KiB gz; ONNX Runtime WASM ~21–23 MiB present in `dist` but fetched only at inference; ai app JS total 4,178 KiB raw / 1,771 KiB gz. Model weights are runtime downloads from HF (see `model-info.ts`: Whisper tiny 43.6 MB, base 79.7 MB, MiniLM 23.7 MB, ViT 88.3 MB, q8/wasm) |
| `marked` + `dompurify` | **Static** imports in dev `MarkdownPreview` and notes `MemoApp` | Not broken out in PERFORMANCE.md; both ride inside their island chunks (dev app JS total 4,951 KiB raw is dominated by mermaid/terser, not marked) |
| `ajv`, `yaml`, `xlsx` | **Static** imports in their dev components | Not broken out; `xlsx` rides in the ExcelToHtml island chunk |
| `@imgly/background-removal` | Dynamic in `BackgroundRemove.tsx` | `ort.webgpu`/`ort` chunks 388 KiB each (media) |
| `gpt-tokenizer` | PERFORMANCE.md lists it as the worst static offender (2,931 KiB raw in TokenCounter). **Stale:** the current `TokenCounter.tsx` loads encodings via dynamic `import("gpt-tokenizer/encoding/…")`. Not on the 5 workflow paths either way. | — |

Portal baseline to protect: portal app JS 556 KiB raw / 198 KiB gz
total across all pages, `index` chunk 312 KiB, Workspace island
~16 KiB (PERFORMANCE.md §1/§4; the portal-home HTML figure in that
document, 906 KiB, predates the Phase C props diet).

---

## 8. Current Workspace page structure

### 8.1 Server shell — `apps/portal/src/components/pages/WorkspacePage.astro` (140 lines)

Astro page (one wrapper per locale under
`apps/portal/src/pages/**/workspace.astro`). At build time it:

- builds `workspaceTools: WorkspaceTool[]` from the full registry
  (`tools.map(...)` → `{ id, name, description, category,
  url: toolUrl(entry, locale), available, status }`, available =
  status ∈ IMPLEMENTED/VERIFIED/DEPLOYED) and
  `workspaceCategories` from `categories`;
- renders title/description + `workspacePageContent.storageNote`
  (from `apps/portal/src/i18n/content.ts`, `pick(...)` per locale);
- mounts two islands: `<Workspace client:load …>` and
  `<CommandPalette client:load …>`;
- renders the **workflows section as static Astro HTML** from
  `workspaceWorkflowsContent` (below): each workflow is a card with
  an ordered list of steps; each step is an **outbound link**
  (`toolUrl(stepTool, locale)`) plus an action sentence. No state,
  no execution.

### 8.2 The guide content — `workspaceWorkflowsContent`

Defined in `apps/portal/src/i18n/content.ts` (from line 1842),
type `WorkspaceWorkflowsContent { heading, intro, workflows:
{ title, steps: { tool, action }[] }[] }`, fully translated for
all 12 locales. The intro states the current truth: text tools can
hand text over in one click; for files, download each step's
result and open it in the next tool.

The 5 workflows (en):

1. **Images to PDF** — `image-tools` "Resize, compress or convert
   your images" → `pdf-tools` "Combine the images into a single
   PDF".
2. **PDF to text** — `pdf-tools` "Convert the PDF pages to images"
   → `image-ocr` "Run OCR on the images to extract the text" →
   `text-counter` "Review the extracted text and check its
   length".
3. **Text cleanup: count, compare, Markdown** — `text-counter` →
   `text-compare` → `markdown-preview`.
4. **Audio to a memo** — `ai-transcription` → `memo`. (No
   summarize step in the published guide.)
5. **JSON: format, validate, convert** — `json-formatter` →
   `json-schema` → `data-convert`.

### 8.3 The island — `apps/portal/src/components/Workspace.tsx` (665 lines)

Props: `{ tools, categories, locale, inProgressLabel,
notStartedLabel }`. Internal types: `WorkspaceTool`,
`WorkspaceCategory`, `RecentEntry { id, at }`, `TodoItem { id,
text, done }`.

State (all `useState`, hydrated in one mount `useEffect` behind a
`ready` flag):

| State | Storage | Key / notes |
|---|---|---|
| `favorites: string[]` (tool ids) | localStorage JSON | `yt-workspace-favorites`; `toggleFavorite(id)`; also read by portal `HomePersonal.tsx` from the same key |
| `recent: RecentEntry[]` | localStorage JSON | `yt-workspace-recent`, max 8 (`RECENT_MAX`), recorded **only** by `recordUse(id)` when a card in this page is clicked. This is a *separate* recents system from the cross-subdomain cookie below |
| `memo: string` (+ `memoSaved`, `confirmClear`) | localStorage raw string | `yt-workspace-memo`, written on every change |
| `todos: TodoItem[]`, `todoText` | localStorage JSON | `yt-workspace-todos`; add/toggle/delete |

Helpers in-file: `readJson<T>(key)` / `writeJson(key, value)`
(localStorage, try/catch), `newId()`. Sections rendered: Favorites
→ Recently used → Memo + Todos side by side → All tools grouped
by category. `renderCard(tool)` produces a card whose title links
to `tool.url` (the tool's own subdomain, trailing-slash canonical
form via `toolUrl`) and a ☆/★ favorite button.

There is **no** file input, no artifact/result state, no step
state, no execution code of any kind in this component.

### 8.4 The other recents system (do not confuse)

`packages/ui/src/BaseLayout.astro` (every page of every app)
maintains the cross-subdomain cookie **`yunedia-tools-recents`**
(`Domain=.yunedia.com`, 30-day Max-Age, ids only, max 8) by
matching clicked `*.yunedia.com` links against
`packages/ui/src/recents-map.ts` (generated). Portal
`HomePersonal.tsx` and `CommandPalette.tsx` read that cookie.
`Workspace.tsx`'s localStorage recents predate/parallel it and are
visible only on the portal origin. An engine UI should standardize
on the cookie for cross-tool recency and leave the localStorage
keys as legacy workspace-local data (favorites are already shared
with HomePersonal via the localStorage key, on the portal origin
only).

---

## 9. Proposed engine module layout

Design rules implied by §§1–8: engine code lives in `packages/`
(build-time sharing only); heavy libraries are dynamic imports
inside step modules; steps are pure/async functions over typed
artifacts; the runner (registry, serial execution, per-step
caching, progress, abort) is UI-free; the React builder UI lives
in `apps/portal` and only orchestrates.

### 9.1 Files

```
packages/engine/
  package.json            # @yunedia/engine; subpath exports per domain
                          # deps: @yunedia/core-text, @yunedia/core-dev,
                          #       @yunedia/state, @yunedia/i18n (types)
  src/types.ts            # Artifact, StepDef, StepContext, StepError
  src/registry.ts         # STEP registry: id -> StepDef (all steps below)
  src/runner.ts           # serial runner: resolve inputs, cache by
                          # (stepId + configHash + inputHash), progress
                          # fan-out, AbortSignal checks between steps
  src/image.ts            # decodeImage, transformImage, encodeImage,
                          # cropImage (NEW), applyFilter (moved)
  src/pdf.ts              # loadPdf, mergePdfs, imagesToPdf,
                          # extractPages, rotatePages, renderPdfPages
  src/ocr.ts              # ocrImage (tesseract wrapper, worker reuse)
  src/text.ts             # re-export core-text + renderMarkdown (NEW
                          # package fn over marked/dompurify) + diffText
  src/summarize.ts        # splitSentences/tokenize/summarize (moved
                          # from apps/ai Summarize.tsx)
  src/audio.ts            # decodeTo16kMono (moved), transcribeAudio
                          # (transformers ASR wrapper + model cache mgmt)
  src/data.ts             # validateJson/formatJson (core-dev),
                          # validateAgainstSchema (ajv, extracted),
                          # inferSchema (NEW), convertData (json/csv/yaml)
  src/memo.ts             # portal-origin memo adapter over
                          # @yunedia/state idb (NOT the notes app's DB)
apps/portal/src/lib/workspace/
  presets.ts              # the 5 workflows as StepDef chains (data, not prose)
  use-workflow.ts         # React hook binding runner -> UI state
apps/portal/src/components/
  WorkspaceBuilder.tsx    # G3 builder UI (replaces/augments Workspace.tsx)
```

Subpath exports (`@yunedia/engine/image`, `/pdf`, …) keep each
domain's heavy dynamic imports inside its own chunk; the portal
adds runtime deps `pdf-lib`, `pdfjs-dist`, `tesseract.js`,
`@huggingface/transformers`, `marked`, `dompurify`, `ajv`, `yaml`
(all lazily imported except marked/dompurify/ajv/yaml, which are
small and step-scoped) plus workspace deps `@yunedia/engine`,
`@yunedia/core-text`, `@yunedia/core-dev`, `@yunedia/state`.

Artifact type (in-memory; `Blob`-based so files never touch a
server or, by default, storage):

```ts
type Artifact =
  | { kind: "text"; text: string }
  | { kind: "image"; blob: Blob; mime: string; width: number; height: number; name?: string }
  | { kind: "images"; items: Extract<Artifact, { kind: "image" }>[] }
  | { kind: "pdf"; blob: Blob; name?: string; pageCount?: number }
  | { kind: "audio"; data: ArrayBuffer; name?: string }   // never persisted (repo rule)
  | { kind: "data"; value: unknown; format: "json" | "csv" | "yaml" | "text" }
  | { kind: "html"; html: string };

interface StepDef {
  id: string;                          // e.g. "pdf.merge"
  inputs: ArtifactKind[];              // primary input
  secondaryInputs?: ArtifactKind[];    // e.g. text.diff's revised text
  output: ArtifactKind;
  config?: Record<string, ConfigField>; // typed, validated fields
  limits: { maxBytes?: number; maxItems?: number };
  privacy: "on-device";                // all current steps; field exists
                                       // so a future external step is explicit
  run(ctx: { input: Artifact; secondary?: Artifact;
             config: Record<string, unknown>;
             signal: AbortSignal;
             onProgress: (p: { fraction?: number; message?: string }) => void;
           }): Promise<Artifact>;
}
```

### 9.2 Per-step definitions for the 5 workflows

Status key: **EXISTS** = logic present, extraction is relocation;
**PARTIAL** = logic present with a gap noted; **NEW** = must be
written.

#### Workflow 1 — Images → PDF (`image-tools` → `pdf-tools`)

| Step id | Input → Output | Source today | Status |
|---|---|---|---|
| `image.decode` | `Blob/File` → `image` | `ImageTools.loadFile` | EXISTS (extract from L3) |
| `image.crop` | `image` + config `{x, y, w, h}` (fractions) → `image` | — | **NEW** (no crop code exists) |
| `image.transform` | `image` + config `{outW, outH, lockAspect, rotation, flipH, flipV, filter}` → `image` (decoded form) | ImageTools render effect + `applyFilter` | EXISTS (extract; split render from preview canvas) |
| `image.encode` | `image` + config `{format: png/jpeg/webp, quality}` → `image` (encoded blob) | same effect's `toBlob` | EXISTS |
| `pdf.from-images` | `images` → `pdf` | `FromImagesPanel.run` | EXISTS (add optional page-fit config; today page = pixel size) |
| `pdf.merge` | `pdf[]` (as repeated inputs) → `pdf` | `MergePanel.run` | EXISTS |

#### Workflow 2 — PDF → text

| Step id | Input → Output | Source today | Status |
|---|---|---|---|
| `pdf.load` | `Blob/File` → `pdf` (+pageCount) | `useSinglePdf` | EXISTS |
| `pdf.extract` | `pdf` + config `{ranges: "1-3,5"}` → `pdf` | `RangePanel` + `parsePageRanges` (`apps/media/src/lib/files.ts`) | EXISTS (move `parsePageRanges` into the engine or a package — currently app-local) |
| `pdf.render` | `pdf` + config `{scale}` → `images` (PNG blobs) | `ToImagesPanel.run` (pdf.js) | PARTIAL — must return `Blob[]`, not object URLs; add abort via pdf.js render-task cancel |
| `image.ocr` | `image` + config `{lang}` → `text` | `ImageOcr.run` (tesseract) | PARTIAL — single image only; engine needs a batch map over `images` with per-page progress and one reused worker (today: create+terminate per run) |
| `text.count` | `text` → `data` (TextCounts) / display | `core-text.countText` | EXISTS |
| `text.edit` | `text` → `text` | — (textarea in UI only) | UI concern, not an engine step; the runner UI provides an editor between steps |

#### Workflow 3 — Text cleanup

| Step id | Input → Output | Source today | Status |
|---|---|---|---|
| `text.count` | as above | `core-text` | EXISTS |
| `text.diff` | `text` + secondary `text` → `data` (`DiffLine[]`) + rendered diff | `core-text.diffLines/diffChars`, `TextCompare.tsx` | EXISTS (needs the secondary-input port in `StepDef`) |
| `markdown.render` | `text` (Markdown) → `html` (sanitized) | inline `marked`+`DOMPurify` in dev `MarkdownPreview.tsx` and notes `MemoApp.tsx` | EXISTS as duplicated code; extraction = one package function |
| `memo.save` | `text` + config `{title}` → receipt | portal adapter (§5.3) | **NEW adapter** (cannot reuse notes DB cross-origin) |

#### Workflow 4 — Audio → memo (guide) / → summarize → memo (G-goal)

| Step id | Input → Output | Source today | Status |
|---|---|---|---|
| `audio.decode` | `audio` (ArrayBuffer) → samples (internal) | `decodeTo16kMono` in `AiTranscription.tsx` | EXISTS (L2, move verbatim) |
| `audio.transcribe` | `audio` + config `{model: whisper-tiny/base, language, timestamps}` → `text` (+chunks) | `AiTranscription.run` + `apps/ai/src/lib/transformers.ts` | PARTIAL — no cancellation; model download progress exists via `makeProgressTracker`; pipeline cache is component-module state to be owned by the engine module |
| `text.summarize` | `text` + config `{keepCount \| keepRatio}` → `text` | `Summarize.tsx` `summarize()` | EXISTS (extractive only — the UI must keep saying so; no abstractive model exists) |
| `memo.save` | as Workflow 3 | — | **NEW adapter** |

#### Workflow 5 — JSON chain

| Step id | Input → Output | Source today | Status |
|---|---|---|---|
| `json.validate` | `text` → `data` (`JsonCheck`) | `core-dev.checkJson` | EXISTS |
| `json.format` | `text` + config `{indent: 2/4/tab, sortKeys, minify}` → `text` | `core-dev.formatJson/minifyJson/sortJsonKeys` (+ `tabify` from JsonFormatter) | EXISTS |
| `json.schema-validate` | `data/text` + secondary `text` (schema) → `data` (verdict+errors) | Ajv block in `JsonSchemaTool.tsx` | EXISTS (extract ~30 lines; needs secondary-input port) |
| `json.schema-generate` | `data` → `text` (JSON Schema) | — | **NEW** — pure inference function; recommended home `@yunedia/core-dev` so the dev app gains it too |
| `data.convert` | `text/data` + config `{from, to: json/csv/yaml}` → `text` | `DataConvert.parseInput/serializeOutput` + `core-dev` CSV fns + `yaml` | EXISTS (must surface CSV lossiness: string-only values, nested-object stringification — §6) |

### 9.3 What the builder (G3) can reuse unchanged

- Step chaining by artifact kind: the registry's input/output
  kinds generate the "compatible next step" suggestions G3
  requires; presets are the 5 chains in §9.2 stored as data in
  `apps/portal/src/lib/workspace/presets.ts`, replacing the prose
  in `workspaceWorkflowsContent` (which should stay as the
  explanatory fallback / SEO content).
- Step-result caching: hash `(stepId, config, input bytes/text)`
  in the runner; artifacts are immutable `Blob`/`string` values,
  so unchanged upstream steps are not re-run (G2 requirement).
- Favorites/recents: keep `Workspace.tsx`'s existing localStorage
  favorites (`yt-workspace-favorites`, shared with HomePersonal)
  and add saved-workflow definitions beside them
  (`yt-workspace-workflows`: serialized step chains + configs —
  configs only, never artifact data, per repo persistence rules).

---

## 10. Summary of conclusions

1. **Engine-ready today (L0/L2, relocation only):** all of
   workflow 3 and most of workflow 5 (`core-text`, `core-dev`,
   the duplicated marked/DOMPurify pattern, the Ajv block);
   summarization (workflow 4's middle step) as a pure extractive
   function in `Summarize.tsx`; audio decoding in
   `AiTranscription.tsx`.
2. **Present but component-locked (L3, real extraction work):**
   everything in `apps/media` — image transform/encode, PDF
   merge/extract/rotate/images→PDF, PDF→images rendering, OCR.
   The algorithms are short; the work is decoupling them from
   React state, preview canvases, object URLs and downloads, and
   giving them `Blob`-in/`Blob`-out signatures, progress and abort.
3. **Must be written new:** image crop; JSON Schema generation
   from data; the memo-save adapter on the portal origin; the
   step registry + runner (caching, progress contract,
   cancellation) itself; batch wrappers for OCR and image
   pipelines.
4. **Hard constraints:** portal origin can only use `packages/*`
   at build time; all heavy libraries are new portal dependencies
   and must be dynamic imports scoped to the Workspace island;
   IndexedDB/localStorage do not cross subdomains, so the memo
   app's `yunedia-notes` DB is unreachable from the portal;
   transcription audio and file bodies must not be persisted
   (in-memory artifacts by default); the 8,000-character fragment
   handoff remains a text-only fallback channel, not an engine
   transport.
5. **Known limitations to carry into G2's honesty requirements:**
   CSV conversion is lossy (string-only round trip); OCR is
   single-image with worker create/terminate per run today;
   Transformers inference has no cancellation path; summarization
   is extractive, not generative; PDF page size in images→PDF is
   the raw pixel size with no print-fit options.
