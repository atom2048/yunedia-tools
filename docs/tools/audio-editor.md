# Audio Editor (audio.yunedia.com)

- Tool ID: `audio-editor` / App: `apps/sensors` / Island: `AudioEditor.tsx`
- Purpose: Edit audio files in the browser — trim, join, fade,
  detect/trim silence, peak-normalize — and export WAV. Also opens
  recordings saved by the Audio Recorder on the same device. Free,
  no account. Status: IMPLEMENTED (unit-tested, built; browser
  interaction not yet verified, not yet deployed — Phase O2).

## Processing

Files are decoded with `AudioContext.decodeAudioData`. All files in
one session are decoded through a single `AudioContext`, so they
share one sample rate; loading several files joins them end to end.
The working audio is kept as plain `Float32Array` channel data, and
every edit is a pure function in `src/lib/audio-dsp.ts` (unit-tested
on synthetic PCM), which keeps the DSP independent of Web Audio:

- Waveform: min/max peak buckets merged across channels, drawn on a
  canvas; dragging selects a range (pixel↔second mapping is a pure
  helper). During playback an `AnalyserNode` in the playback chain
  drives a small live spectrum canvas, and a playhead tracks the
  source position.
- Trim to selection: sample-accurate slice of the selected range.
- Join: concatenation with channel-count normalization (mono is
  duplicated, wider sources are averaged down to mono) to the widest
  input; per-file sample offsets are computed by the lib.
- Fades: fade in/out in seconds with a choice of curve — "linear"
  (straight ramp) or "exponential" (a true exponential ramp,
  (e^(3x) − 1)/(e^3 − 1)). Overlapping fades take the smaller
  envelope value per sample.
- Peak normalization: one gain for the whole file so the loudest
  sample reaches the target peak in dBFS. It is labelled "peak
  normalization" everywhere and explicitly NOT loudness (LUFS)
  normalization — no loudness measurement (ITU-R BS.1770) is made,
  and the balance within the file does not change.
- Silence detection: 10 ms frames; a frame is silent when every
  channel's peak in it is below the threshold (dBFS, default −40);
  consecutive silent frames merge, and ranges shorter than the
  minimum duration (default 0.5 s) are dropped. Detected ranges are
  listed, and "trim silence" cuts the leading/trailing ranges only
  (a fully silent file is reported, not trimmed to nothing).

Export is WAV only: a hand-written 16-bit PCM encoder
(`src/lib/wav.ts`, header math unit-tested) interleaves the channels
and writes a canonical 44-byte RIFF header. No MP3/AAC encoder
exists in the dependency tree, and none was added — adding an
encoder library (e.g. lamejs) is a separate dependency decision,
flagged here and in the Phase O2 report rather than made silently.
The page states the WAV-only export plainly.

## Record → edit chain

The recorder and the editor are the same app on the same origin
(audio.yunedia.com), so the honest integration is the shared store:
the editor lists the recorder's IndexedDB records (database
`yunedia-sensors`, store `recordings`, via `src/lib/idb.ts`) and
opens one directly — decoding a copy into memory; the stored
recording is never modified. The recorder's list carries an "Edit in
Audio Editor" link per recording. The shared `packages/ui` handoff
mechanism was checked and is NOT used: it is text-only (a base64url
`#h=` payload capped at 8,000 characters) and cannot carry audio;
blob URLs do not survive navigation either. Download-from-recorder →
open-in-editor also works and is the fallback for files from
anywhere else.

## Transcription timestamps (finding, Phase O2)

Real segment timestamps exist. `AiTranscription.tsx` (apps/ai) runs
Whisper (transformers.js) with `return_timestamps: true` when the
user enables "Include timestamps", with `chunk_length_s: 30` and
`stride_length_s: 5`, and the pipeline returns `chunks` of
`{ timestamp: [start, end | null], text }` in seconds, which the UI
already displayed. What was missing was export: SRT and WebVTT
download buttons were added next to the .txt download, backed by
`apps/ai/src/lib/subtitles.ts` (mirrors the serializers in
`apps/video/src/lib/subtitles.ts`; apps cannot import each other).
A chunk whose end is null (Whisper does this, typically for the
final chunk) takes the next chunk's start as its end; only a
trailing chunk falls back to start + 1 s as a display duration.
Nothing is fabricated for runs without timestamps — without chunks
the buttons do not appear.

By contrast, the engine step `audio.transcribe`
(`packages/engine/src/audio.ts`) passes `return_timestamps: false`,
so engine/Studio workflows receive plain text only and cannot
produce subtitles without an engine change; that change was out of
scope for Phase O2 and is noted here as the remaining gap.

## Storage

The editor persists nothing of its own (registry storage: none).
Edited audio lives in page memory only; the page warns before
leaving while audio is loaded (local `useUnsavedGuard` in
`src/lib/unsaved-guard.ts`, mirroring `@yunedia/state`'s
`guardUnsaved` — apps/sensors has no `@yunedia/state` dependency).
Its only storage access is the read-only listing/opening of the
recorder's IndexedDB recordings described above. Per the repo
rules, audio content is never written to localStorage/session
storage.

## Privacy

Decoding, editing and WAV encoding all happen on-device; files are
never uploaded. The editor requests no microphone or other device
permission. Original files and saved recordings are never modified:
every operation works on in-memory copies.

## Behaviour notes

Very long files cost memory: the decoded PCM, the waveform peaks
and each edit's output arrays coexist (edits replace, not stack).
Undo is intentionally not implemented; reloading the file or
recording restores the original. Decode failures (a file the
browser cannot decode as audio) show an error and change nothing.

## Flow

```mermaid
flowchart LR
  A[Files / saved recording] --> B[decodeAudioData]
  B --> C[Float32Array channel data]
  C --> D[Trim / Join / Fade / Peak normalize / Silence]
  D --> E[Waveform + playback with AnalyserNode]
  D --> F[16-bit PCM WAV encode]
  F --> G[Download .wav]
```
