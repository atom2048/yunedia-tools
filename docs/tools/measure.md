# Screen Ruler & Measure (measure.yunedia.com)

- Tool ID: `measure` / App: `apps/sensors` / Island: `MeasureTool.tsx`
- Purpose: An on-screen ruler and a drag-to-measure strip that can be
  calibrated against a real card so millimetres on screen match reality.
  Free, no account.

## Processing

Calibration shows an outline of a standard card (85.60 × 53.98 mm); a
slider resizes it until it matches a physical card held against the
screen, which fixes px-per-mm. The horizontal ruler (SVG, mm ticks with
cm labels over 320 mm, horizontally scrollable) and the drag-measure
strip (pointer events with capture, drawing the measured line) are
rendered from that scale. Before calibration the page assumes 96 DPI
(≈ 3.78 px/mm) and labels millimetre output as approximate; the drag
strip then shows pixels only.

## Storage

The calibrated px-per-mm is stored in localStorage key
`yt-measure-pxmm`. The Vision Check tool reads the same key to size its
optotypes, which is called out on both pages.

## Privacy

Everything is computed in the page; nothing is sent anywhere.

## Honesty notes

A browser cannot know the screen's physical size, so uncalibrated
millimetres are a guess — the page says the 96 DPI assumption can be off
by 20% or more. Browser zoom and OS display scaling change the physical
size and require recalibration, and the tool is not suitable for
machining or construction tolerances; all of this is stated on the page.

## Flow

```mermaid
flowchart LR
  A[Match outline to a real card] --> B[px per mm]
  B --> C[Save to yt-measure-pxmm]
  B --> D[Ruler ticks in mm/cm]
  B --> E[Drag distance in px and mm]
```
