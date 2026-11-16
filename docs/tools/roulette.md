# Roulette (random.yunedia.com/roulette)

- Tool ID: `roulette` / App: `apps/fun` / Island: `Roulette.tsx`
- Purpose: Spin a wheel built from your own entries (2–24) and let it
  pick one. Free, no account.

## Processing

Entries are the non-empty lines of the textarea. The wheel is drawn on a
360×360 canvas with one segment per entry, cycling a 12-color palette,
with labels truncated to 12 characters on the wheel only.

The winner is decided before the wheel moves: `randomInt(n)` from the
shared crypto-backed `src/lib/random.ts` picks the target segment
uniformly. The spin then animates the rotation over 4 s with an
ease-out cubic curve (requestAnimationFrame), adding five full turns and
the exact offset that brings the target segment's center to the pointer
at the top. Rotation is carried in a ref so consecutive spins continue
from the previous resting angle.

## Storage

None. Entries and the winner history (last 10) live in component state.

## Privacy

Entries never leave the browser and are not stored.

## Behaviour notes

Editing entries redraws the wheel immediately. Spinning with fewer than
2 or more than 24 entries shows an error and does not move. There is no
weighting; duplicating a line gives that label multiple segments and a
proportionally higher chance.

## Flow

```mermaid
flowchart LR
  A[Textarea entries] --> B[Canvas wheel]
  B --> C[Spin]
  C --> D[randomInt picks target]
  D --> E[4s ease-out rotation to target]
  E --> F[Winner + history]
```
