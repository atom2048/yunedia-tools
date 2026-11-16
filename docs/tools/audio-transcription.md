# Audio Transcription (audio.yunedia.com/transcription)

- Tool ID: `audio-transcription` / App: `apps/sensors` /
  Island: `AudioTranscription.tsx`
- Purpose: Transcribe microphone speech to text with the browser's Web
  Speech API recognition, where the browser provides it. Free, no account.

## Processing

The tool feature-detects `SpeechRecognition` / `webkitSpeechRecognition`
and drives it with the selected language (en-US, ja-JP, en-GB, es-ES,
de-DE, fr-FR, ko-KR, zh-CN), a continuous-mode toggle and interim results
enabled. Final results are appended to the transcript; interim results
are shown separately in muted text. In continuous mode, when the browser
ends a session on its own (Chrome does this periodically), the tool
restarts recognition as long as the user has not pressed Stop. The
transcript can be copied or downloaded as a `.txt` file.

## Storage

None on any server and none in browser storage: the transcript exists
only in the page until the user copies or downloads it.

## Privacy — read this before assuming it is local

Recognition is performed by the browser's speech service, NOT by this
site and NOT on-device in Chrome: Chrome's Web Speech API recognition is
provided by Google, and audio may be sent to Google's servers. The page
states this prominently in its notes section. This site only receives the
finished text displayed in the page (which never leaves the tab except by
the user's own copy/download).

## Behaviour notes

Where the API is absent (Firefox and most non-Chromium browsers), the
page shows an explicit unsupported panel and no fake controls. Permission
denial (`not-allowed`) is reported distinctly from other errors.
`no-speech` and `aborted` errors are ignored so a quiet pause does not
surface as a failure.

## Flow

```mermaid
flowchart LR
  A[Press Start + mic permission] --> B[SpeechRecognition session]
  B --> C[Interim results shown muted]
  B --> D[Final results appended]
  D --> E[Copy / Download .txt]
```
