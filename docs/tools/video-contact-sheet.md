# Video Contact Sheet

- **URL**: https://video.yunedia.com/contact-sheet (ja: /ja/contact-sheet)
- **Purpose**: Compose a grid of evenly spaced frames from a video into a single PNG contact sheet (thumbnail strip).
- **Inputs**: One video file; frame count (max 200); column count; cell width in px.
- **Processing**: Browser-native. Grid geometry is computed by `contactSheetLayout` in `lib/frames.ts` (unit-tested); frames are sampled at segment midpoints (`evenlySpacedTimes`), sought via `lib/capture.ts`, and drawn into one canvas at the source aspect ratio. Export is a single PNG via canvas `toBlob`.
- **Limits**: Very large grids (many frames × wide cells) produce very large images and can exhaust canvas memory; the page advises moderate cell widths.
- **Storage**: None. The result object URL is revoked when replaced or on unmount.
- **Privacy**: The video never leaves the device; no network calls after page load.
- **Ads**: Disabled on this page (registry `ads: false`).

```mermaid
flowchart LR
  A[Video file] --> B[Evenly spaced times - frames.ts]
  B --> C[Seek + draw each frame into grid canvas]
  C --> D[Single PNG contact sheet]
```
