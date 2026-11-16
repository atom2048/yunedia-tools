# Compass (compass.yunedia.com)

- Tool ID: `compass` / App: `apps/sensors` / Island: `Compass.tsx`
- Purpose: Show the heading from a phone or tablet's magnetometer as a
  rotating dial, degrees and a 16-wind cardinal label. Free, no account.

## Processing

The compass starts only from the Start button. On iOS, where
`DeviceOrientationEvent.requestPermission` exists, it is awaited first
and a denial is reported as an error. The heading prefers
`webkitCompassHeading` (iOS) and otherwise uses `alpha` as
`(360 - alpha) % 360`. The SVG dial rotates by −heading with a short CSS
transition; degrees and the 16-wind label update alongside. If no usable
event arrives within 2 seconds of starting, a panel explains that the
device most likely has no compass sensor (the normal desktop case).

## Storage

None.

## Privacy

Orientation events are processed in the page and never leave the device.
The listener is removed on Stop and on unmount.

## Honesty notes

The heading is relative to **magnetic north**; declination (the offset to
true north) is not corrected. Accuracy is entirely a property of the
device's magnetometer and its surroundings — magnets, metal and
electronics (including magnetic phone cases) can swing it wildly. The
page says to treat it as a guide, to calibrate by waving the phone in a
figure-8, and to use a dedicated compass for navigation. On devices
without a sensor the page says so rather than animating a fake dial.

## Flow

```mermaid
flowchart LR
  A[Press Start] --> B{Permission needed?}
  B -->|iOS| C[requestPermission]
  B -->|other| D[deviceorientation listener]
  C --> D
  D --> E[webkitCompassHeading or 360 - alpha]
  E --> F[Dial + degrees + 16-wind label]
  D -->|no event in 2s| G[No-sensor explanation]
```
