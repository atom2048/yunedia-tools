# Excel to HTML

- Tool ID: `excel-to-html`
- URL: https://dev.yunedia.com/excel-to-html (ja: /ja/excel-to-html)
- App: `apps/dev`, island: `src/components/ExcelToHtml.tsx`

## Purpose

Turn a spreadsheet (.xlsx, .xls, .csv) into a plain HTML table.

## Behavior

- The file is read with `File.arrayBuffer()` and parsed in the browser with
  the SheetJS `xlsx` package. Multi-sheet workbooks get a sheet selector.
- The sheet is converted with `sheet_to_json` in header:1 (array-of-arrays)
  mode; every value is stringified.
- The preview renders through React, so cell text is escaped by React and
  never interpreted as HTML. The Copy HTML button builds the equivalent
  markup string with an explicit `escapeHtml` for every cell.
- Preview and copied HTML are capped at the first 500 rows; when the sheet
  is longer, the total row count and the truncation are stated explicitly.
- Formatting, formulas (shown as computed values) and merged cells are not
  reproduced; the page notes say so.

## Privacy

- The file is read only in the browser and never uploaded anywhere.

## Flow

```mermaid
flowchart TD
  A[User picks a file] --> B[arrayBuffer + XLSX.read]
  B --> C[Select sheet]
  C --> D[sheet_to_json to string rows]
  D --> E[Render first 500 rows via React]
  E --> F[Copy HTML builds escaped table markup]
```
