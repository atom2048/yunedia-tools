# Date Difference Calculator

- **URL**: https://calendar.yunedia.com/date-difference (ja: /ja/date-difference)
- **Purpose**: Exact span between two dates in days, weeks, months and years.
- **Inputs**: Start date, end date (either order), "include both endpoints" checkbox.
- **Processing**: `@yunedia/core-time` `dateDifference` (calendar-aware, month-end clamped) and `daysBetween` on UTC calendar days, so time zones and DST cannot affect results. The checkbox adds 1 to the displayed total only, and says so on the page.
- **Storage**: None.
- **Privacy**: Fully client-side.

```mermaid
flowchart LR
  A[Start date] --> C[dateDifference + daysBetween]
  B[End date] --> C
  C --> D[Total days, weeks, months, years]
  E[Include both endpoints] -->|+1, labelled| D
```
