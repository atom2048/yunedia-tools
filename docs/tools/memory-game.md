# Memory Game (games.yunedia.com/memory)

- Tool ID: `memory-game` / App: `apps/fun` / Island: `MemoryGame.tsx`
- Purpose: The classic card-matching memory game with emoji pairs, in
  three board sizes, tracking moves and time. Free, no account, no ads.

## Processing

Board sizes: 4×3 (6 pairs), 4×4 (8 pairs), 6×5 (15 pairs), drawn from a
fixed set of 15 emoji. The deck is two copies of each chosen emoji,
shuffled with the Fisher-Yates shuffle from the shared crypto-backed
`src/lib/random.ts`. The deck is dealt on the client after mount (and on
size change or New game), so the prerendered HTML never contains a
layout.

Flipping two cards counts as one move. A matching pair stays face up;
a mismatch flips back after 750 ms, during which further flips are
locked. The timer starts on the first flip and stops when the last pair
is matched.

## Storage

Best (fewest moves) per board size in localStorage key
`yt-memorygame-best` as a JSON object, written on a win when improved.

## Privacy

Everything runs locally; nothing is sent or tracked.

## Behaviour notes

Emoji glyphs render with the device's own emoji font, so the artwork
varies by platform; pairing is by emoji identity, not by appearance.

## Flow

```mermaid
flowchart LR
  A[Choose size] --> B[Deal shuffled pairs]
  B --> C[Flip card]
  C --> D{Second card}
  D -- match --> E[Stay face up]
  D -- no match --> F[Flip back after 750ms]
  E --> G{All matched?}
  G -- yes --> H[Win: moves + time, best saved]
```
