# Video Converter

- **URL**: https://video.yunedia.com/convert (ja: /ja/convert)
- **Purpose**: Convert a video between MP4 (H.264 + AAC) and WebM (VP8 + Opus).
- **Inputs**: One video file; target format.
- **Processing**: The shared ffmpeg.wasm engine (@ffmpeg/ffmpeg 0.12.15 + @ffmpeg/core 0.12.10, single-thread build, no SharedArrayBuffer/COOP-COEP requirement) is self-hosted under `/ffmpeg/` on this subdomain (5 files, 32,350,656 bytes total, measured 2026-11-16) and loads only after the user presses the explicit load button that states that size. Progress comes from ffmpeg `progress` events; cancel terminates the worker (`FFmpeg.terminate()`) and the next run re-initializes it (generation guard in `lib/ffmpeg-engine.ts`). Argument construction is pure and unit-tested in `lib/ffmpeg-args.ts` (`buildConvertArgs`): MP4 = libx264 CRF 20 + AAC 160 kbps + faststart; WebM = libvpx (VP8) CRF 12 / b:v 0 + libopus 160 kbps. VP8 was chosen over VP9 because it encodes several times faster in WASM and plays in every modern browser (rationale also stated on the page).
- **Limits**: Conversion always re-encodes (never a container swap), so it takes time proportional to length and loses a little quality. Only these two targets are offered; MOV/MKV/AVI are explicitly out of scope in the page FAQ.
- **Storage**: None.
- **Privacy**: The video never leaves the device; the only downloads are this site's own engine assets.
- **Ads**: Disabled on this page (registry `ads: false`).

```mermaid
flowchart LR
  A[Video file] --> B[Load engine - explicit button]
  B --> C[buildConvertArgs - target encoder pair]
  C --> D[ffmpeg exec in worker]
  D --> E[Converted file preview + download]
```
