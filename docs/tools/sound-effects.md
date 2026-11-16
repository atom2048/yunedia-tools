# Sound Effects (sound.yunedia.com/sound-effects)

- Tool ID: `sound-effects` / App: `apps/sensors` /
  Island: `SoundEffects.tsx`, library `src/lib/effects.ts`
- Purpose: Play a small set of UI-style sound effects (beep, chime,
  success, error, pop, coin, alarm, whoosh) synthesized live. Free, no
  account.

## Processing

There are no audio files. Each effect is a small function in
`src/lib/effects.ts` that schedules oscillator tones (with pitch and gain
envelopes) or, for the whoosh, a band-pass-filtered noise buffer, into a
shared master `GainNode`. Nodes stop and disconnect themselves via
`onended`. The `AudioContext` is created lazily on the first button press
(a user gesture, as autoplay policies require) and the master volume
slider (default 0.8) adjusts its gain live. The alarm alternates two
tones five times over about 1.5 seconds and then stops on its own.

## Storage

None.

## Privacy

Sounds are generated on the device; nothing is loaded from or sent to a
server.

## Behaviour notes

Because effects are synthesized, there is nothing to download: the page
states that the sounds cannot be exported as audio files. Playback
depends on the device not being muted (including mobile silent mode).

## Flow

```mermaid
flowchart LR
  A[Effect button] --> B[effects.ts play function]
  B --> C[Oscillators / filtered noise]
  C --> D[Master gain]
  D --> E[Speakers]
```
