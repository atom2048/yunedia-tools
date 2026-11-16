# Volume Meter (Relative) (sound.yunedia.com)

- Tool ID: `volume-meter` / App: `apps/sensors` / Island: `VolumeMeter.tsx`
- Purpose: Show a live microphone input level with a peak-hold readout,
  for comparing levels on the same device. Free, no account.

## Processing

After an explicit Start press, `getUserMedia({ audio: true })` feeds an
`AnalyserNode` (FFT 2048). Each animation frame computes the RMS of the
time-domain samples and converts it to dBFS as `20 * log10(rms)`, floored
at −80 dBFS. The peak value is held until the user resets it. Stopping
cancels the animation frame, stops every media track and closes the
`AudioContext`; the same cleanup runs on unmount.

## Storage

None.

## Privacy

Audio is analyzed on the device in real time. It is never recorded,
stored or transmitted.

## Honesty notes — the core constraint of this tool

The value is **dBFS (decibels relative to digital full scale)**, not
**dB SPL (sound pressure level)**. 0 dBFS is the maximum the digital input
can represent; the number says nothing about physical loudness.
Microphone sensitivity, automatic gain control, distance and the device
itself all change the reading, so values are not comparable between
devices and cannot be used for noise regulation, health or legal
judgements. This warning is shown in a highlighted card on the page
itself, above the readout, in both languages — not buried in fine print.

## Flow

```mermaid
flowchart LR
  A[Press Start + mic permission] --> B[AnalyserNode time domain]
  B --> C[RMS per frame]
  C --> D[dBFS = 20*log10 RMS]
  D --> E[Readout + bar + peak hold]
  E --> F[Stop: tracks stopped, context closed]
```
