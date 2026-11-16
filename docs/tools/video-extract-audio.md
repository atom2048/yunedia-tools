# Extract Audio from Video

- **URL**: https://video.yunedia.com/extract-audio (ja: /ja/extract-audio)
- **Purpose**: Save a video's audio track as a standalone audio file.
- **Inputs**: One video file; output format — MP3, M4A, or WAV.
- **Processing**: The shared ffmpeg.wasm engine (@ffmpeg/ffmpeg 0.12.15 + @ffmpeg/core 0.12.10, single-thread build, no SharedArrayBuffer/COOP-COEP requirement) is self-hosted under `/ffmpeg/` on this subdomain (5 files, 32,350,656 bytes total, measured 2026-11-16) and loads only after the user presses the explicit load button that states that size. Progress comes from ffmpeg `progress` events; cancel terminates the worker (`FFmpeg.terminate()`) and the next run re-initializes it (generation guard in `lib/ffmpeg-engine.ts`). Argument construction is pure and unit-tested in `lib/ffmpeg-args.ts` (`buildExtractAudioArgs`): the video stream is dropped (`-vn`) and the audio is re-encoded — MP3 via libmp3lame VBR quality 2, M4A via AAC at 192 kbps, WAV as PCM s16le. If the source has multiple audio tracks, ffmpeg's default (first) track selection applies.
- **Limits**: MP3 and M4A are lossy; WAV is lossless relative to the decoded audio but much larger. A source with no decodable audio track fails with the generic processing error (explained in the page FAQ).
- **Storage**: None.
- **Privacy**: The video never leaves the device; the only downloads are this site's own engine assets.
- **Ads**: Disabled on this page (registry `ads: false`).

```mermaid
flowchart LR
  A[Video file] --> B[Load engine - explicit button]
  B --> C[buildExtractAudioArgs - format encoder]
  C --> D[ffmpeg exec in worker]
  D --> E[Audio preview + download]
```
