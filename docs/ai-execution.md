# AI execution map — models, loading, cancellation (Phase Q2)

Written 2026-11-16 for Phase Q2 (shared AI execution foundation +
cancellation honesty). Every claim below was checked against the code
in this repo on that date; where an older document or UI string
disagreed with the code, the code won and the disagreement is listed
under "Claims vs reality" at the end.

## Cancellation vocabulary

Transformers.js offers no API to interrupt an inference that is
already running, and no way to abort a model download in progress.
Cancellation in this repo therefore means one of three things, and
the UI copy must say which:

- **REAL-STOP** — cancelling prevents all remaining work from
  starting. Only possible where the work is structured as a loop the
  code controls (per-text embedding, per-chunk translation, per-page
  OCR) or where a worker can be terminated (tesseract).
- **DISCARD** — cancelling returns the UI to idle immediately and
  invalidates the run (generation counter / RunGuard); the in-flight
  call finishes in the background and its result is dropped when it
  arrives. A model that finished downloading stays cached.
- **NONE** — there is no cancel control; the run finishes or fails
  on its own.

## Runtime facts (all Transformers.js paths)

- Library: `@huggingface/transformers` **3.8.1** (installed version,
  verified in node_modules), Apache-2.0. Loaded **only** through a
  dynamic `import()` inside an event handler / step run, so it never
  ships in an initial page bundle (the ~895 KB `transformers.web`
  chunk is lazy in both apps that use it).
- Every pipeline is created with `device: "wasm"`, `dtype: "q8"`.
  WebGPU is detected and reported by the environment panel but is
  **not** used for execution anywhere.
- **Threading: main thread.** No code in `apps/ai/src`,
  `apps/qr-text/src` or `packages/engine/src` creates a Worker for
  Transformers.js or sets backend/thread options (grep-verified);
  pipelines execute in the page island's main thread. (ONNX Runtime's
  internal WASM threading is the library's own business and is not
  configured here.) Tesseract.js is the exception: it runs in a real
  Web Worker.
- Model files come from the default Hugging Face Hub remote
  (`huggingface.co`); the qr-text Translator and the engine translate
  step additionally set `env.allowLocalModels = false`. Model files
  are cached by the library in the browser Cache Storage named
  **`transformers-cache`** (per origin). Inputs are never uploaded:
  inference input data never leaves the device on any path below
  except the sensors speech-to-text tool, which is not Transformers.js
  at all (see its row).
- Download progress comes from the library's `progress_callback`
  (per-file events). Two aggregators exist: `makeProgressTracker`
  (per-file text lines) and `makeDownloadProgressTracker` (one
  aggregate percent + the same lines), both in
  `apps/ai/src/lib/transformers.ts`; the engine has its own per-file
  fraction mapper in `audio.ts` / `language.ts`.

## Per-path map

### apps/ai — Semantic search (`SemanticSearch.tsx`)

| | |
|---|---|
| Model | `Xenova/all-MiniLM-L6-v2` (feature-extraction) |
| Size | 23,685,047 B (~23.7 MB), HF-API measured 2026-11-16 (`apps/ai/src/lib/model-info.ts`) |
| License | Apache-2.0 (declared in the repo's HF metadata, API-checked 2026-11-16) |
| Load | Lazy dynamic import; pipeline cached per page life via `PipelineCache` |
| Progress | Download: aggregate % bar + per-file lines. Inference stage: status text "Embedding documents and query… (i/n)" |
| Cancellation | **REAL-STOP** between texts (documents + query are embedded one at a time, guard checked before and after each call); **DISCARD** during the model download |
| Failure surface | One error line: shared `errorPrefix` + the thrown message; a failed pipeline creation is not cached, so retry re-downloads |

### apps/ai — Image classification (`ImageClassification.tsx`)

| | |
|---|---|
| Model | `Xenova/vit-base-patch16-224` (image-classification, top_k 5) |
| Size | 88,327,424 B (~88.3 MB), HF-API measured 2026-11-16 |
| License | The Xenova repo declares **no license** in its HF metadata (API-checked 2026-11-16); upstream Google ViT is Apache-2.0 |
| Load | Lazy dynamic import; `PipelineCache` |
| Progress | Download: aggregate % bar + lines. Inference stage: "Classifying…" status |
| Cancellation | **DISCARD** (single pipeline call; in-flight result dropped on arrival) — the UI's cancelled message says exactly that |
| Failure surface | Same shared error line pattern; creation failure not cached |

### apps/ai — Speech-to-text (`AiTranscription.tsx`)

| | |
|---|---|
| Models | `Xenova/whisper-tiny` / `Xenova/whisper-base` (automatic-speech-recognition, user-selectable) |
| Size | tiny 43,622,127 B (~43.6 MB); base 79,677,901 B (~79.7 MB), HF-API measured 2026-11-16 |
| License | Apache-2.0 (declared in the repos' HF metadata, API-checked 2026-11-16) |
| Load | Lazy dynamic import; `PipelineCache` keyed by model id. Audio is decoded to 16 kHz mono via AudioContext/OfflineAudioContext before inference |
| Progress | Download: aggregate % bar + lines. Inference stage: "Transcribing on-device…" status (no within-inference progress exists) |
| Cancellation | **DISCARD** (single pipeline call with internal 30 s chunking that exposes no between-chunk hook; guard also checked after audio decode). Cancelled message states the result will be discarded |
| Failure surface | Shared error line; mic-permission denial has its own message; creation failure not cached |

### apps/ai — Summarize (`Summarize.tsx`) and the non-model tools

Summarize is **extractive and frequency-based** (its own UI says so):
no model, no download, no network, synchronous local computation —
cancellation is not applicable and none is offered. TokenCounter,
TextSimilarity, PromptDiff, ModelCompare, ApiCost and VramCalculator
likewise execute no model (tokenizer tables / pricing data / local
math) and are out of scope for this map beyond this note.

### apps/qr-text — Translate (`Translator.tsx` + `lib/translate-run.ts`)

| | |
|---|---|
| Models | 13 Xenova OPUS-MT pairs, all to/from English (table below) |
| Size | 98,933,769 – 136,865,393 B (~99–137 MB) per pair, HF-API measured 2026-11-16 (`apps/qr-text/src/lib/translate-run.ts`) |
| License | The Xenova repos declare **no license** in their HF metadata (API-checked 2026-11-16); upstream Helsinki-NLP OPUS-MT models are CC-BY 4.0 |
| Load | Lazy dynamic import; pipeline **promises** cached per model id in a module-level Map; a failed load evicts itself so retry works |
| Progress | Download stage: mean of per-file percentages + current file name (this component's own tracker, not the apps/ai aggregator). Inference stage: "Translating part i of n…" per paragraph |
| Cancellation | **Before Q2: NONE** — no cancel control existed at all. **After Q2: REAL-STOP between chunks** (sentence-sized chunks ≤ 400 chars, guard checked before/after every chunk call; partial output is never shown) + **DISCARD** for the chunk in flight and for a download in progress. The cancelled message states all three facts |
| Failure surface | Error line naming the model and the thrown detail; unsupported pairs and same-language pairs are reported before any download starts |

Measured OPUS-MT sizes (bytes, q8 file set, 2026-11-16):
en→ja 98,933,769 · ja→en 114,701,000 · en→es 119,377,271 ·
es→en 119,377,236 · en→fr 113,111,733 · fr→en 113,111,733 ·
en→de 111,519,780 · de→en 111,519,745 · ko→en 119,601,552 ·
en→zh 119,495,576 · zh→en 119,495,849 · en→it 136,474,044 ·
it→en 136,865,393.

### packages/engine — `audio.transcribe` (Workflow Studio step)

Same Whisper models, sizes and cache as the apps/ai speech-to-text
row; the engine owns its pipeline-promise cache at module level
(`packages/engine/src/audio.ts`). Progress: per-file fractions mapped
to one 0..1 step fraction. Cancellation: **DISCARD** — the step checks
the runner's AbortSignal before decoding and before inference, and
discards the result (throws AbortError) if the signal fired during
the in-flight call; the inference itself runs to completion in the
background. Its module header has always stated this.

### packages/engine — `text.translate` (Workflow Studio step)

Same 13 OPUS-MT models as qr-text Translate
(`packages/engine/src/language.ts`, `TRANSLATE_MODELS`). Cancellation:
**REAL-STOP between chunks** (signal checked before every chunk) +
**DISCARD** of the chunk in flight (final signal check before the
result is returned). Pair resolution errors (unknown detection,
same-language, unsupported pair) are thrown before any download.

### packages/engine — `ocr.recognize` / `ocr.recognizeAll`

| | |
|---|---|
| Engine | tesseract.js **5.1.1** (Apache-2.0), languages eng / jpn / eng+jpn |
| Load | Dynamic import inside the step; one worker created per step run and always terminated in a `finally`. Worker script, core WASM and traineddata use the library defaults — the worker script loads from the jsDelivr CDN (`tesseract.js@v5/dist/worker.min.js`, verified in the installed package's `defaultOptions.js`); no path options are set anywhere in this repo |
| Progress | Only the "recognizing text" phase reports a 0..1 fraction (loading phases deliberately ignored so the bar never runs backwards); recognizeAll reports a whole-set fraction |
| Cancellation | **REAL-STOP via worker termination**: aborting the step context terminates the worker, the pending `recognize()` rejects, and the runner reports the step as cancelled. In recognizeAll, a single page's failure is recorded and the walk continues; abort stops the walk |

### apps/media — Image OCR (`ImageOcr.tsx`)

Same tesseract.js engine and CDN defaults as the engine OCR steps,
driven directly by the component: one worker per run, terminated
after the run and again on unmount. Progress comes from the worker
logger (status text + 0..1 bar). Cancellation: **NONE** — there is no
cancel control; the user waits for completion or leaves the page
(unmount terminates the worker). Recorded here as a known gap, not
fixed in Q2 (out of this phase's scope: the tool is in apps/media,
and its per-run worker lifecycle is already leak-free).

### apps/sensors — Speech-to-text (`AudioTranscription.tsx`)

**Not on-device and not Transformers.js.** It uses the browser's Web
Speech API (`SpeechRecognition`): in Chrome/Edge the audio is sent to
the browser vendor's speech service — the tool's own copy discloses
this (Phase L). There is no model download and no local cache.
Stopping uses `recognition.stop()`, a **REAL-STOP** of the capture.
Included in this map so the repo's AI execution paths are complete;
it must never be described as a local model.

## Shared foundation (what Q2 changed)

`apps/ai/src/lib/model-run.ts` is now the canonical scaffolding for
the apps/ai model tools, replacing three hand-rolled copies:

- `RunGuard` — the generation counter (begin/cancel/isCurrent) that
  AiTranscription, ImageClassification and SemanticSearch each
  previously implemented inline around a `useRef(0)`.
- `PipelineCache` — one pipeline per model id with the shared
  creation options (wasm, q8, progress callback). A failed creation
  is not cached (retry re-downloads); a creation that completes after
  its run was cancelled **is** cached, deliberately — the bytes are
  downloaded either way, and the cancelling run discards the instance
  through its guard instead.
- Capability detection — `detectWasm` / `detectWebGpu` /
  `detectCapabilities` with an injectable environment; WebGPU counts
  only when an adapter is actually obtained. `ModelEnvironment.tsx`
  now calls these instead of its inline copies.
- Model-cache management — `modelCachePresent` / `deleteModelCache`
  over an injectable Cache Storage; deletion touches only
  `transformers-cache`. `ModelEnvironment.tsx` maps the three results
  onto its existing messages.
- `toErrorMessage` — the one-line message for an unknown thrown
  value, used with each tool's existing localized error prefix (the
  standard error surface: prefix + message, shown in one alert line).
- `DownloadProgressBar` (in `ModelEnvironment.tsx`) — the aggregate
  download bar whose markup was previously copy-pasted verbatim into
  all three model components.

Apps cannot import each other in this workspace, so
`apps/qr-text/src/lib/translate-run.ts` **mirrors** `RunGuard` (with a
header comment pointing at the canonical implementation) and adds the
chunk loop (`translateParagraphs`) plus the measured OPUS size table.
The engine keeps its own AbortSignal-based pattern — it predates the
apps' guard pattern, is at least as strong, and was not rewritten.

Staged progress, uniformly: a run reports a **download stage**
(aggregate percent + per-file lines, from `progress_callback`) and
then an **inference stage** (status text; per-text / per-chunk /
per-page counts where the loop structure provides them). No tool
fabricates within-inference progress that the library does not emit.

## Broken-state analysis (cancel safety)

- **Transformers pipelines after DISCARD-cancel:** the pipeline
  instance stays valid; the background inference finishes and its
  result is dropped by the guard. A new run may reuse the same cached
  instance while the old inference is still running — calls are
  independent promises, so results cannot cross between runs; the
  cost is CPU contention on the main thread until the old call
  finishes. No state corruption path was found, so no re-architecture
  was done; the guard is the mitigation and it is now shared.
- **qr-text pipeline promise cache:** the first loader's progress
  callback is retained by the cached promise. Since Q2 the callback
  is generation-gated (`progressGenRef`), so a cancelled run's
  download can no longer write progress into a later run's UI.
- **Tesseract workers:** engine steps terminate the worker on abort
  and in a `finally` (terminate is idempotent there); the media tool
  terminates per run and on unmount. No leaked-worker path found.
- **Model cache deletion while a model is loaded:** deleting
  `transformers-cache` does not invalidate in-memory pipeline
  instances (they keep working; the next page load re-downloads).
  This is the library's behavior and the delete note in
  `ModelEnvironment` does not claim otherwise.

## Claims vs reality (found in Q2, fixed in Q2 unless noted)

1. **Translate cancellation did not exist** (known Phase H gap).
   Implemented: REAL-STOP between chunks + DISCARD in flight, with
   copy that says so in all 12 locales.
2. **Translate's download notice said "tens of megabytes"** in all 12
   locales. The measured pair sizes are ~99–137 MB. The notice now
   shows the pair's measured size and measurement date.
3. **Whisper model labels in AiTranscription understated/overstated
   sizes:** "Tiny ~40 MB" (measured 43.6 MB) and "Base ~140 MB"
   (measured 79.7 MB — the label appears to have carried the
   unquantized size). Labels corrected to ~44 MB / ~80 MB in all 12
   locales.
4. **AiTranscription imported `ModelDownloadSize` but never rendered
   it, and never rendered `ModelEnvironment`** — the speech-to-text
   page was the only model tool without the measured-size line and
   the environment/cache panel. Both are rendered now, matching the
   other two tools.
5. The engine `text.translate` doc comment also said "tens of
   megabytes"; corrected to the measured range.

## What remains unverifiable from this environment

Real model inference for the four Transformers.js tools (translate,
image-classification, ai-transcription, semantic-search) still
cannot be exercised here: this VM cannot download models from the
Hugging Face CDN and neither can the sandbox browser (see
AGENTS.md). Q2 changed loading/cancellation scaffolding and copy;
the inference calls themselves are byte-identical to before. Those
tools' registry status therefore stays exactly as it was — Q2 claims
code-level verification only (unit tests, typecheck, production
build), never a browser run.
