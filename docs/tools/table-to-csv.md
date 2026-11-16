# Table Image to CSV

- **URL**: https://image.yunedia.com/table (ja: /ja/table)
- **Purpose**: Turn a photo or screenshot of a table into an editable CSV grid: on-device OCR reads the words and their positions, the grid is rebuilt from the word layout, and the result can be fixed cell by cell before downloading.
- **Inputs**: One image file and a language selection (`eng`, `jpn`, `eng+jpn`).
- **Processing**: Uses tesseract.js v5 like Image OCR, but requests TSV output (`worker.recognize(file, {}, { tsv: true })`). The pure clustering module `src/lib/table-grid.ts` (unit-tested on synthetic TSV) parses the word rows (level 5, non-empty text), groups words into rows by vertical overlap (at least 50% of the smaller word height), and assigns columns by clustering word x-intervals (intervals that overlap or nearly touch merge into one column; each word joins the first column whose interval it overlaps, otherwise starts a new column at its own position). Words inside one cell are joined with a single space in reading order; positions with no word become empty cells. The grid is shown as editable inputs and exported with `gridToCsv`, which applies the spreadsheet formula-injection guard (cells starting with `=`, `+`, `-`, `@` get an apostrophe prefix) and RFC 4180 quoting.
- **Layout estimate — stated on the page**: The reconstruction uses word positions only; ruled lines are ignored. Merged cells, multi-line cells, and skewed or rotated scans will not reconstruct perfectly. A word that spans two columns bridges them into one; a wide gap inside one cell can split it into two columns. Reviewing the editable grid before download is part of the workflow, not an afterthought.
- **CDN note**: Same as Image OCR — the first run downloads the OCR engine and language data from the Tesseract CDN (jsDelivr); recognition itself is on-device and the image is never uploaded.
- **Limits**: One image per run. If no words are recognized, the page says so and no grid is produced. Very wide tables produce a horizontally scrollable grid.
- **Storage**: None. The image preview object URL is revoked when the image changes or on unmount; the grid exists only in page state, and the page warns before leaving with a file loaded.
- **Privacy**: The image and the extracted table never leave the device.
- **Ads**: Disabled on this page (registry `ads: false`).

```mermaid
flowchart LR
  A[Table image] --> B[createWorker with logger]
  B --> C[recognize with TSV output]
  C --> D[parseTsvWords: level-5 words + boxes]
  D --> E[groupRows by y-overlap]
  E --> F[assignColumns by x-interval clusters]
  F --> G[Editable grid]
  G --> H[gridToCsv with formula guard]
  H --> I[Download .csv]
```
