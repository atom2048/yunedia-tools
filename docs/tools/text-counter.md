# Character Counter (text-counter)

- URL: https://text.yunedia.com/ (ja: /ja/)
- App: apps/qr-text, island `TextCounter.tsx`
- Registry: subdomain `text`, path `/`, ads allowed

## Purpose

Count characters, words, lines, sentences, paragraphs and bytes of a text in
real time, with a target-length tracker for essays and reports.

## Processing

- All counts come from `countText` in `@yunedia/core-text` (Intl.Segmenter
  based grapheme, word and sentence segmentation; UTF-8 byte length via
  TextEncoder).
- Displayed stats: characters, characters without whitespace, words, lines,
  sentences, paragraphs, bytes (UTF-8) and report characters (line breaks
  excluded).
- The target tracker compares report characters against a target chosen from
  presets (400 / 800 / 1000 / 2000) or a custom number, and shows a progress
  bar with percentage plus remaining or over-target counts.
- Numbers are formatted with `Intl.NumberFormat` for the page locale.
- Copy and Clear buttons act on the textarea content. The tool starts empty;
  there is no sample text.

## Privacy

- Counting is fully local. The text is never transmitted or stored, and it
  disappears when the page is closed.

## Flow

```mermaid
flowchart TD
  A[Type or paste text] --> B[countText via core-text]
  B --> C[Stats grid updates live]
  B --> D[Report characters vs target]
  D --> E[Progress bar, percentage, remaining]
  A --> F{Copy or Clear}
```
