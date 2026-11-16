# HTML Entities Converter

- Tool ID: `html-entities`
- URL: https://dev.yunedia.com/html-entities (ja: /ja/html-entities)
- App: `apps/dev`, island: `src/components/HtmlEntities.tsx`

## Purpose

Convert text to and from HTML entities and numeric character references.

## Behavior

- Encode modes come from `encodeHtmlEntities` in `@yunedia/core-dev`:
  minimal (only `& < > " '`), named (named entity where the built-in table
  has one, numeric otherwise) and numeric (decimal reference for every
  non-ASCII character).
- Decode uses `decodeHtmlEntities`, which handles named entities from the
  same table plus decimal (`&#169;`) and hexadecimal (`&#xA9;`) references.
  Unknown entity names are left unchanged.

## Privacy

- 100% client-side. Nothing is stored or sent to a server.

## Flow

```mermaid
flowchart TD
  A[Input text] --> B{Encode or decode?}
  B -- Encode --> C[encodeHtmlEntities with chosen mode]
  B -- Decode --> D[decodeHtmlEntities]
  C & D --> E[Show result]
```
