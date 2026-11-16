# Image Classification (ai.yunedia.com)

- Tool ID: `image-classification` / App: `apps/ai` / Island: `ImageClassification.tsx`
- Purpose: Classify an image with an on-device vision model and show
  the top-5 labels with scores. Free, no account.

## Processing

Transformers.js `image-classification` pipeline with
`Xenova/vit-base-patch16-224`, loaded lazily via dynamic `import()`
inside the click handler (never at module top level), with
`device: "wasm"` and `dtype: "q8"`. The pipeline instance is cached in
a module-level variable. The selected image is passed as an object URL
created from the local file; `top_k: 5` results are rendered with
score bars. Download progress is reported per file through
`progress_callback`.

Before the first run the page states that the model will be
downloaded from Hugging Face, and that afterwards everything runs
on-device. Labels are the 1,000 ImageNet-1k classes in English;
the page notes that scores are model confidence, not correctness.

## Storage

None. The object URL is revoked when a new image is chosen.

## Privacy

The image never leaves the device. The only network traffic is the
one-time model download from Hugging Face (cached by the browser
afterwards).

## Behaviour notes

Errors from model loading or inference are shown verbatim with an
error prefix instead of failing silently. There are no sample images
and no URL input: local files only, by design, so nothing about the
user's images is ever fetched or sent.

## Flow

```mermaid
flowchart LR
  A[Local image file] --> B[Object URL + preview]
  B --> C{Model cached?}
  C -->|No| D[Download from Hugging Face with progress]
  C -->|Yes| E[Classify on-device]
  D --> E
  E --> F[Top-5 labels + score bars]
```
