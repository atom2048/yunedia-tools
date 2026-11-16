# Pomodoro Timer

- **URL**: https://timer.yunedia.com/pomodoro (ja: /ja/pomodoro)
- **Purpose**: Focus/break cycles with configurable lengths and a daily session count.
- **Inputs**: Focus, short break, long break minutes; cycles before long break; auto-start toggle; Start/Pause/Reset.
- **Processing**: Phases run against an absolute `endAt`. On phase end: beep, focus completions increment the session count, and the next phase is short break (long break every N cycles) or focus. With auto-start off, the next phase waits at full length.
- **Storage**: localStorage `yt-pomodoro` holds settings plus `{date, sessions}`; the session count resets when the local date changes.
- **Privacy**: Device-only storage, nothing uploaded.
- **Ads**: Disabled on this page (registry `ads: false`).

```mermaid
flowchart LR
  A[Start focus] --> B[endAt reached]
  B --> C[Beeps, sessions + 1]
  C --> D{cycle count reached?}
  D -->|no| E[Short break]
  D -->|yes| F[Long break]
  E --> G{auto-start?}
  F --> G
  G -->|yes| A
  G -->|no| H[Wait at full length]
```
