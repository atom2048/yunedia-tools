# Image OCR

- **URL**: https://image.yunedia.com/ocr (ja: /ja/ocr)
- **Purpose**: Extract text from one or more images with on-device OCR (English, Japanese, or both), keeping each image's text separate and editable, then copy or download per page or all pages together.
- **Inputs**: One or more image files and a language selection (`eng`, `jpn`, `eng+jpn`).
- **Processing**: Uses tesseract.js v5: `createWorker(lang, OEM.DEFAULT, { logger })` creates a Web Worker, the logger drives the status label and progress bar (engine load, language data load, recognition), `worker.recognize(file)` returns the text, and the worker is terminated afterwards (also on unmount).
- **Page mapping (multi-image, Phase O3)**: Each selected image is one "page", in selection order. One worker is created per run and reused across the pending pages sequentially. A page whose recognition throws is marked with an error and the remaining pages still run. Each page's result lives in its own editable textarea with per-page copy and `.txt` download; "Download all" concatenates the pages in order with `--- Page N: <file name> ---` separators into one `.txt`. Changing the language marks finished pages as pending again (their text stays visible until re-recognized). Pages can be removed individually before or after recognition.
- **CDN note (stated on the page)**: Recognition itself runs entirely on-device in the worker, and the image is never uploaded. However, on the first run the OCR engine (tesseract core + worker script) and the selected language traineddata are downloaded from the Tesseract CDN (jsDelivr), because tesseract.js loads them from its default CDN paths. The browser caches them, so later runs start quickly and usually work offline until the cache is cleared.
- **Limits**: Accuracy depends on image quality; large, high-contrast print works best. Handwriting is poorly supported. There is no server fallback by design.
- **Storage**: None. Each page's preview object URL is revoked when that page is removed or on unmount; recognized text exists only in page state.
- **Privacy**: The image and the recognized text never leave the device. The only network traffic is the one-time engine/language download described above.
- **Ads**: Disabled on this page (registry `ads: false`).

```mermaid
flowchart LR
  A[Image file] --> B[createWorker with logger]
  B --> C[First run: engine + language data from jsDelivr CDN]
  C --> D[worker.recognize in Web Worker]
  B --> D
  D --> E[Editable text result]
  E --> F[Copy / download .txt]
```
