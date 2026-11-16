# Video Rotate & Flip

- **URL**: https://video.yunedia.com/rotate (ja: /ja/rotate)
- **Purpose**: Rotate a video 90° clockwise or counter-clockwise, rotate 180°, or flip it horizontally or vertically, baking the change into the pixels.
- **Inputs**: One video file; one operation.
- **Processing**: The shared ffmpeg.wasm engine (@ffmpeg/ffmpeg 0.12.15 + @ffmpeg/core 0.12.10, single-thread build, no SharedArrayBuffer/COOP-COEP requirement) is self-hosted under `/ffmpeg/` on this subdomain (5 files, 32,350,656 bytes total, measured 2026-11-16) and loads only after the user presses the explicit load button that states that size. Progress comes from ffmpeg `progress` events aggregated across passes; cancel terminates the worker (`FFmpeg.terminate()`) and the next run re-initializes it (generation guard in `lib/ffmpeg-engine.ts`, following the apps/ai model-run pattern). Files over 100 MB show a memory warning before processing. Argument construction is pure and unit-tested in `lib/ffmpeg-args.ts`. Filter mapping is in `buildRotateArgs` (unit-tested): transpose=1 (clockwise), transpose=2 (counter-clockwise), hflip+vflip (180°), hflip, vflip. Output is MP4 (libx264 CRF 20 + AAC), so the orientation is correct in players that ignore rotation metadata.
- **Limits**: Always a full re-encode; speed and memory limits are the engine's.
- **Storage**: None.
- **Privacy**: The video never leaves the device; the only downloads are this site's own engine assets.
- **Ads**: Disabled on this page (registry `ads: false`).

```mermaid
flowchart LR
  A[Video file] --> B[Load engine - explicit button]
  B --> C[buildRotateArgs - transpose / flip filter]
  C --> D[ffmpeg exec in worker]
  D --> E[Rotated MP4 preview + download]
```
