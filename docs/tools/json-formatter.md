# JSON Formatter & Validator

- Tool ID: `json-formatter`
- URL: https://dev.yunedia.com/json (ja: /ja/json)
- App: `apps/dev`, island: `src/components/JsonFormatter.tsx`

## Purpose

Format, minify, key-sort and validate JSON text without sending it anywhere.

## Behavior

- Format uses `formatJson` from `@yunedia/core-dev` with 2 or 4 spaces; the
  tab option converts structural 2-space indentation of the formatted output
  to tabs.
- Minify uses `minifyJson`. Sort keys uses `sortJsonKeys`, which orders object
  keys lexicographically at every depth and preserves array order.
- Validate only runs `checkJson` and reports the parser's error message.
- Input/output character counts are displayed.

## Privacy

- 100% client-side. Nothing is stored or sent to a server.

## Flow

```mermaid
flowchart TD
  A[User pastes JSON] --> B{Action}
  B -- Format --> C[formatJson with chosen indent]
  B -- Minify --> D[minifyJson]
  B -- Sort keys --> E[sortJsonKeys]
  B -- Validate --> F[checkJson]
  C & D & E --> G[Show output or parser error]
  F --> H[Show valid message or error]
```
