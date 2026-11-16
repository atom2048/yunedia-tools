# PDF Tools

- **URL**: https://pdf.yunedia.com/ (ja: /ja/)
- **Purpose**: A client-side PDF workbench: merge, split, rotate, extract pages, convert PDF pages to PNG images, build a PDF from images, and organize pages (reorder/delete with thumbnails) while editing the document information (metadata).
- **Inputs**: PDF files (merge accepts several; split/rotate/extract/PDF-to-images/organize take one), a 1-based page-range text such as `1-3,5,8-10`, a rotation angle (90/180/270) and scope, a render scale (1×/1.5×/2×), PNG/JPEG image files for the images-to-PDF operation, and metadata field edits on the Organize tab.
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

## Organize tab + metadata (Phase O3)

- **Inputs**: One PDF, per-page delete/reorder choices, and metadata field edits (Title, Author, Subject, Keywords, Creator). The tab also shows the file name, page count, and file size.
- **Processing**: Pure page-order logic lives in `src/lib/pdf-pages.ts` (unit-tested): the order is a list of 0-based source page indices; `deletePageAt` / `movePage` return new lists and never mutate; `validatePageOrder` rejects empty orders and non-integer, out-of-range, or duplicate entries. Thumbnails are rendered with pdf.js from a single shared document (one parse for the whole grid, destroyed when the file changes); rendering is capped at the first 100 source pages — pages beyond that show a placeholder card but remain fully reorderable and deletable, and the cap is stated on the page. The metadata form is seeded from the loaded document's own pdf-lib getters (`getTitle` / `getAuthor` / `getSubject` / `getKeywords` / `getCreator`). Saving builds a new document with `copyPages(src, order)` in the chosen order, writes the five fields back with the matching setters (`setKeywords` receives the list produced by `splitKeywords`, which splits the field on commas or semicolons), sets the modification date to the save time, and downloads the result as `<name>-organized.pdf`.
- **Limits**: The shared loader's 50 MB total input cap applies. As with merge/split/extract, `copyPages` means form field values and some annotations may not carry over.
