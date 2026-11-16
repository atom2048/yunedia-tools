# Dice Roller (random.yunedia.com/dice)

- Tool ID: `dice` / App: `apps/fun` / Island: `DiceRoller.tsx`
- Purpose: Roll 1–10 dice with 4, 6, 8, 10, 12, 20 or 100 sides and see
  each die plus the total. Free, no account.

## Processing

Each face is `1 + randomInt(sides)` from the shared crypto-backed
`src/lib/random.ts`. Pressing Roll tumbles the displayed faces on a 90 ms
interval for about 620 ms — every tumbled face is a genuine draw — then a
final draw settles the roll and is recorded in the history.

For d6, faces render as standard pip layouts on a 3×3 grid. Other dice
render as number tiles, since non-standard pip layouts do not exist for
them.

## Storage

None. The history keeps the last 10 rolls in component state only.

## Privacy

Rolls are generated locally and never leave the browser.

## Behaviour notes

Changing the dice count or sides does not clear the previous roll; the
history entries record the configuration (e.g. `3d6: 4, 2, 6 = 12`) so
mixed configurations stay readable.

## Flow

```mermaid
flowchart LR
  A[Count + sides] --> B[Roll]
  B --> C[Tumble: crypto draws every 90ms]
  C --> D[Final draw settles]
  D --> E[Faces + total]
  E --> F[History, last 10]
```
