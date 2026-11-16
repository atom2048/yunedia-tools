# Clock

- **URL**: https://clock.yunedia.com/ (ja: /ja/)
- **Purpose**: Current time in digital and analog form, a multi-zone world clock, and a full-screen display.
- **Inputs**: Mode tab (digital / analog / world), world-clock zone add/remove, full-screen button.
- **Processing**: 250 ms interval updates a single `Date` state. Digital uses `Intl.DateTimeFormat` (24-hour). Analog renders SVG hands rotated from the same state. World rows format the same instant per zone via Intl `timeZone`.
- **Storage**: World-clock zone list in localStorage `yt-world-clock`. Nothing else stored.
- **Privacy**: No network calls. The displayed time is the device clock.
- **Ads**: Disabled on this page (registry `ads: false`, full-screen use).

```mermaid
flowchart LR
  A[250 ms tick] --> B[New Date state]
  B --> C[Digital format]
  B --> D[SVG hand angles]
  B --> E[Per-zone Intl format]
  F[Zone add/remove] --> G[localStorage yt-world-clock]
  G --> E
```
