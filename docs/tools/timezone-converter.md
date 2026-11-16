# Time Zone Converter

- **URL**: https://clock.yunedia.com/timezone-converter (ja: /ja/timezone-converter)
- **Purpose**: Convert a wall-clock date/time from one IANA zone to another, DST-aware.
- **Inputs**: `datetime-local` value (defaults to now), from-zone select, to-zone select, swap button.
- **Processing**: `@yunedia/core-time` `convertTimeZone(isoLocal, fromZone, toZone)` resolves the source offset via Intl, then formats the instant in the target zone and reports the target UTC offset. A reference table shows the same instant in Tokyo, New York, London and Los Angeles.
- **Storage**: None.
- **Privacy**: Input never leaves the browser.
- **Notes**: Nonexistent/ambiguous local times at DST boundaries follow the browser's Intl rules.

```mermaid
flowchart LR
  A[datetime-local input] --> B[convertTimeZone]
  C[From zone] --> B
  D[To zone] --> B
  B --> E[Result date/time + UTC offset]
  B --> F[Major cities table]
```
