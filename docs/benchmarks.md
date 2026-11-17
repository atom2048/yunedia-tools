# BENCHMARKS — quantitative performance baselines (Phase Q1)

Measured: 2026-11-16 19:10–19:15 JST (two full harness runs, plus
targeted follow-up experiments; numbers below are the second run,
cross-checked against the first — all medians agreed within ~5%).
Harness: `scripts/bench/run.mjs`; raw output of the recorded run:
`scripts/bench/results.json`.

## Environment and honesty labels

- Node v24.22.1, linux x64, run inside the development VM: **shared
  vCPU with a quota of roughly 1.5 cores and 6 GiB RAM**, and other
  workstreams were active on the same VM during measurement (visible
  as inflated max values on a few cases; medians were stable).
- These are **lab measurements of compute kernels in Node**. They are
  not field data: no LCP / INP / CLS, no browser rendering, no
  network, no device thermal behavior. A typical end-user CPU is
  several times faster per core than this throttled VM, so absolute
  times here are pessimistic; relative comparisons between cases are
  the durable signal.
- Bundle sizes are **not** re-measured here. Initial-JS budgets live
  in `docs/PERFORMANCE.md` and `scripts/check-perf-budget.py`; this
  document covers run-time compute, which those budgets do not see.

## Method

- Per case: 2 warmup runs, then 7 timed runs; the table shows
  median / min / max. The workflow pair (runner vs direct calls) is
  measured interleaved over 15 rounds because sequential blocks
  proved noisy enough to invert the ordering in an early harness run.
- Peak memory is the `process.memoryUsage().heapUsed` delta sampled
  around the timed runs after a best-effort GC — **approximate**,
  useful for spotting order-of-magnitude retention, not for budgeting.
- Every case verifies its output (row counts, page counts, validity
  verdicts) inside the harness; a wrong result fails the run.
- Classification used below:
  - **engine-real** — the actual `@yunedia/engine` `StepDef.run()`
    code the Workspace Studio executes in the browser.
  - **portal implementation** — `apps/portal/src/lib/search.ts`
    imported verbatim (no replication), run over the real published
    `search-index.json` (126 entries).
  - **pure function** — the `@yunedia/core-*` function that the tool
    and the engine step are thin wrappers over.
  - **NOT MEASURED** — no honest Node measurement exists; reason
    stated, no substitute number invented.

## Results

| Case | Class | Input | Median | Min | Max | Peak heap Δ |
|---|---|---|---:|---:|---:|---:|
| search-index.json load + parse | portal implementation | 126 entries | 4.1 ms | — | — | — |
| Search: exact `calculator` | portal implementation | 126 entries | 1.2 ms | 1.0 | 6.0 | 0.6 MiB |
| Search: exact multi-token `pdf merge` | portal implementation | 126 entries | 4.0 ms | 2.6 | 5.7 | 1.5 MiB |
| Search: typo/fuzzy `calculater` | portal implementation | 126 entries | 19.9 ms | 19.3 | 37.2 | 7.3 MiB |
| Search: zero-result `zxqvbnm` | portal implementation | 126 entries | 27.1 ms | 26.6 | 32.4 | 7.4 MiB |
| Search: Japanese `電卓` | portal implementation | 126 entries | 1.5 ms | 1.4 | 1.6 | 1.0 MiB |
| Search: `suggestTools` (zero-result follow-up) | portal implementation | 126 entries | 5.7 ms | 5.3 | 6.0 | 5.2 MiB |
| Character + word + sentence count | pure function (`core-text` `countText`) | 1,048,662 B text | **465 ms** | 411 | 513 | ~100 MiB |
| `data.jsonValidate` step | engine-real | 1,048,624 B JSON | 7.0 ms | 6.9 | 7.4 | 1.6 MiB |
| `data.jsonFormat` step (indent 2) | engine-real | 1,048,624 B JSON | 11.5 ms | 11.5 | 11.8 | 3.1 MiB |
| `data.csvToJson` step | engine-real | 10,000 rows / 419,601 B CSV | 8.9 ms | 6.9 | 17.1 | 11.4 MiB |
| `pdf.merge` step | engine-real (pdf-lib) | 10 PDFs × 5 pages = 50 pages | 7.0 ms | 6.5 | 8.0 | 2.4 MiB |
| `pdf.fromImages` step, photo-like PNG | engine-real (pdf-lib `embedPng`) | 10 × 2000×1500 PNG, 8,272,995 B each | **11,588 ms** | 11,298 | 12,008 | 0.1 MiB |
| `pdf.fromImages` step, smooth PNG | engine-real (pdf-lib `embedPng`) | 10 × 2000×1500 PNG, 654,395 B each | **2,903 ms** | 2,837 | 3,078 | 1.2 MiB |
| Workflow `text.count → text.summarize → text.diff` via runner | engine-real (runner, cache cleared per run) | 65,790 B text | 32.3 ms | 28.8 | 56.5 | — |
| Same 3 steps, direct sequential calls | engine-real (no runner) | 65,790 B text | 31.3 ms | 27.5 | 42.3 | — |
| `image.compress` step | **NOT MEASURED** | 2000×1500 PNG | — | — | — | — |
| `image.resize` step | **NOT MEASURED** | 2000×1500 PNG | — | — | — | — |

Thresholds applied for the analysis below (stated in advance of the
findings, chosen for interactive tools): search ≤ 50 ms per query on
this VM; a single-shot document operation ≤ 1 s at the stated input
size; runner overhead ≤ 10% of chain time.

## Findings

### F1 — `pdf.fromImages` with PNG photos is the slowest measured operation by two orders of magnitude (exceeds threshold)

Embedding ten 2000×1500 PNGs takes **11.6 s** for photo-like
(high-entropy) PNGs and **2.9 s** even for smooth, highly
compressible PNGs of identical dimensions — i.e. roughly **1.16 s
and 0.29 s per photo** on this VM. Follow-up experiments isolate the
cause:

- 1 × noisy 2000×1500 PNG: 1,217 ms; 1 × noisy 1000×750 PNG: 279 ms.
  Cost scales with pixel count and with pixel entropy.
- The step embeds PNGs through pdf-lib's `embedPng`, which **decodes
  the PNG's pixel data and re-encodes it with a pure-JS flate
  implementation** instead of copying the already-compressed IDAT
  stream. JPEG inputs take `embedJpg`, which embeds the stream
  directly and does not pay this cost.

This is a library characteristic, not a code bug, and no code was
changed. User-facing consequence: an images→PDF conversion (or the
Workspace "Images to PDF" preset) built from PNG photos is slow —
on a typical end-user CPU expect roughly 0.3–0.5 s per large photo,
so a 10-photo batch still takes several seconds. Options if this is
ever prioritized: surface progress per page (the step already emits
progress events), prefer JPEG passthrough where the source allows
it, or offer a downscale-before-embed option. Do not mistake the
2.9 s smooth-PNG figure for the typical case: phone photos saved as
PNG behave like the noisy fixture, not the gradient.

### F2 — `countText` is the steepest text kernel: 465 ms and ~100 MiB transient heap per 1 MiB

`countText` (`packages/core-text`) makes five `Intl.Segmenter`
passes over the input (grapheme, word, sentence, plus grapheme
variants for the no-whitespace and report counts), two of which
materialize segment arrays via spread. At 1 MiB that is 465 ms on
this VM and a ~100 MiB transient heap delta (approximate measure).
It stays under the 1 s threshold, and realistic counter inputs are
far smaller (the 64 KiB workflow chain that includes a count
completes in ~32 ms total), so this is a watch item, not a defect:
if large-paste usage grows, the levers are fewer passes (derive the
variant counts from one segmentation) or chunked async counting.

### F3 — The fuzzy search fallback is the most expensive search path (watch item)

Exact queries cost 1.2–4.0 ms over all 126 entries. When exact hits
fall below 3, the typo-tolerant fallback scans every tool's field
tokens in every locale with bounded Damerau-Levenshtein: ~20 ms for
a typo query and ~27 ms for a zero-result query on this VM, plus
~6 ms if `suggestTools` runs. All within the 50 ms threshold here,
and several times cheaper on real hardware, but the cost grows
linearly with registry size × locales, so it is the first place to
re-check as the tool count grows. Search compute is otherwise a
non-issue next to the portal's known bundle-size findings in
`docs/PERFORMANCE.md` (the 312 KiB index chunk); nothing in these
numbers argues for changing the search design.

### Healthy results

- Runner overhead is ≈1 ms on a 31 ms chain (~3%, within noise):
  the WorkflowRunner's caching/validation layer is not a performance
  concern.
- JSON validate (7 ms/MiB), JSON format (11.5 ms/MiB), CSV→JSON for
  10,000 rows (8.9 ms), and PDF merge of 50 pages (7.0 ms) are all
  far inside budget; heap deltas are proportionate to input size.
- Search-index load + parse is ~4 ms for 126 entries.

## NOT MEASURED, with reasons

- **`image.compress` / `image.resize` (engine steps)** — the harness
  invokes both steps on a real 2000×1500 PNG artifact and records
  the refusal verbatim: `Step "image.compress" requires a DOM
  environment (canvas APIs unavailable)`. The steps decode and
  re-encode through the browser's canvas implementation and the
  browser's own JPEG/WebP/PNG codecs. Node has neither, and no
  library in this repo's dependency tree is the implementation the
  steps use, so a substitute (e.g. a native encoder the product
  never runs) would be a fabricated proxy. These need a browser-side
  benchmark (Playwright in CI) if numbers are ever required.
- **OCR, audio transcription, on-device AI inference** — not covered
  by this harness: they run on WASM/worker stacks inside a browser
  and cannot be executed meaningfully in Node here. They belong to
  the AI execution foundation work (Phase Q2), not to Q1's Node
  kernel measurements.

## How to re-run

```bash
cd ~/workspace/yunedia-tools
node scripts/bench/run.mjs
```

Runs green end-to-end with no setup (fixtures are generated in
memory; nothing is written except `scripts/bench/results.json`).
Expect ~2–3 minutes on this VM, most of it the `pdf.fromImages`
cases. Compare medians, not maxima — the VM is shared and maxima
absorb other tenants' load. If a median moves materially, update
this file with the new run's date and environment rather than
editing numbers in place.

## Phase V (2026-11-17): JPEG-first image→PDF — before / after

Measured: 2026-11-17 ~07:30–07:40 JST. **Lab measurements on this
VM** (same shared ~1.5-core / 6 GiB sandbox as Q1), but unlike Q1
this run is **browser-side by necessity**: the new code path uses
the browser's native image codecs, which Node does not have. The
harness bundles the real `@yunedia/engine` `pdf.fromImages` step
from source (esbuild) and runs it in local headless Chromium
(chrome-headless-shell via Playwright) against locally served
fixtures; before and after use the identical harness, fixtures and
machine. Big cases: 2 timed runs each (ranges shown). Small cases:
single runs. Absolute times are pessimistic versus end-user
hardware, as in Q1; the before/after ratios are the signal.

Fixtures (synthetic, generated for this run): photo-like PNGs —
smooth color field + texture + per-pixel sensor noise — at
4032×3024 (29.3 MiB each, ×3) and 2000×1500 (7.4 MiB each, ×20);
a 2000×1500 RGBA photo with a real transparent cut-out (8.3 MiB);
a flat-color 1440×900 screenshot-like PNG (6.9 KiB); the repo's
320×240 test PNG; an EXIF-orientation-6 JPEG (stored 1200×800);
a plain 2000×1500 JPEG.

### What changed

`pdf.fromImages` and the media app's Images→PDF panel now share
`prepareImageForPdfEmbed` (`packages/engine/src/image-embed.ts`):
JPEG passes through; small or palette PNGs pass through; anything
else is decoded once and sampled — transparency or line-art-like
content stays PNG, photographic content is re-encoded as JPEG
(quality 0.85, long edge capped at 3000 px) and embedded via
`embedJpg`. Full decision rules are in the module header.

### Results

| Case | Before | After | Note |
|---|---:|---:|---|
| 1 × 4032×3024 photo PNG, step total | 4,521–5,748 ms; PDF 35.1 MiB | 392–505 ms; PDF 1.6 MiB | ≈11× faster, ≈22× smaller |
| — of which `embedPng` alone | 1,280–2,242 ms | — | native decode + JPEG encode + `embedJpg` ≈ 375–432 ms total |
| — of which `doc.save()` | 3,322–3,468 ms | (in the ≈0.1 s remainder) | the 35 MiB re-flated stream dominated save; a 1.6 MiB JPEG stream does not |
| 3 × 4032×3024 photos | 14,052–14,855 ms; 105.1 MiB | 1,143–1,173 ms; 4.8 MiB | ≈13× faster |
| 20 × 2000×1500 photos | 23,370 ms (≈1.17 s/img — matches Q1's Node figure of 1.16 s/img, cross-validating the harness); 172.9 MiB | 2,585 ms (≈0.13 s/img); 19.5 MiB | ≈9× faster; completed, JS heap flat before/after |
| Mixed batch (photo + transparent photo + screenshot + small PNG) | 6,236 ms; 43.7 MiB | 1,798 ms; 10.3 MiB | page order and per-page aspect preserved; only the photo page changed format/size (3000×2250) |
| Transparent photo (2000×1500 RGBA) | 1,330 ms; 8.63 MiB | step 1,515 ms; 8.63 MiB | stays PNG by design; time is `embedPng` + `save()` of the full-size lossless page, unchanged in profile |
| Screenshot-like PNG | 212 ms; PDF 15,839 B | 144 ms; PDF 15,839 B | PNG passthrough — output size identical |
| Small PNG (320×240) | 10 ms | 10 ms | PNG passthrough |
| EXIF-orientation JPEG | 5 ms; page 1200×800 | 4 ms; page 1200×800 | passthrough keeps stored geometry, exactly as before (see EXIF note) |
| Plain JPEG photo | 11 ms | 7 ms | passthrough, as before |

### Correctness checks run with the numbers

- Output PDFs re-open in pdf-lib with the expected page counts,
  order, and aspect ratios everywhere; photo pages are 3000×2250
  (the 4032×3024 source scaled by the stated cap, 4:3 preserved).
- The embedded photo stream is `DCTDecode` 3000×2250 and its mean
  color matches the source within 1/255 per channel; the
  transparent photo and screenshot embed as `FlateDecode` at full
  original size with identical mean color.
- 17 new unit tests cover the format decision (transparency,
  small, palette, full-color photo, textured-grayscale photo,
  flat scan, mid-color), the PNG header parser, and the DOM-free
  passthrough/rejection paths; the full repo sweep is green
  (625 tests, up from 608 — the +17 are these).

### Honest caveats

- The transparent-photo case did **not** get faster, by design:
  lossless PNG embedding of a 3 MP image still costs ~0.3 s of
  `embedPng` plus a `save()` proportional to its 8.6 MiB stream.
  That is the price of not flattening alpha onto a guessed
  background.
- Large low-color captures (e.g. a 4K screenshot) also stay PNG
  and keep the smooth-PNG embed cost (~0.1 s/MP measured in Q1);
  crisp text was chosen over speed there.
- EXIF: passthrough formats (JPEG, small/palette PNG) keep the
  previous behavior byte-for-byte — embedded streams carry their
  stored geometry and PDF renderers do not apply EXIF orientation.
  Images that go through the decode path (re-encoded JPEGs, and
  non-PNG/JPEG formats converted to PNG) come out in display
  orientation because `createImageBitmap` applies EXIF orientation
  by default; page geometry matches the displayed image.
- Q1's F1 is therefore resolved for photographic input, which was
  the measured pain; it remains open, deliberately, for large
  transparent and line-art PNGs.
