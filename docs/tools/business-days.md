# Business Days Calculator

- **URL**: https://calendar.yunedia.com/business-days (ja: /ja/business-days)
- **Purpose**: Count business days in a range, or add business days to a date.
- **Inputs**: Mode (count / add), dates, day count (negative allowed), JP-holiday toggle, custom holidays textarea.
- **Processing**: `@yunedia/core-time` `countBusinessDays` / `addBusinessDays` with a holiday set merged from the built-in 2026 Japanese set (`src/lib/jp-holidays-2026.ts`, includes substitute holidays) and validated custom lines. Count includes both endpoints when they are business days; Add does not count the start day.
- **Storage**: None.
- **Privacy**: Fully client-side.
- **Limitations**: The built-in holiday set covers 2026 only; this is stated on the page and other years need custom entries.

```mermaid
flowchart LR
  A[Mode: count] --> C[countBusinessDays]
  B[Mode: add] --> D[addBusinessDays]
  E[JP 2026 set + custom lines] --> C
  E --> D
  C --> F[Business day count]
  D --> G[Result date]
```
