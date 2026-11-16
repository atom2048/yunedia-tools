# Video Trimmer

- **URL**: https://video.yunedia.com/trim (ja: /ja/trim)
- **Purpose**: Cut a segment out of a video by start/end time.
- **Inputs**: One video file; start and end times (seconds or timecode, end blank = to the end); cut mode.
- **Processing**: The shared ffmpeg.wasm engine (@ffmpeg/ffmpeg 0.12.15 + @ffmpeg/core 0.12.10, single-thread build, no SharedArrayBuffer/COOP-COEP requirement) is self-hosted under `/ffmpeg/` on this subdomain (5 files, 32,350,656 bytes total, measured 2026-11-16) and loads only after the user presses the explicit load button that states that size. Progress comes from ffmpeg `progress` events aggregated across passes; cancel terminates the worker (`FFmpeg.terminate()`) and the next run re-initializes it (generation guard in `lib/ffmpeg-engine.ts`, following the apps/ai model-run pattern). Files over 100 MB show a memory warning before processing. Argument construction is pure and unit-tested in `lib/ffmpeg-args.ts`. Accurate mode re-encodes the segment (`-ss` before `-i`, libx264 CRF 18 + AAC, faststart) for frame-exact cuts; fast mode stream-copies (`-c copy`) and therefore starts at the nearest keyframe. The requested range is clamped to the real duration from the loaded metadata (`clampRange` in `lib/time.ts`).
- **Limits**: Re-encoding speed is bounded by the single-thread WASM core; very large files may exhaust browser memory (warning shown above 100 MB).
- **Storage**: None. Input and output exist only in page memory and are released on navigation.
- **Privacy**: The video never leaves the device; the only downloads are this site's own engine assets.
- **Ads**: Disabled on this page (registry `ads: false`).

```mermaid
flowchart LR
  A[Video file] --> B[Load engine - explicit button]
  B --> C[buildTrimArgs - accurate or fast]
  C --> D[ffmpeg exec in worker]
  D --> E[Trimmed MP4 preview + download]
```
