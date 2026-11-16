# Matrix Calculator (study.yunedia.com/matrix)

- Tool ID: `matrix` / App: `apps/study` / Island: `MatrixCalculator.tsx`
- Purpose: Matrix operations for matrices up to 5×5: addition,
  subtraction, multiplication, scalar multiplication, transpose,
  determinant and inverse. Free, no account.

## Processing

Two editable grids (A and B) are resized between 2 and 5 rows/columns,
preserving existing cell values. Operations delegate to
`@yunedia/core-study` (`matrixAdd` with an optional subtract flag,
`matrixMultiply`, `matrixScalar`, `matrixTranspose`, `determinant`,
`matrixInverse`); shape and singularity errors thrown by the library are
shown in the result card. B's size controls only appear for operations
that need B. Cells that are empty or non-numeric are converted to 0 and
flagged with a notice. Results are displayed rounded to 6 decimal places.

## Storage

None.

## Privacy

All computation is local; nothing is transmitted.

## Behaviour notes

The determinant operation returns a scalar, shown as a large display
value; all other operations return a grid. Operation buttons act as a
mode selector — the result recomputes immediately when inputs change.

## Limitations

Floating-point arithmetic (no exact fractions or symbolic entries), no
eigenvalues, rank, LU decomposition or linear-system solver, and sizes
are capped at 5×5.

## Flow

```mermaid
flowchart LR
  A[Grid A] --> C[core-study matrix functions]
  B[Grid B] --> C
  D[Operation selector] --> C
  C --> E[Result grid or determinant]
  C -->|shape / singular| F[Error message]
```
