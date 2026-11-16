# Team Splitter (random.yunedia.com/teams)

- Tool ID: `team-splitter` / App: `apps/fun` / Island: `TeamSplitter.tsx`
- Purpose: Split a list of names into balanced random teams. Free, no
  account.

## Processing

Names are the non-empty lines of the textarea. Two modes: a fixed number
of teams (2–8), or a target members-per-team from which the team count
is derived as ceil(names / size). Names are shuffled with the
Fisher-Yates shuffle from the shared crypto-backed `src/lib/random.ts`,
then dealt round-robin, so team sizes differ by at most one.

Validation: at least 2 names are required, and in team-count mode the
number of teams cannot exceed the number of names.

## Storage

None. Names and results live in component state.

## Privacy

Names never leave the browser and are not stored.

## Behaviour notes

The split balances headcount only; it does not consider skill or any
other attribute, and the page copy says so. "Copy all teams" formats the
result as headed bullet lists for pasting into chat or documents.

## Flow

```mermaid
flowchart LR
  A[Names textarea] --> B{Mode}
  B --> C[Team count]
  B --> D[ceil of names / size]
  C --> E[Shuffle]
  D --> E
  E --> F[Round-robin deal]
  F --> G[Team cards + copy]
```
