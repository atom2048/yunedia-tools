# Video Compressor

- **URL**: https://video.yunedia.com/compress (ja: /ja/compress)
- **Purpose**: Make a video file smaller by re-encoding it at a constant quality (CRF).
- **Inputs**: One video file; strength preset — Light CRF 24, Balanced CRF 28, Strong CRF 33 (presets defined in `COMPRESS_PRESETS`, `lib/ffmpeg-args.ts`).
- **Processing**: The shared ffmpeg.wasm engine (@ffmpeg/ffmpeg 0.12.15 + @ffmpeg/core 0.12.10, single-thread build, no SharedArrayBuffer/COOP-COEP requirement) is self-hosted under `/ffmpeg/` on this subdomain (5 files, 32,350,656 bytes total, measured 2026-11-16) and loads only after the user presses the explicit load button that states that size. Progress comes from ffmpeg `progress` events aggregated across passes; cancel terminates the worker (`FFmpeg.terminate()`) and the next run re-initializes it (generation guard in `lib/ffmpeg-engine.ts`, following the apps/ai model-run pattern). Files over 100 MB show a memory warning before processing. Argument construction is pure and unit-tested in `lib/ffmpeg-args.ts`. Re-encodes to MP4 (libx264 at the chosen CRF + AAC 160 kbps, faststart). The page and this spec label it honestly as a lossy re-encode: discarded detail cannot be recovered, and the resolution/frame rate are unchanged. The result size is displayed before download.
- **Limits**: An already heavily compressed source may barely shrink (and can grow); the outcome depends on the source bitrate. Speed and memory limits are the engine's.
- **Storage**: None.
- **Privacy**: The video never leaves the device; the only downloads are this site's own engine assets.
- **Ads**: Disabled on this page (registry `ads: false`).

```mermaid
flowchart LR
  A[Video file] --> B[Load engine - explicit button]
  B --> C[buildCompressArgs - CRF preset]
  C --> D[ffmpeg exec in worker]
  D --> E[Compressed MP4 - size shown + download]
```
