# Calendar

- **URL**: https://calendar.yunedia.com/ (ja: /ja/)
- **Purpose**: Monthly calendar with ISO week numbers and per-day facts.
- **Inputs**: Previous/today/next month buttons; click a day.
- **Processing**: The grid is built with UTC calendar math from `@yunedia/core-time` (`parseISODate`, `addDays`, `toISODate`), weeks starting Sunday. ISO week numbers use the Thursday rule. The detail panel computes day of year and days remaining in the year with `daysBetween`.
- **Storage**: None.
- **Privacy**: Pure computation, no external data. Public holidays are intentionally not shown (see Business Days Calculator).
- **Notes**: Today and the selected day use the viewer's local calendar date.

```mermaid
flowchart LR
  A[Month cursor] --> B[6x7 grid from Sunday]
  B --> C[ISO week per row]
  D[Click day] --> E[Detail: day of year, ISO week, days left]
```
