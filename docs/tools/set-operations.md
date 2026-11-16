# Set Operations (study.yunedia.com/sets)

- Tool ID: `set-operations` / App: `apps/study` / Island: `SetOperations.tsx`
- Purpose: Compute union, intersection, both differences and the
  symmetric difference of two sets, with cardinalities and subset
  checks. Free, no account.

## Processing

Both inputs are parsed with `parseSet` from `@yunedia/core-study`
(split on commas and whitespace, duplicates removed, string elements).
Results come from `setUnion`, `setIntersection`, `setDifference` (A−B
and B−A), `setSymmetricDifference` and `isSubset` (both directions), and
are rendered with `formatSet`, which sorts numerically when elements
parse as numbers and alphabetically otherwise. An empty result is shown
as ∅ (empty set).

## Storage

None.

## Privacy

All computation is local; nothing is transmitted.

## Behaviour notes

Results update live as either input changes. Because elements are
strings, "1" and "01" are different elements; the page notes explain
this.

## Limitations

Two sets only; no universal set or complement operation, no Venn
diagram, and elements containing spaces must be comma-separated (spaces
inside an element are not supported).

## Flow

```mermaid
flowchart LR
  A[Set A text] --> C[core-study parseSet]
  B[Set B text] --> C
  C --> D[Union / intersection / differences / symmetric difference]
  C --> E[Subset checks + cardinalities]
```
