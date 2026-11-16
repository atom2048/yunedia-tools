# Unicode Converter

- Tool ID: `unicode`
- URL: https://dev.yunedia.com/unicode (ja: /ja/unicode)
- App: `apps/dev`, island: `src/components/UnicodeTool.tsx`

## Purpose

Convert text to and from Unicode escape sequences, and inspect the code
points of any text.

## Behavior

- Escape uses `escapeUnicode` from `@yunedia/core-dev` with three styles:
  `\uXXXX`, `\u{...}` and `0xXXXX`. Printable ASCII passes through; code
  points above U+FFFF always use the `\u{...}` style in `\u` mode.
- Unescape uses `unescapeUnicode`, accepting `\uXXXX`, `\u{...}` and `\xXX`.
- The inspection table is built from `codePointInfo`: per character it shows
  the U+ code point, decimal value, UTF-8 bytes, UTF-16 code units and
  whether the character is a surrogate pair. The table is capped at the
  first 200 characters with a note.

## Privacy

- 100% client-side. Nothing is stored or sent to a server.

## Flow

```mermaid
flowchart TD
  A[Input text] --> B{Escape or unescape?}
  B -- Escape --> C[escapeUnicode with chosen style]
  B -- Unescape --> D[unescapeUnicode]
  A --> E[codePointInfo table]
  C & D --> F[Show result]
```
