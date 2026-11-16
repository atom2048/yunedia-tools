# Document Scan

- **URL**: https://image.yunedia.com/scan (ja: /ja/scan)
- **Purpose**: Turn a photo of a paper document into a flat, cleaned-up scan: detect the page corners, correct the perspective, enhance readability, and export the pages as images or a combined PDF. Everything runs in the browser; the photo never leaves the device.
- **Inputs**: One image file (`accept="image/*"`). Files larger than 50 MB are rejected (`MAX_TOTAL_BYTES` in `apps/media/src/lib/files.ts`, checked in `DocumentScan.tsx`). After loading, the four corner handles can be dragged to correct the automatic detection before applying.
- **Processing**: Pure helpers in `apps/media/src/lib/scan.ts` (unit-tested): `detectDocumentQuad` proposes the page corners, `solveHomography` / `applyHomography` compute the perspective transform, `warpPerspective` resamples the image into a rectangle sized by `quadOutputSize`, and `enhanceDocument` / `toBlackAndWhite` (Otsu threshold via `otsuThreshold` on `grayscaleValues`) produce the cleaned output. Scanned pages can be collected and downloaded as a single PDF (pdf-lib, shared with PDF Tools).
- **Limits**: One photo at a time; 50 MB per file. Detection is a heuristic — low-contrast or cluttered backgrounds can produce a wrong quad, which is why the corners stay manually adjustable and the tool never crops silently.
- **Storage**: None. The image and the scanned pages live in page state only and are released on reload (registry `storage: none`).
- **Privacy**: Fully client-side. No image, file name or page content is uploaded anywhere.
- **Ads**: Disabled on this page (registry `ads: false`).
- **Verification state**: The scan math is verified outside the browser against synthetic fixtures (identity warp reproduces source pixels exactly; a known trapezoid maps with max error 2.84e-14; Otsu on a bimodal fixture separates correctly; corner detection lands within 2.2 px on synthetic document photos and returns null on a blank image). Accuracy on real photographs is **not** verified — that needs a real device with real paper documents (see `docs/final-audit-3.0.md`).

```mermaid
flowchart LR
  A[Photo image file] --> B[detectDocumentQuad]
  B --> C[User adjusts corners]
  C --> D[warpPerspective via homography]
  D --> E{Enhance}
  E -->|color| F[enhanceDocument]
  E -->|B/W| G[toBlackAndWhite via Otsu]
  F --> H[Download image / add page to PDF]
  G --> H
```
