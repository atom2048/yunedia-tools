# PDF Tools

- **URL**: https://pdf.yunedia.com/ (ja: /ja/)
- **Purpose**: A client-side PDF workbench: merge, split, rotate, extract pages, convert PDF pages to PNG images, and build a PDF from images.
- **Inputs**: PDF files (merge accepts several; split/rotate/extract/PDF-to-images take one), a 1-based page-range text such as `1-3,5,8-10`, a rotation angle (90/180/270) and scope, a render scale (1×/1.5×/2×), and PNG/JPEG image files for the images-to-PDF operation.
- **Processing**: Page operations use pdf-lib (`PDFDocument.load`, `copyPages`, `setRotation(degrees(...))`, `embedPng`/`embedJpg`, `save`). PDF-to-images rasterizes with pdf.js (pdfjs-dist v4): the worker is bundled via `pdfjs-dist/build/pdf.worker.min.mjs?url` and assigned to `GlobalWorkerOptions.workerSrc`; each page is rendered to a canvas and encoded as PNG. Results are delivered as Blob downloads whose names derive from the source file (`<name>-merged.pdf`, `<name>-split.pdf`, `<name>-rotated.pdf`, `<name>-extract.pdf`, `<name>-page-<n>.png`, `<name>-images.pdf`). Page ranges are parsed by `src/lib/files.ts` (`parsePageRanges`), which keeps the written order and rejects out-of-bounds values.
- **Limits**: Total input across selected files is capped at 50 MB. Files that fail to parse (corrupt or password-protected) are reported by name and nothing is produced from them.
- **Storage**: None. File bytes live in page state only and are released on reload; rendered PNG object URLs are revoked when replaced or on unmount.
- **Privacy**: Fully client-side. No file, file name or page content ever leaves the device; there is no upload endpoint. Merge/split/extract copy pages with pdf-lib, so form field values and some annotations may not carry over — this is stated on the page.
- **Ads**: Disabled on this page (registry `ads: false`).

```mermaid
flowchart LR
  A[User selects files] --> B{Operation}
  B -->|Merge / Split / Extract| C[pdf-lib: load + copyPages]
  B -->|Rotate| D[pdf-lib: setRotation]
  B -->|Images to PDF| E[pdf-lib: embedPng / embedJpg]
  B -->|PDF to images| F[pdf.js: render page to canvas]
  C --> G[save as Blob download]
  D --> G
  E --> G
  F --> H[PNG thumbnails + per-page downloads]
```
