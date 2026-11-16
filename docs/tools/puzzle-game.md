# Puzzle Game (games.yunedia.com/puzzle)

- Tool ID: `puzzle-game` / App: `apps/fun` / Island: `PuzzleGame.tsx`
- Purpose: A sliding tile puzzle in 3×3, 4×4 and 5×5, with move and
  time tracking. Free, no account, no ads.

## Processing

Tiles are numbered 1..n²−1 with one empty space; the goal is numeric
order with the blank at the bottom right. A purely random arrangement
would be unsolvable half of the time, so the shuffle instead performs
60·n random legal moves from the solved state (never immediately
reversing the previous move), using `randomInt` from the shared
crypto-backed `src/lib/random.ts`. Every move is reversible, so the
result is solvable by construction; if the walk ends back at the solved
board, it keeps walking.

Moves are made by clicking a tile adjacent to the blank, or with the
arrow keys when the board has focus. An arrow names the direction a
tile slides into the blank (ArrowUp slides the tile below the blank
upward). The timer starts on the first move.

## Storage

Best time (seconds) per size in localStorage key `yt-puzzlegame-best`
as a JSON object, written on a win when improved.

## Privacy

Everything runs locally; nothing is sent or tracked.

## Behaviour notes

Tiles carry a subtle gradient whose hue derives from the tile number,
which gives a faint visual hint of where a tile belongs without
changing the rules.

## Flow

```mermaid
flowchart LR
  A[Choose size] --> B[Random legal moves from solved]
  B --> C[Click tile / arrow key]
  C --> D[Slide into blank, moves +1]
  D --> E{Solved?}
  E -- yes --> F[Win: moves + time, best saved]
  E -- no --> C
```
