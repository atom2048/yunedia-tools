# Stopwatch

- **URL**: https://stopwatch.yunedia.com/ (ja: /ja/)
- **Purpose**: Centisecond stopwatch with laps, highlights and export.
- **Inputs**: Start, Stop, Lap, Reset, Export CSV, Copy.
- **Processing**: Elapsed time derives from `performance.now()` deltas plus an accumulated offset across pauses; display refreshes every 31 ms as MM:SS.cs. Lap time is the delta from the previous lap total. With 2+ laps, fastest is green and slowest is red.
- **Storage**: None. Laps live in page state and are lost on reload.
- **Privacy**: Fully client-side. CSV is generated as a Blob download (`stopwatch-laps.csv`); Copy uses the Clipboard API.
- **Ads**: Disabled on this page (registry `ads: false`).

```mermaid
flowchart LR
  A[Start] --> B[performance.now delta + accumulated]
  B --> C[31 ms display update]
  B --> D[Lap: record delta]
  D --> E[Lap table + fastest/slowest]
  E --> F[CSV Blob download]
  E --> G[Clipboard copy]
```
