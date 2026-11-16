# Video Frame Extractor

- **URL**: https://video.yunedia.com/stills (ja: /ja/stills)
- **Purpose**: Capture still frames from a video at the current position, every N seconds, or N evenly spaced positions, and download them as PNG/JPEG (individually or as one ZIP).
- **Inputs**: One video file; capture mode; interval or frame count; image format.
- **Processing**: Browser-native. The page seeks an HTML `<video>` element (`lib/capture.ts` `seekTo`/`captureFrameAt`) and draws each frame to a canvas at native resolution. Capture planning (interval midpoints, evenly spaced midpoints, 200-frame cap) is pure logic in `lib/frames.ts` with unit tests. Batch download uses the STORE ZIP writer in `lib/zip.ts` (copied from apps/media; header note marks the copies that must not drift).
- **Limits**: At most 200 frames per run; frames are held in memory until downloaded or cleared. Videos whose codec the browser cannot decode (e.g. some HEVC) cannot be captured.
- **Storage**: None. Object URLs are revoked when captures are cleared or the component unmounts.
- **Privacy**: The video never leaves the device; no network calls after page load.
- **Ads**: Disabled on this page (registry `ads: false`).

```mermaid
flowchart LR
  A[Video file] --> B[Plan capture times - frames.ts]
  B --> C[Seek video element + draw to canvas]
  C --> D[PNG / JPEG blobs]
  D --> E[Single downloads / ZIP of all frames]
```
