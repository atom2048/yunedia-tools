# Math Game (games.yunedia.com)

- Tool ID: `math-game` / App: `apps/fun` / Island: `MathGame.tsx`
- Purpose: A 60-second arithmetic challenge across three difficulties,
  with score, streak and a per-difficulty best score. Free, no account,
  no ads.

## Processing

Problems are generated with `randomIntBetween` / `pick` from the shared
crypto-backed `src/lib/random.ts`:

- Easy: addition and subtraction within 20 (never negative results).
- Normal: all four operations within 100; multiplication up to 9×9.
- Hard: addition/subtraction up to 1000, multiplication of a two-digit
  number by a single digit, and larger exact divisions.

Division problems are constructed from divisor × quotient, so they
always divide exactly. The countdown is driven by an end timestamp
checked on a 200 ms interval, so timer drift in the interval does not
extend the game. Each correct answer scores 1 point; a wrong answer
shows the correct one and resets the streak.

## Storage

Best scores per difficulty are kept in localStorage key
`yt-mathgame-best` as a JSON object (`{ "easy": n, ... }`), written when
a game ends with a higher score.

## Privacy

Everything runs locally; no scores leave the device and there is no
leaderboard.

## Behaviour notes

Difficulty cannot be changed mid-game (the select is disabled while
playing). Answers are parsed as integers; empty or non-numeric input is
ignored rather than counted as a wrong answer.

## Flow

```mermaid
flowchart LR
  A[Pick difficulty] --> B[Start: end time set]
  B --> C[Generate problem]
  C --> D{Answer}
  D -- correct --> E[Score +1, streak +1]
  D -- wrong --> F[Show answer, streak reset]
  E --> C
  F --> C
  C --> G[Time up: summary + best saved]
```
