# Video Joiner

- **URL**: https://video.yunedia.com/join (ja: /ja/join)
- **Purpose**: Concatenate two or more video files into one, in list order, without re-encoding.
- **Inputs**: Two or more video files (order = list order; remove + re-add moves a file to the end).
- **Processing**: The shared ffmpeg.wasm engine (@ffmpeg/ffmpeg 0.12.15 + @ffmpeg/core 0.12.10, single-thread build, no SharedArrayBuffer/COOP-COEP requirement) is self-hosted under `/ffmpeg/` on this subdomain (5 files, 32,350,656 bytes total, measured 2026-11-16) and loads only after the user presses the explicit load button that states that size. Progress comes from ffmpeg `progress` events; cancel terminates the worker (`FFmpeg.terminate()`) and the next run re-initializes it (generation guard in `lib/ffmpeg-engine.ts`). Argument construction is pure and unit-tested in `lib/ffmpeg-args.ts`: inputs are written under sanitized names, a concat-demuxer list file is generated (`buildConcatList`, with `'` escaping), and ffmpeg runs `-f concat -safe 0 -c copy`. The output keeps the first input's container extension.
- **Limits**: Stream copy requires identical container, codecs, and stream settings across all inputs — stated on the page before processing, with the remedy (convert all clips to MP4 first) in the page FAQ. Mismatched inputs fail in the engine or produce broken output; the tool does not silently re-encode.
- **Storage**: None.
- **Privacy**: The videos never leave the device; the only downloads are this site's own engine assets.
- **Ads**: Disabled on this page (registry `ads: false`).

```mermaid
flowchart LR
  A[Video files x2+] --> B[Load engine - explicit button]
  B --> C[buildConcatList + buildJoinArgs - stream copy]
  C --> D[ffmpeg exec in worker]
  D --> E[Joined file preview + download]
```
