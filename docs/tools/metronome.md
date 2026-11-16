# Metronome (sound.yunedia.com/metronome)

- Tool ID: `metronome` / App: `apps/sensors` / Island: `Metronome.tsx`
- Purpose: A steady metronome with tempo, time signature and subdivision
  settings, plus tap tempo. Free, no account.

## Processing

Timing uses the standard Web Audio lookahead pattern: a 25 ms interval
scheduler reserves clicks 0.1 s ahead against `AudioContext.currentTime`,
so the tempo does not drift with rendering load. Each click is a short
square-oscillator burst; the first beat of a bar is accented at a higher
pitch (1568 Hz vs 1046 Hz). Subdivisions divide each beat into 1 (quarter
notes), 2 (eighths), 3 (triplets) or 4 (sixteenths) clicks. The beat
indicator dots are lit with a `setTimeout` aligned to each scheduled
beat's audio time. Tap tempo averages tap intervals within the last
2 seconds and clamps to 30–240 BPM.

## Storage

Tempo, beats per bar and subdivision persist in localStorage key
`yt-metronome` and are restored on the next visit.

## Privacy

Settings stay in the browser. Nothing is recorded or sent anywhere.

## Behaviour notes

Supported range is 30–240 BPM and 2–8 beats per bar. Visual indicator
timing is best-effort (it follows the audio schedule but is subject to
normal timer jitter); the audio clicks are the reference.

## Flow

```mermaid
flowchart LR
  A[BPM / beats / subdivision] --> B[Lookahead scheduler 25ms]
  B --> C[Clicks scheduled on AudioContext clock]
  C --> D[Accented downbeat + beat dots]
  A --> E[Persist to yt-metronome]
```
