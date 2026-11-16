# Prompt Diff (ai.yunedia.com)

- Tool ID: `prompt-diff` / App: `apps/ai` / Island: `PromptDiff.tsx`
- Purpose: Show what changed between two versions of a prompt (or any
  text), by words, characters or lines. Free, no account.

## Processing

Uses the `diff` package: `diffWordsWithSpace`, `diffChars` or
`diffLines` depending on the selected unit. Changes are rendered
inline, additions highlighted green and removals red with a
strikethrough. Counts of added/removed units are computed by counting
units inside each change part (characters = code points, words =
whitespace-separated, lines = newline-separated). Similarity =
unchanged units ÷ max(units in A, units in B), shown as a percentage;
the page defines it as a surface-level change measure, not a semantic
one.

## Storage

None.

## Privacy

Both texts stay in the browser; nothing is uploaded.

## Behaviour notes

There is deliberately no merge/copy-merged output: the tool is for
reviewing prompt edits, and silently merging prompt versions would
hide exactly the changes the user is checking.

## Flow

```mermaid
flowchart LR
  A[Original] --> D[diff by selected unit]
  B[Revised] --> D
  D --> R[Highlighted diff + counts + similarity]
```
