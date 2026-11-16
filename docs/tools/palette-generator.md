# Palette Generator (color.yunedia.com/palette)

- Tool ID: `palette-generator` / App: `apps/visual` / Island: `PaletteGenerator.tsx`
- Purpose: Generate harmonious color palettes from one base color and
  export them as CSS variables or a HEX list. Free, no account.

## Processing

All generation is delegated to `generatePalette` in
`@yunedia/core-color`, which works in HSL space:

- complementary: hue + 180° (2 colors, fixed)
- analogous: hue offsets within ±40° (count 3–8, capped by the core at 5 offsets)
- triadic: hue + 120° / + 240° (3 colors, fixed)
- split-complementary: hue + 150° / + 210° (3 colors, fixed)
- tetradic: hue + 90° / + 180° / + 270° (4 colors, fixed)
- shades: lightness stepped down (count 3–8)
- tints: lightness stepped toward white (count 3–8)

The count selector is disabled for the fixed-size schemes. Clicking a
swatch copies its HEX value; the whole palette can be copied as a
`:root { --color-N: ...; }` block or as a newline-separated HEX list.

## Storage

None. The palette exists only in page state and is gone on navigation.

## Privacy

Generation runs entirely in the browser. No color ever leaves the
device, and there is no server component.

## Flow

```mermaid
flowchart LR
  A[Base color] --> B[Scheme + count]
  B --> C[generatePalette in core-color]
  C --> D[Swatch grid]
  D --> E[Click swatch: copy HEX]
  D --> F[Copy CSS variables / HEX list]
```
