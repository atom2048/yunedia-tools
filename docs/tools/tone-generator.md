# Tone Generator (sound.yunedia.com/tone-generator)

- Tool ID: `tone-generator` / App: `apps/sensors` /
  Island: `ToneGenerator.tsx`
- Purpose: Generate a continuous test tone from 20 Hz to 20,000 Hz with a
  choice of waveform, for earphone/speaker checks and tuning reference.
  Free, no account.

## Processing

A single `OscillatorNode` through a `GainNode`. Frequency is set with a
logarithmic slider or a numeric field, and preset buttons jump to 440 Hz
(tuning A4) and 1000 Hz. Waveforms: sine, square, triangle, sawtooth.
Frequency, waveform and volume changes are applied live to the running
oscillator with `setTargetAtTime`. The volume slider tops out at 0.5 gain
and defaults to 0.05.

## Storage

None.

## Privacy

Tones are synthesized on the device; nothing is recorded or sent.

## Honesty / safety notes

A hearing-safety card is shown at the top of the tool: start quietly,
raise the volume slowly, and avoid prolonged loud playback — especially
high frequencies and square/sawtooth waves, which are harsher than sine
at the same gain. The audible range is limited by the playback hardware:
many laptop speakers reproduce almost nothing below ~100 Hz or above
~16 kHz, and the upper limit of hearing falls with age, so "I cannot hear
20 kHz" is expected and is explained in the FAQ.

## Flow

```mermaid
flowchart LR
  A[Frequency + waveform + volume] --> B[OscillatorNode]
  B --> C[GainNode default 0.05]
  C --> D[Speakers / headphones]
```
