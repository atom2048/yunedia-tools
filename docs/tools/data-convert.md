# JSON / CSV / YAML Converter

- Tool ID: `data-convert`
- URL: https://dev.yunedia.com/convert (ja: /ja/convert)
- App: `apps/dev`, island: `src/components/DataConvert.tsx`

## Purpose

Convert structured data between JSON, CSV and YAML in the browser.

## Behavior

- JSON is parsed/stringified natively. CSV uses `csvToJson` / `jsonToCsv`
  from `@yunedia/core-dev`: the first CSV row is the header, CSV output takes
  an array of objects (or one object) and uses the union of keys as columns.
- YAML uses the `yaml` package (`parse` / `stringify`).
- Values read from CSV stay strings. Objects nested into CSV cells are
  JSON-encoded by `jsonToCsv`.
- A swap button reverses the conversion direction using the current output.
- A sample JSON array can be loaded with one click.

## Privacy

- 100% client-side. Nothing is stored or sent to a server.

## Flow

```mermaid
flowchart TD
  A[Input text + formats] --> B{Parse by input format}
  B -- JSON --> C[JSON.parse]
  B -- CSV --> D[csvToJson]
  B -- YAML --> E[yaml parse]
  C & D & E --> F{Serialize by output format}
  F --> G[Show output or error]
```
