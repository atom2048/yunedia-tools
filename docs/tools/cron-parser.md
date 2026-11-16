# Cron Expression Parser

- Tool ID: `cron-parser`
- URL: https://dev.yunedia.com/cron (ja: /ja/cron)
- App: `apps/dev`, island: `src/components/CronParserTool.tsx`

## Purpose

Explain a standard 5-field cron expression and preview its next runs.

## Behavior

- Parsing uses `parseCron` from `@yunedia/core-dev` (which powers
  `nextRuns` and `describeCron`). Lists, ranges, steps, month names and
  weekday names are supported.
- The breakdown table summarizes each field's matched value set, or "every"
  when the field matches its full range.
- The next 10 runs are computed with `nextRuns` from the current time and
  formatted with `Intl.DateTimeFormat` in the visitor's local time.
- Semantics follow standard cron: 0 and 7 both mean Sunday, and when both
  day fields are restricted, a match of either one triggers a run.
- Six preset buttons load common expressions. Nicknames (@daily) and
  seconds fields are not supported, and the page says so.

## Privacy

- 100% client-side. Nothing is stored or sent to a server.

## Flow

```mermaid
flowchart TD
  A[Expression input] --> B[parseCron]
  B -- Error --> C[Show parse error]
  B -- OK --> D[Field breakdown table]
  B --> E[nextRuns from now, 10 entries]
  E --> F[Format with Intl in local time]
```
