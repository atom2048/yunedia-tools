# GPA Calculator (study.yunedia.com/gpa)

- Tool ID: `gpa-calculator` / App: `apps/study` / Island: `GpaCalculator.tsx`
- Purpose: Compute a credit-weighted GPA from course grades, using either
  the US 4.0 letter scale or the Japanese 秀・優・良・可 scale. Free, no account.

## Processing

Each row holds an optional course name, a grade (selected from the active
scale) and a credit count. The GPA is Σ(points × credits) / Σcredits over
rows with credits > 0. Rows with empty, negative or non-numeric credits are
ignored; if any non-empty invalid credit value exists, a notice is shown.
Switching scales clamps each row's grade index to the new scale's range.

## Storage

The scale and all rows are persisted to localStorage key
`yt-gpa-calculator` and restored on load. Nothing is sent to a server.

## Privacy

Course names and grades never leave the device. Clearing browser storage
deletes them.

## Behaviour notes

At least one row always remains (the last row cannot be removed). The
"counted credits" total excludes 0-credit rows while "total credits"
includes every valid row, which lets pass/fail courses be listed without
affecting the GPA.

## Limitations

Universities apply their own conversion tables and rounding rules, so the
result is an estimate and may differ from an official transcript. Only the
two built-in scales are available; percentage-to-GPA conversion is not
supported.

## Flow

```mermaid
flowchart LR
  A[Grade scale + course rows] --> B[Weighted sum of points × credits]
  B --> C[GPA / counted credits / total credits]
  A --> D[localStorage yt-gpa-calculator]
  D --> A
```
