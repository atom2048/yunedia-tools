# Contrast Checker (color.yunedia.com/contrast)

- Tool ID: `contrast-checker` / App: `apps/visual` / Island: `ContrastChecker.tsx`
- Purpose: Check a foreground/background color pair against the WCAG
  contrast requirements and repair failing pairs. Free, no account.

## Processing

The ratio and pass/fail results come from `wcagCheck` in
`@yunedia/core-color`, which implements the WCAG 2.x relative-luminance
formula. Thresholds: AA normal text 4.5:1, AA large text 3:1,
AAA normal text 7:1, AAA large text 4.5:1. Large text means at least
18pt, or 14pt bold.

The "adjust to pass AA" helper keeps the foreground hue and saturation
and searches HSL lightness in both directions (1-point steps) for the
first value whose `contrastRatio` against the background reaches 4.5:1,
then applies the direction with fewer steps. If neither direction
reaches the target within lightness 0–100, the tool says so instead of
applying a color that still fails.

## Storage

None. Both colors live only in page state.

## Privacy

All computation happens in the browser; the chosen colors are never
transmitted.

## Flow

```mermaid
flowchart LR
  A[Foreground color] --> C[wcagCheck]
  B[Background color] --> C
  C --> D[Ratio + AA/AAA table]
  C --> E[Text preview]
  D --> F{AA failed?}
  F -->|yes| G[Step lightness both ways]
  G --> H[Apply nearest passing color]
  F -->|no| I[Already passing]
```
