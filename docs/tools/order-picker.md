# Order Picker (random.yunedia.com/order)

- Tool ID: `order-picker` / App: `apps/fun` / Island: `OrderPicker.tsx`
- Purpose: Put a list of items into a fair random order — presentation
  order, play order, seating and the like. Free, no account.

## Processing

Items are the non-empty lines of the textarea (at least 2 required).
Shuffling uses the Fisher-Yates shuffle from the shared crypto-backed
`src/lib/random.ts`, so every possible ordering is equally likely. The
result is shown as a numbered list and can be copied in the same format.

## Storage

None. Items and the current order live in component state.

## Privacy

Items never leave the browser and are not stored.

## Behaviour notes

Duplicates are kept as separate entries and may appear more than once in
the result; nothing is deduplicated. Reshuffling replaces the previous
order entirely.

## Flow

```mermaid
flowchart LR
  A[Items textarea] --> B[Shuffle]
  B --> C[Fisher-Yates with crypto draws]
  C --> D[Numbered list]
  D --> E[Copy / reshuffle]
```
