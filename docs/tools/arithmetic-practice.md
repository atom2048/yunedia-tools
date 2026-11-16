# Arithmetic Practice (study.yunedia.com/arithmetic)

- Tool ID: `arithmetic-practice` / App: `apps/study` / Island: `ArithmeticPractice.tsx`
- Purpose: A 60-second timed drill for the four arithmetic operations,
  with score, streak and best-streak tracking for the session. Free, no
  account.

## Processing

Problems are generated with the crypto-backed helpers in
`apps/study/src/lib/random.ts`. Addition uses two 2-digit numbers,
subtraction keeps the result non-negative, multiplication uses factors
2–12, and division is constructed from a divisor and quotient so it
always divides exactly. A 1-second interval drives the countdown; at 0
the phase switches to a summary (score, answers given, correct count,
best streak). Answers are submitted with Enter (form submit) and judged
immediately; a correct answer increments score and streak, a wrong one
resets the streak and reveals the correct answer.

## Storage

None. All state (including best streak) is in memory for the current
page view only.

## Privacy

Nothing is stored or transmitted.

## Behaviour notes

Operation checkboxes are locked while a session runs. At least one
operation must be selected to start. The timer is cleaned up on unmount.

## Limitations

The 60-second limit is fixed. Difficulty does not adapt, negative answers
never occur, and results are not saved between visits.

## Flow

```mermaid
flowchart LR
  A[Select operations] --> B[Start: 60s timer]
  B --> C[Problem shown]
  C --> D[Enter answer]
  D -->|correct| E[Score + streak up]
  D -->|wrong| F[Streak reset, answer shown]
  E --> C
  F --> C
  B --> G[Time up: session summary]
```
