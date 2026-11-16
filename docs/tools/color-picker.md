# Color Picker & Converter (color.yunedia.com)

- Tool ID: `color-picker` / App: `apps/visual` / Island: `ColorPicker.tsx`
- Purpose: Pick a color once and read it back as HEX, RGB, HSL and HSV,
  with every representation kept in sync. Free, no account.

## Processing

The single source of truth inside the island is an `Rgb` value from
`@yunedia/core-color`. All other representations are derived with the
package functions: `rgbToHex`, `rgbToHsl`, `rgbToHsv`, `formatRgb` and
`formatHsl`. Editing any field converts back through `hexToRgb`,
`hslToRgb`, `hsvToRgb` or `parseColor` (free-text field, which accepts
#hex, `rgb()`, `hsl()` and a small set of named colors). Unparseable
input is flagged with an error and never applied. Alpha from pasted
values is dropped; the picker works with opaque colors.

## Storage

Recent colors (up to 12, most recent first, deduplicated) are kept in
localStorage key `yt-recent-colors`. A color is added when the user
presses "Save current color" or copies any representation. Clicking a
recent swatch re-applies it; the list can be cleared from the page.

## Privacy

Colors are converted entirely in the browser. Nothing is sent to a
server, and the recent-colors list never leaves the device.

## Behaviour notes

Copy buttons use the async Clipboard API with a textarea fallback.
Copying any format also records the current color in the recents list,
since a copied color is by definition one the user cares about.

## Flow

```mermaid
flowchart LR
  A[Swatch / HEX / free text] --> E[Rgb state]
  B[RGB fields] --> E
  C[HSL sliders and fields] --> E
  D[HSV fields] --> E
  E --> F[Derived HEX / RGB / HSL / HSV displays]
  E --> G[Copy HEX / RGB / HSL]
  G --> H[Save to yt-recent-colors]
  H --> I[Click swatch to re-apply]
```
