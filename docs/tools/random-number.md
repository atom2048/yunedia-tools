# Random Number Generator (random.yunedia.com)

- Tool ID: `random-number` / App: `apps/fun` / Island: `RandomNumber.tsx`
- Purpose: Generate random integers or decimals in a chosen range, with
  optional uniqueness and sorting. Free, no account.

## Processing

All values come from `src/lib/random.ts` in apps/fun, which wraps the Web
Crypto API. Integers use rejection sampling over `crypto.getRandomValues`
so every value in the range is equally likely (no modulo bias). Decimals
map a 53-bit random value onto [min, max) and are formatted to the chosen
number of decimal places.

Validation: count must be 1–100 and min < max. In integer mode with
duplicates off, the count must not exceed the number of integers in the
range; violations show an error instead of looping.

## Storage

None. Results live in component state and disappear on navigation.

## Privacy

Generation is entirely local. Nothing is sent to a server.

## Behaviour notes

The no-duplicates integer mode redraws until the requested count of
distinct values is reached; the range-size validation above guarantees
this terminates. Copy uses the async Clipboard API with a textarea
fallback and copies the values comma-separated.

## Flow

```mermaid
flowchart LR
  A[Count / min / max / mode] --> B{Valid?}
  B -- no --> C[Error message]
  B -- yes --> D[randomInt / randomFloat draws]
  D --> E[Optional dedupe and sort]
  E --> F[Result badges]
  F --> G[Copy comma-separated]
```
