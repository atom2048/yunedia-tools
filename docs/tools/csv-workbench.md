# CSV Workbench

- Tool ID: `csv-workbench`
- URL: https://dev.yunedia.com/csv (ja: /ja/csv)
- App: `apps/dev`, island: `src/components/CsvWorkbench.tsx`, pure transforms in `src/lib/csv-workbench.ts` (unit-tested)

## Purpose

Open a CSV file (or pasted CSV text) into an editable table, clean it up — remove duplicate rows, drop or rename columns, fix cells — and download it as CSV or JSON. The JSON/CSV/YAML Converter (`data-convert`) translates between formats; the Workbench is for editing the table itself.

## Behavior

- Parsing reuses `@yunedia/core-dev`'s `parseCsvRows` — the same parser the converter uses. The first row becomes the headers; longer rows are truncated to the header width and shorter rows are padded with empty cells. A file with no rows at all is rejected with an error message.
- The preview renders at most the first 100 rows as editable inputs (the cap is stated on the page whenever it applies). Downloads always include every row.
- Dedupe removes rows whose cells are all exactly identical to an earlier row (no trimming — `"1 "` and `"1"` are different rows) and reports how many rows were removed, or that none were found.
- Column headers are renamed by typing in the header field; the name is trimmed on blur and an empty name reverts to the previous one (a column never ends up nameless). Dropping a column is refused for the last remaining column.
- CSV export applies the OWASP formula-injection guard from core-dev (`guardCsvFormula`: cells starting with `=`, `+`, `-`, `@` — including after leading spaces/tabs — get an apostrophe prefix) plus RFC 4180 quoting, with CRLF line endings. JSON export is an array of objects keyed by header; with duplicate header names the later column wins, matching core-dev's `csvToJson` semantics.

## Privacy

- 100% client-side. The file is never uploaded and nothing is persisted (registry storage flag `N`): the table lives in page state only, and the page warns before leaving while a table is loaded.

## Flow

```mermaid
flowchart TD
  A[CSV file or pasted text] --> B[tableFromCsv via core-dev parseCsvRows]
  B --> C[Editable preview, first 100 rows]
  C --> D[Dedupe / drop column / rename header / edit cells]
  D --> E{tableToCsv with formula guard}
  D --> F[tableToJson]
  E --> G[Download .csv]
  F --> H[Download .json]
```
