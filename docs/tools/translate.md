# On-device Translator (translate.yunedia.com)

- Tool ID: `translate` / App: `apps/qr-text` / Island: `Translator.tsx`
- Purpose: Translate text between English and eight other languages with
  small OPUS-MT models that run entirely in the browser. Free, no account.

## Processing

Translation uses Transformers.js (`@huggingface/transformers` v3) with the
`translation` pipeline, `device: "wasm"` and `dtype: "q8"`. The library is
loaded only through a dynamic `import()` inside the load handler, so none
of it is in the initial page bundle. `env.allowLocalModels` is set to
`false`: model files always come from the Hugging Face Hub.

Pipelines are cached per model id in a module-level `Map`, so switching
back to an already-used pair in the same page session does not reload the
model. A failed load removes its cache entry so the user can retry.
Download progress is reported through `progress_callback` and shown as an
aggregate bar over the files seen so far.

Input is capped at 2,000 characters. Because OPUS-MT models degrade on
long inputs, text is split before translation: paragraphs are kept apart
(so line breaks survive), each paragraph is segmented into sentences
(`Intl.Segmenter` where available, a punctuation-based fallback
otherwise), and sentences are packed into chunks of at most 400
characters without breaking a sentence — except a single sentence longer
than 400 characters, which is hard-split at a word boundary where
possible. Chunks are translated sequentially and joined with a space, or
with no space when the target is Japanese or Chinese.

## Supported pairs

Only pairs to or from English are offered. Every other pair (and the
same-language case) produces an explicit message in the UI instead of a
silent failure; for non-English pairs the message suggests routing
through English in two steps.

| Pair | Model ID |
|---|---|
| English → Japanese | `Xenova/opus-mt-en-jap` |
| Japanese → English | `Xenova/opus-mt-ja-en` |
| English → Spanish | `Xenova/opus-mt-en-es` |
| Spanish → English | `Xenova/opus-mt-es-en` |
| English → French | `Xenova/opus-mt-en-fr` |
| French → English | `Xenova/opus-mt-fr-en` |
| English → German | `Xenova/opus-mt-en-de` |
| German → English | `Xenova/opus-mt-de-en` |
| Korean → English | `Xenova/opus-mt-ko-en` |
| English → Chinese | `Xenova/opus-mt-en-zh` |
| Chinese → English | `Xenova/opus-mt-zh-en` |
| English → Italian | `Xenova/opus-mt-en-it` |
| Italian → English | `Xenova/opus-mt-it-en` |

Chinese is treated as the single `zh` written language that
`opus-mt-en-zh` / `opus-mt-zh-en` handle (Simplified characters in
practice); there is no separate Traditional Chinese model.

## Storage

Nothing is written to localStorage or IndexedDB by this tool. Downloaded
model files are cached by the browser's HTTP cache / Cache Storage under
Hugging Face URLs, managed by Transformers.js. Input and output text
live only in page state and disappear when the page is left.

## Privacy

The text being translated never leaves the device. The only network
traffic is the one-time download of the selected pair's model files from
Hugging Face (and the Transformers.js runtime from this site's own
bundle). Before a not-yet-downloaded pair is used, the page shows a
notice naming the exact model id that will be fetched.

## Behaviour notes

The default pair follows the page locale: Japanese pages start with
Japanese → English, other pages with English → Japanese. The swap button
exchanges the two languages and, if a translation exists, moves it into
the input for reverse translation. While a model is downloading or a
translation is running, the language selects and buttons are disabled so
a pair cannot change mid-flight. Errors — a missing model, a failed
download, a runtime failure — are shown as a plain message naming the
model and the underlying error, never swallowed.

## Limitations

- Translation quality is that of small OPUS-MT models: noticeably below
  large cloud translators, especially for long, idiomatic, domain-specific
  or low-resource text. Results are drafts, not polished translations.
- The 400-character chunking keeps each chunk inside the models' comfort
  zone, but cross-sentence context (pronouns, terminology consistency)
  can be lost between chunks.
- First use of each pair downloads tens of megabytes and starts a
  WebAssembly runtime, so it is slow on weak devices or connections.
  Inference also runs on the main WASM runtime and can take seconds per
  chunk on low-end hardware.
- Existence of every Xenova ONNX build in the table above has not been
  re-verified model by model; if a model id does not resolve on the Hub,
  that pair reports a load error in the UI rather than failing silently.
  The Korean, Portuguese and Italian→English builds in particular should
  be confirmed during the verification pass.
- `zh` output script (Simplified vs Traditional) is whatever the OPUS-MT
  model produces; there is no script conversion.

## Flow

```mermaid
flowchart LR
  A[Select pair] --> B{Pair supported?}
  B -- No --> C[Show unavailable / same-language message]
  B -- Yes --> D{Model cached?}
  D -- No --> E[Dynamic import Transformers.js]
  E --> F[Download model from Hugging Face, progress shown]
  D -- Yes --> G[Reuse cached pipeline]
  F --> G
  G --> H[Split into paragraphs and sentence chunks ≤ 400 chars]
  H --> I[Translate chunks sequentially on-device]
  I --> J[Join chunks, restore paragraph breaks]
  J --> K[Show output, copy button]
```
