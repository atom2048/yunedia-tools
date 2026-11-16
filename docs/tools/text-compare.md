# Text Compare (text-compare)

- URL: https://text.yunedia.com/compare (ja: /ja/compare)
- App: apps/qr-text, island `TextCompare.tsx`
- Registry: subdomain `text`, path `/compare`, ads allowed

## Purpose

Show the differences between two texts: which lines were added, removed or
edited, down to the changed characters inside an edited line.

## Processing

- Line diff uses `diffLines` (LCS) from `@yunedia/core-text`; it runs on the
  Compare button and automatically, debounced, as either side changes.
- A stats line reports added, removed and unchanged line counts.
- Removed lines render with a red tint, added lines with a green tint.
- When a removed line is immediately followed by an added line, the pair is
  treated as one edited line and refined with `diffChars`: removed
  characters and added characters get stronger highlights on their side.
- Swap exchanges the two inputs; Clear empties both.
- The core 5,000-lines-per-side limit surfaces as a clear error message
  (the "too many lines" case) instead of a hang or a silent failure.

## Privacy

- Fully client-side. Neither text is uploaded, stored or logged.

## Flow

```mermaid
flowchart TD
  A[Original text] --> C[diffLines LCS]
  B[Revised text] --> C
  C --> D{Over 5000 lines?}
  D -- yes --> E[Show limit error]
  D -- no --> F[Stats: added / removed / unchanged]
  F --> G[Render lines with tints]
  G --> H{Removed followed by added?}
  H -- yes --> I[diffChars highlight inside the pair]
  H -- no --> G
```
