# Speech to Text (On-device) (ai.yunedia.com)

- Tool ID: `ai-transcription` / App: `apps/ai` / Island: `AiTranscription.tsx`
- Purpose: Transcribe speech from an audio file or the microphone
  with an on-device Whisper model. Free, no account.

## Processing

Transformers.js `automatic-speech-recognition` pipeline, loaded lazily
via dynamic `import()` inside the transcribe handler, with
`device: "wasm"` and `dtype: "q8"`. Models: `Xenova/whisper-tiny`
(default, ~40 MB download) and `Xenova/whisper-base` (~140 MB);
pipelines are cached per model in a module-level Map. Download
progress is shown per file via `progress_callback`.

Audio handling: the file (or the MediaRecorder capture) is decoded
with `AudioContext.decodeAudioData`, then resampled to 16 kHz mono
with an `OfflineAudioContext` render, producing the Float32Array the
pipeline expects. The pipeline is called with `chunk_length_s: 30`
and `stride_length_s: 5`; the language select passes `language`
(auto = unset) and the timestamps toggle passes
`return_timestamps: true`, in which case segment chunks are listed
with [m:ss – m:ss] ranges. Results can be copied or downloaded as
.txt; when timestamp chunks exist, they can also be downloaded as
SRT or WebVTT subtitles (real per-segment timestamps from the
pipeline, serialized by `src/lib/subtitles.ts`, which mirrors
`apps/video/src/lib/subtitles.ts`; a chunk with a null end takes
the next chunk's start, and only a trailing chunk falls back to
start + 1 s). See `docs/tools/audio-editor.md` for the full
timestamp finding, including why the engine step
(`packages/engine` `audio.transcribe`, which passes
`return_timestamps: false`) cannot produce subtitles.

Microphone use is explicit: recording starts only from the Record
button, tracks are stopped when recording ends, and a denied
permission shows a clear message while file upload keeps working.

## Storage

None. Audio and transcripts live only in page state.

## Privacy

Audio is processed on-device and never uploaded. The only download is
the model itself from Hugging Face on first use, and the page states
this before the first run, including approximate model sizes.

## Behaviour notes

Long audio is slow: inference runs on the device CPU and can take
longer than real time. Accuracy depends heavily on recording quality,
speakers and jargon; the page frames output as a draft needing human
review for anything important.

## Flow

```mermaid
flowchart LR
  A[Audio file / microphone] --> B[decodeAudioData]
  B --> C[Resample to 16 kHz mono]
  C --> D{Model cached?}
  D -->|No| E[Download Whisper with progress]
  D -->|Yes| F[Transcribe on-device]
  E --> F
  F --> G[Transcript + optional timestamps]
```
