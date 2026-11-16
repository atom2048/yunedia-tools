# Video Resizer

- **URL**: https://video.yunedia.com/resize (ja: /ja/resize)
- **Purpose**: Change a video's dimensions: preset heights (1080p/720p/480p/360p) or a custom width/height, with optional aspect-ratio preservation.
- **Inputs**: One video file; preset or custom dimensions; keep-aspect toggle.
- **Processing**: The shared ffmpeg.wasm engine (@ffmpeg/ffmpeg 0.12.15 + @ffmpeg/core 0.12.10, single-thread build, no SharedArrayBuffer/COOP-COEP requirement) is self-hosted under `/ffmpeg/` on this subdomain (5 files, 32,350,656 bytes total, measured 2026-11-16) and loads only after the user presses the explicit load button that states that size. Progress comes from ffmpeg `progress` events aggregated across passes; cancel terminates the worker (`FFmpeg.terminate()`) and the next run re-initializes it (generation guard in `lib/ffmpeg-engine.ts`, following the apps/ai model-run pattern). Files over 100 MB show a memory warning before processing. Argument construction is pure and unit-tested in `lib/ffmpeg-args.ts`. The scale filter is built by `buildScaleFilter` (unit-tested): one-dimension sizing uses `scale=W:-2` style auto sizing; two dimensions with keep-aspect use `force_original_aspect_ratio=decrease` + `pad` to the exact box; without it, an exact stretch. Output is always MP4 (libx264 CRF 20 + AAC). Dimensions are rounded to even numbers as H.264 requires.
- **Limits**: Upscaling is allowed but adds no detail (stated in the page FAQ). Re-encode speed and memory limits are the engine's.
- **Storage**: None.
- **Privacy**: The video never leaves the device; the only downloads are this site's own engine assets.
- **Ads**: Disabled on this page (registry `ads: false`).

```mermaid
flowchart LR
  A[Video file] --> B[Load engine - explicit button]
  B --> C[buildScaleFilter + buildResizeArgs]
  C --> D[ffmpeg exec in worker]
  D --> E[Resized MP4 preview + download]
```
