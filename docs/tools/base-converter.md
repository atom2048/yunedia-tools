# Number Base Converter (study.yunedia.com/base-converter)

- Tool ID: `base-converter` / App: `apps/study` / Island: `BaseConverter.tsx`
- Purpose: Convert integers between any bases from 2 to 36, exactly,
  plus a quick table in bases 2, 8, 10 and 16. Free, no account.

## Processing

All conversion delegates to `convertBase` in `@yunedia/core-study`,
which parses with BigInt arithmetic, so values beyond 2^53 convert
without digit loss. Digits above 9 use letters a–z (a = 10 … z = 35),
case-insensitively; a leading minus sign is supported. An invalid digit
for the chosen source base produces the library's error message. The
quick table converts the same input into bases 2, 8, 10 and 16 and is
hidden while the input is invalid.

## Storage

None.

## Privacy

All computation is local; nothing is transmitted.

## Behaviour notes

Conversion is live as you type. The result can be copied with the shared
clipboard helper (Clipboard API with textarea fallback).

## Limitations

Integers only — no fractional parts, no two's-complement or IEEE 754
views, and prefixes such as `0x` are rejected rather than stripped.

## Flow

```mermaid
flowchart LR
  A[Value + from base + to base] --> B[core-study convertBase - BigInt]
  B --> C[Result + copy]
  B --> D[Quick table: bases 2, 8, 10, 16]
  B -->|invalid digit| E[Error message]
```
