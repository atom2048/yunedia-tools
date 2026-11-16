# Text to Speech (audio.yunedia.com/text-to-speech)

- Tool ID: `text-to-speech` / App: `apps/sensors` / Island: `TextToSpeech.tsx`
- Purpose: Read typed or pasted text aloud with the browser's built-in
  speech synthesis voices, with speed and pitch control. Free, no account.

## Processing

Speech uses `window.speechSynthesis` and `SpeechSynthesisUtterance`. The
voice list is populated from `getVoices()` and refreshed on the
`voiceschanged` event, because many browsers load voices asynchronously.
Rate (0.5–2×) and pitch (0–2) are set on the utterance before speaking.
Speak cancels any current utterance first; Pause, Resume and Stop map to
the matching `speechSynthesis` methods, and synthesis is cancelled when
the component unmounts.

## Storage

None. The text, voice choice and settings are kept only in component
state for the current tab.

## Privacy

The text is passed to the speech engine on the user's device and is not
sent to this site's server. Note honestly: some voices offered by browsers
are provided by an OS-level online service, in which case the text may be
processed by that service under the OS/browser vendor's terms — the page
states that the voices come from the device and browser.

## Behaviour notes

Voice availability, languages and quality are entirely determined by the
device and browser; this tool adds no voices. Some browsers stop very
long utterances partway (a known platform limitation), which the FAQ
mentions. If `speechSynthesis` is absent, an unsupported message is shown
instead of controls.

## Flow

```mermaid
flowchart LR
  A[Text + voice + rate + pitch] --> B[SpeechSynthesisUtterance]
  B --> C[speechSynthesis.speak]
  C --> D[Pause / Resume / Stop controls]
```
