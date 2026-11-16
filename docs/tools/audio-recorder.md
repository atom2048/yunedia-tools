# Audio Recorder (audio.yunedia.com)

- Tool ID: `audio-recorder` / App: `apps/sensors` / Island: `AudioRecorder.tsx`
- Purpose: Record microphone audio in the browser, keep the recordings on
  the device, and play, download or delete them. Free, no account.

## Processing

Recording uses `getUserMedia({ audio: true })` and `MediaRecorder`, started
only when the user presses "Start recording". Chunks are collected every
250 ms; elapsed time is tracked with `performance.now()` across pause and
resume so the displayed duration matches the audio. The `MediaRecorder`'s
own `mimeType` is shown on the page and used for the stored blob and the
download file extension — the format is whatever the browser chooses
(typically WebM/Opus in Chrome, MP4/AAC in Safari).

## Storage

Recordings are stored in IndexedDB (database `yunedia-sensors`, store
`recordings`) via the app's tiny promise wrapper in `src/lib/idb.ts`.
Records hold `id`, `name` (creation timestamp), `createdAt`, `durationMs`,
`mimeType` and the audio `blob`. Nothing is uploaded. Clearing the
browser's site data, or using a private window, deletes the recordings.

## Privacy

The microphone is requested only after an explicit button press and every
track is stopped when recording stops or the component unmounts.
Recordings never leave the device except when the user downloads them.

## Behaviour notes

Pause/resume rely on `MediaRecorder.pause()`/`resume()`, which are not
available in older browsers; in that case those buttons simply never
appear usable mid-recording because the recorder state never changes.
Rename is intentionally not implemented; recordings are named by their
creation date and time. If `MediaRecorder` or `getUserMedia` is missing,
the page shows an unsupported message instead of controls.

## Flow

```mermaid
flowchart LR
  A[Press Start] --> B[getUserMedia audio]
  B --> C[MediaRecorder chunks]
  C --> D[Press Stop]
  D --> E[Blob + duration]
  E --> F[IndexedDB recordings store]
  F --> G[Play / Download / Delete]
```
