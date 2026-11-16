# Step Counter (Estimate) (steps.yunedia.com)

- Tool ID: `step-counter` / App: `apps/sensors` / Island: `StepCounter.tsx`
- Purpose: Estimate steps from a phone's accelerometer while the page is
  open, with a daily total kept on the device. Free, no account.

## Processing

Counting starts only from the Start button; on iOS,
`DeviceMotionEvent.requestPermission` is awaited first. The detector uses
`accelerationIncludingGravity`: the magnitude's slow exponential average
(0.95/0.05) plus an offset of 1.6 m/s² forms a dynamic threshold. A step
is a rising crossing of that threshold, with a 300 ms minimum interval
between steps and a release level (average + 0.4) before the next step
can register. If no motion data arrives within 2.5 seconds of starting,
the page says the device appears to have no accelerometer. Distance is
steps × a user-set step length (default 70 cm).

## Storage

Only the day's total count is stored, in localStorage under
`yt-steps-YYYY-MM-DD`. No motion data is stored. Resetting the session
subtracts the session's steps from today's total.

## Privacy

Raw motion data is processed in the page and discarded; nothing is sent
anywhere.

## Honesty notes — this tool is an estimate, full stop

The page carries a highlighted warning: this is a simple peak detector,
not a pedometer. Results vary widely with walking style, how the phone is
carried (hand, pocket, bag) and the device; vehicle vibration can be
counted as steps. Counting only works while the page is open — browsers
cannot read motion sensors in the background, and many phones stop
delivering events when the screen locks. It is not a medical or fitness
device. Known detector limitations: running and very soft walking are
under/over-counted unpredictably, and the fixed 1.6 m/s² offset is a
compromise across devices rather than a tuned per-device value.

## Flow

```mermaid
flowchart LR
  A[Press Start + permission] --> B[devicemotion events]
  B --> C[Magnitude vs dynamic threshold]
  C -->|rising crossing, 300ms apart| D[+1 step]
  D --> E[Session count + distance estimate]
  D --> F[Daily total in yt-steps-DATE]
```
