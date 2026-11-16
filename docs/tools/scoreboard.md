# Scoreboard (score.yunedia.com)

- Tool ID: `scoreboard` / App: `apps/sensors` / Island: `Scoreboard.tsx`
- Purpose: A large-print scoreboard for up to 8 players, designed to be
  read at a distance during games and matches. Free, no account.

## Processing

Pure client-side state. Players have a name, an auto-assigned color from
an 8-color palette and a score. Buttons add +1/+5/+10 times a configurable
step value, or subtract one step; scores may go negative. When more than
one player exists, the player(s) with the highest score get a crown and
an outline highlight. Players can be removed individually and all scores
reset at once.

## Storage

The player list (names, colors, scores) persists in localStorage key
`yt-scoreboard` on every change and is restored on reload.

## Privacy

Data stays in the browser; nothing is sent to a server and nothing syncs
between devices. Clearing site data removes the board.

## Behaviour notes

A single board only — there is no multi-match management. Names are
limited to 24 characters; the step value is clamped to 1–1000.

## Flow

```mermaid
flowchart LR
  A[Add players] --> B[Score cards]
  B --> C[+1/+5/+10 x step, -step]
  C --> D[Leader highlight]
  B --> E[Persist to yt-scoreboard]
```
