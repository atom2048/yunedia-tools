# Timer

- **URL**: https://timer.yunedia.com/ (ja: /ja/)
- **Purpose**: Multiple independent countdown timers running at once.
- **Inputs**: Label, hours/minutes/seconds; per-timer Pause, Resume, Reset, Delete.
- **Processing**: Adding a timer stores an absolute `endAt = Date.now() + duration`. A 200 ms tick recomputes remaining via `remainingMs(endAt, now)`, so background tabs and reloads stay correct. Pause freezes the remaining ms; Resume sets a new `endAt`. On reaching zero the card is marked done, a WebAudio beep plays twice and the card flashes.
- **Storage**: Whole timer list in localStorage `yt-timers` (endAt-based).
- **Privacy**: Nothing is sent to a server. Sound requires a prior page interaction (browser policy).
- **Ads**: Disabled on this page (registry `ads: false`).

```mermaid
flowchart LR
  A[Add: label + duration] --> B[endAt = now + duration]
  B --> C[200 ms tick: remainingMs]
  C --> D{remaining = 0?}
  D -->|yes| E[Beep + flash + done]
  D -->|no| C
  F[Pause] --> G[Store remaining, clear endAt]
  G --> H[Resume: new endAt]
  B --> I[Persist list to localStorage]
```
