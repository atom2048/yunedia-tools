# Image Tools

- **URL**: https://image.yunedia.com/ (ja: /ja/)
- **Purpose**: A canvas image editor: resize, rotate, flip, apply a basic filter, convert format and download, with the true output size shown before downloading.
- **Inputs**: One image file (file picker or drag & drop), target width/height in pixels with an aspect-ratio lock and 25/50/75/100% presets, rotation in 90° steps, horizontal/vertical flips, a filter (none, grayscale, sepia, invert), an output format (PNG/JPEG/WebP) and a quality value for JPEG/WebP.
- **Processing**: The image is drawn onto an intermediate canvas at natural size with the rotation/flip transform applied, then drawn into the output canvas at the target size. Filters are applied per-pixel over `ImageData` (luminance for grayscale, the standard sepia matrix, channel inversion) instead of CSS-style canvas filters, so results are identical across browsers. The output canvas keeps a full-resolution backing store and is only scaled by CSS for preview. On every settings change the canvas is re-encoded with `toBlob`, so the displayed byte size is the exact size of the downloadable file.
- **Limits**: Output dimensions are clamped to 1–16384 px per side by the inputs. Very large photos are processed at full resolution, which can be slow on low-end devices.
- **Storage**: None. The source object URL and the output object URL live in page state and are revoked when replaced or on unmount.
- **Privacy**: Fully client-side; the image is never sent anywhere. JPEG output has no alpha channel, so transparent pixels become black — the page notes this and recommends PNG/WebP for transparency.
- **Ads**: Disabled on this page (registry `ads: false`).

```mermaid
flowchart LR
  A[Image file / drop] --> B[Intermediate canvas: rotate + flip at natural size]
  B --> C[Output canvas: draw at target size]
  C --> D[Per-pixel filter]
  D --> E[toBlob with format + quality]
  E --> F[Exact output size + download link]
```
