# Gradient Generator (color.yunedia.com/gradient)

- Tool ID: `gradient-generator` / App: `apps/visual` / Island: `GradientGenerator.tsx`
- Purpose: Build CSS linear and radial gradients from 2–4 color stops,
  preview them live and copy ready-to-paste CSS. Free, no account.

## Processing

Stops are placed at even percentage intervals (0% … 100%). For the
two-stop linear case the CSS string comes from `cssGradient` in
`@yunedia/core-color`; multi-stop and radial output is assembled in the
component from the same stop list. The blend strip under the preview
uses `gradientStops` from core-color to interpolate the first and last
stops in RGB space across 10 steps. "Random gradient" draws hues from
`crypto.getRandomValues`, picks 2–3 stops and a random angle.

## Storage

None. The gradient exists only in page state.

## Privacy

Everything is computed in the browser. No data is sent anywhere.

## Behaviour notes

Stops can be added up to four and removed down to two. The angle slider
follows the CSS specification (0deg = upward, 90deg = right) and is
disabled for radial gradients, where it has no meaning.

## Flow

```mermaid
flowchart LR
  A[Color stops 2-4] --> D[CSS builder]
  B[Type: linear / radial] --> D
  C[Angle] --> D
  D --> E[Live preview]
  D --> F[Copy background CSS]
  A --> G[gradientStops blend strip]
```
