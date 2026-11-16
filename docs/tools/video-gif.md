# Video to GIF

- **URL**: https://video.yunedia.com/gif (ja: /ja/gif)
- **Purpose**: Turn a short video segment into an animated GIF.
- **Inputs**: One video file; start time; length in seconds; frame rate (8–20 fps); width (240–720 px).
- **Processing**: The shared ffmpeg.wasm engine (@ffmpeg/ffmpeg 0.12.15 + @ffmpeg/core 0.12.10, single-thread build, no SharedArrayBuffer/COOP-COEP requirement) is self-hosted under `/ffmpeg/` on this subdomain (5 files, 32,350,656 bytes total, measured 2026-11-16) and loads only after the user presses the explicit load button that states that size. Progress comes from ffmpeg `progress` events aggregated across both passes; cancel terminates the worker (`FFmpeg.terminate()`) and the next run re-initializes it (generation guard in `lib/ffmpeg-engine.ts`). Argument construction is pure and unit-tested in `lib/ffmpeg-args.ts` (`buildGifArgs`): pass 1 generates an optimized palette (`palettegen=stats_mode=diff`), pass 2 encodes with it (`paletteuse=dither=bayer:bayer_scale=4`), with `fps` + `scale=...:flags=lanczos` filters and `-loop 0` (infinite loop). The requested range is clamped to the real duration.
- **Limits**: GIF size grows roughly with width² × fps × length; the page shows a size warning before processing and advises short segments. Palette temp file (`palette.png`) is cleaned from the engine FS after the run.
- **Storage**: None.
- **Privacy**: The video never leaves the device; the only downloads are this site's own engine assets.
- **Ads**: Disabled on this page (registry `ads: false`).

```mermaid
flowchart LR
  A[Video file] --> B[Load engine - explicit button]
  B --> C[Pass 1 - palettegen]
  C --> D[Pass 2 - paletteuse encode]
  D --> E[Animated GIF preview + download]
```
