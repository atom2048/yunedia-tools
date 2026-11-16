# Lunch Picker (random.yunedia.com/lunch)

- Tool ID: `lunch-picker` / App: `apps/fun` / Island: `LunchPicker.tsx`
- Purpose: Keep a personal list of lunch candidates and let a random
  draw pick today's lunch. Free, no account.

## Processing

Candidates are added and removed in a simple list UI. The pick draws the
winner up front with `pick()` from the shared crypto-backed
`src/lib/random.ts` (uniform over the candidates), then plays a
slot-style cycling display — random candidates flashing with growing
intervals — that lands on the pre-drawn result.

## Storage

Candidates persist in localStorage key `yt-lunch-candidates` as a JSON
array of strings. The list is loaded once on mount and re-saved on every
change. Corrupt or unavailable storage degrades to an in-session list.

## Privacy

Candidates are stored only in this browser and never sent to a server.

## Behaviour notes

With no candidates, the page shows an empty-state message and picking
shows an error asking for at least one candidate. Duplicates are allowed
and act as extra weight, since each entry is drawn independently.

## Flow

```mermaid
flowchart LR
  A[Add candidates] --> B[(yt-lunch-candidates)]
  B --> C[Pick]
  C --> D[pick draws winner]
  D --> E[Cycling display slows]
  E --> F[Lands on winner]
```
