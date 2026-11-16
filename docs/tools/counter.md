# Counter (count.yunedia.com)

- Tool ID: `counter` / App: `apps/notes` / Island: `CounterApp.tsx`
- Purpose: Multiple named counters with per-counter step, a running total,
  a change history and CSV export. Free, no account.

## Data model

`Counter = { id, name, value, step, history: { at, value }[] }`. History is
newest-first and capped at 200 entries per counter; resets to 0 are recorded
like any other change. Name and step edits are settings and are not recorded.

## Storage

localStorage key `yt-counters`, holding `{ counters: Counter[] }`. State is
loaded on mount, validated record by record, and written back on every
change. The first run starts with one functional counter at 0
("Counter 1" / "カウンター 1"); no sample or fake data is seeded.

## Privacy

Counters never leave the device. There is no server component and no
tracking of what is counted. CSV export is generated locally as a Blob
download with columns: counter name, ISO timestamp, value.

## Behaviour notes

The header total is the sum of all counter values. Values may go negative.
If localStorage is unavailable (for example in some private modes), the app
still counts for the session and shows a storage warning.

## Flow

```mermaid
flowchart LR
  A[Press +step / -step / Reset] --> B[New value computed]
  B --> C[Prepend history entry, cap 200]
  C --> D[Persist to localStorage]
  D --> E[Total recomputed]
  A --> F[Export CSV]
  F --> G[Blob download of all histories]
```
