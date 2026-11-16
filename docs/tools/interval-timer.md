# Interval Timer

- **URL**: https://timer.yunedia.com/interval (ja: /ja/interval)
- **Purpose**: Repeating work/rest intervals for training and study (e.g. Tabata).
- **Inputs**: Prepare seconds, work seconds, rest seconds, rounds; Start/Pause/Reset.
- **Processing**: Phase machine prepare → work → rest → work … Each phase has its own absolute `endAt`. Rest is skipped after the final round. Phase changes beep: high pitch (990 Hz) for work, low (550 Hz) for rest, double beep at completion.
- **Storage**: None (settings are session-only).
- **Privacy**: Fully client-side.
- **Ads**: Disabled on this page (registry `ads: false`).

```mermaid
flowchart LR
  A[Prepare] --> B[Work round n]
  B --> C{last round?}
  C -->|yes| D[Done, double beep]
  C -->|no| E[Rest]
  E --> B
```
