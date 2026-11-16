# Frequency Analyzer (sound.yunedia.com/frequency)

- Tool ID: `frequency-analyzer` / App: `apps/sensors` /
  Island: `FrequencyAnalyzer.tsx`
- Purpose: Display the frequency spectrum of microphone input or of an
  audio file, with the dominant frequency and the nearest musical note.
  Free, no account.

## Processing

Both modes feed an `AnalyserNode` (FFT 8192, smoothing 0.6). Microphone
mode uses `getUserMedia({ audio: true })` after an explicit Start press.
File mode decodes the chosen file with `decodeAudioData` and plays it
through the analyser with play/pause (pause keeps an offset into the
buffer so playback resumes where it stopped). The spectrum is drawn on a
canvas with a logarithmic frequency axis (20 Hz to 20 kHz or Nyquist);
each pixel column shows the maximum bin in its log range. The dominant
frequency is the strongest bin above the lowest two bins, and the nearest
note is computed against A4 = 440 Hz with the deviation in cents.

## Storage

None. Files are held in memory as an `AudioBuffer` only while in use.

## Privacy

Everything runs on the device: the microphone is released on Stop, and
opened files are decoded locally and never uploaded.

## Behaviour notes

For sounds rich in harmonics, the dominant peak may be a harmonic rather
than the fundamental — the notes section says so. Below roughly 50 Hz,
FFT resolution and microphone sensitivity make readings unstable.
Switching modes fully tears down the previous mode's stream, buffer
source and `AudioContext`.

## Flow

```mermaid
flowchart LR
  A[Microphone] --> C[AnalyserNode FFT 8192]
  B[Audio file decoded locally] --> C
  C --> D[Canvas spectrum, log axis]
  C --> E[Dominant frequency + nearest note in cents]
```
