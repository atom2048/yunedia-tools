# Original Card Game — Higher or Lower (games.yunedia.com/card)

- Tool ID: `card-game` / App: `apps/fun` / Island: `CardGame.tsx`
- Purpose: Guess whether the next card from the deck is higher or lower
  than the current one and build the longest streak you can. Free, no
  account, no ads, no money or prizes.

## Processing

A standard 52-card deck (ranks 2–14, Ace high; suits do not affect
comparisons) is shuffled with the Fisher-Yates shuffle from the shared
crypto-backed `src/lib/random.ts`. Drawn cards do not return to the
deck, and the remaining count is displayed. When the deck runs out
mid-game, a fresh shuffled deck replaces it and play continues, with a
message noting the reshuffle.

Rules, stated on the page itself: a correct guess adds 1 to the streak
and the drawn card becomes the current card. A wrong guess ends the
game. A tie — the next card having the same rank — also ends the game:
a tie counts as a loss.

## Storage

Best streak in localStorage key `yt-cardgame-best` as a plain number,
updated whenever a streak (in progress or final) exceeds it.

## Privacy

Everything runs locally; nothing is sent or tracked.

## Behaviour notes

Because cards are not replaced, the odds genuinely shift as the deck
depletes (for example, once all four Aces are gone the current King can
only tie or go lower). This is a property of the real deck, shown
openly via the remaining-cards count.

## Flow

```mermaid
flowchart LR
  A[Shuffled deck, first card shown] --> B{Guess higher / lower}
  B --> C[Draw next card]
  C -- correct --> D[Streak +1, drawn card becomes current]
  C -- wrong or tie --> E[Game over, best updated]
  D --> B
```
