# Credit Manager (study.yunedia.com/credits)

- Tool ID: `credit-manager` / App: `apps/study` / Island: `CreditManager.tsx`
- Purpose: Track earned and planned credits against self-defined
  graduation requirement categories. Free, no account.

## Processing

Two record types are managed: categories (name, required credits) and
courses (name, credits, category, status earned/planned). Progress is
computed in memory from the full record lists: per category and overall,
earned credits are summed against the requirement, and planned credits
are shown separately (progress bar segments: green = earned, translucent
blue = planned). Clicking a course's status button toggles
earned/planned. Deleting a category reassigns its courses to
"uncategorized" instead of deleting them.

## Storage

IndexedDB database `yunedia-study`, object stores `creditCategories` and
`creditCourses`, via the shared wrapper in `apps/study/src/lib/idb.ts`.
Records are keyed by a UUID `id`. No server storage, no sync.

## Privacy

All data stays in the browser's IndexedDB on this device. Nothing is
transmitted.

## Behaviour notes

Names are required for both categories and courses; the UI shows an error
instead of saving an unnamed record. Deletes ask for confirmation.
Progress denominators use max(required, earned + planned) so bars remain
sane when a category is over-fulfilled.

## Limitations

Requirements are entered manually — no university catalog is built in.
There is no export/import, so clearing browser data loses the records.

## Flow

```mermaid
flowchart LR
  A[Categories CRUD] --> C[IndexedDB yunedia-study]
  B[Courses CRUD] --> C
  C --> D[Per-category + overall progress]
  B --> E[Toggle earned / planned]
  E --> C
```
