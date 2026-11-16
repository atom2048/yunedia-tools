# Coin Flip (random.yunedia.com/coin)

- Tool ID: `coin-flip` / App: `apps/fun` / Island: `CoinFlip.tsx`
- Purpose: Flip a coin with a 3D flip animation, keeping session counts
  of heads and tails plus the current streak. Free, no account.

## Processing

The result is drawn once per flip with `randomInt(2)` from the shared
crypto-backed `src/lib/random.ts` (heads = 0, tails = 1, exactly 50/50).
The coin is a CSS 3D element with a heads face and a tails face
pre-rotated 180°. A flip advances the cumulative rotateX by at least five
full turns, plus a half turn when the result is tails, over a 1 s
transition, so the coin always lands showing the drawn result.

Counts and the streak update when the animation completes. A streak
continues while the same face repeats and restarts at 1 on the other
face. Reset zeroes the counts and the streak.

## Storage

None. Counts live in component state for the session only.

## Privacy

Flips are generated locally; nothing is sent or stored.

## Behaviour notes

The Flip button is disabled during the animation so results and counts
can never desynchronize. The visible face is driven purely by the final
rotation; an aria-live label announces the result for screen readers.

## Flow

```mermaid
flowchart LR
  A[Flip] --> B[randomInt 2]
  B --> C[Rotate at least 5 turns to result face]
  C --> D[Update counts + streak]
  D --> E[Reset optional]
```
