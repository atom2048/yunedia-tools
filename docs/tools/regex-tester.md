# Regex Tester

- Tool ID: `regex-tester`
- URL: https://dev.yunedia.com/regex (ja: /ja/regex)
- App: `apps/dev`, island: `src/components/RegexTester.tsx`

## Purpose

Test JavaScript regular expressions against sample text with highlighted
matches and capture-group inspection.

## Behavior

- Pattern, flags (g/i/m/s/u/y checkboxes) and test text are evaluated live
  on every change.
- Matches are highlighted with `<mark>` in a preview and listed in a table
  with index, matched text and groups (numbered and named).
- Without the g or y flag, only the first match is reported, matching
  JavaScript `exec` semantics. Empty matches advance the search position by
  one character to avoid infinite loops.
- Safety caps, stated on the page: pattern ≤ 500 characters, test text
  truncated at 20,000 characters, at most 1,000 matches, match table shows
  the first 100. Invalid patterns show the engine's error message.
- The notes honestly state that evaluation runs on the main thread and
  pathological patterns can still be slow within the caps.

## Privacy

- 100% client-side. Pattern and text never leave the browser.

## Flow

```mermaid
flowchart TD
  A[Pattern + flags + text] --> B{Within caps?}
  B -- No --> C[Show cap notice]
  B -- Yes --> D[new RegExp and exec loop]
  D -- Syntax error --> E[Show engine error]
  D -- OK --> F[Highlighted preview + match table]
```
