# Checklist & ToDo (list.yunedia.com)

- Tool ID: `list` / App: `apps/notes` / Island: `ListApp.tsx`
- Purpose: Checklists, to-dos and shopping lists with progress tracking.
  Free, no account, multiple named lists per user.

## Data model

`List = { id, name, kind: "checklist" | "todo" | "shopping", items, createdAt }`
with `Item = { id, text, done }`. The kind is an organizational label; all
kinds behave the same.

## Storage

IndexedDB database `yunedia-notes`, store `lists` (keyPath `id`), via the
app-local wrapper `src/lib/idb.ts`. Every change (add, toggle, reorder,
rename, delete, clear completed) is persisted immediately — there is no
save button and no debounce.

## Privacy

Lists never leave the device. There is no server component, no sync and no
sharing feature in this version, so list contents are visible only in the
browser where they were created.

## Behaviour notes

Progress is `done / total` shown as text and a progress bar. Renaming uses
an inline input committed on blur or Enter (no prompts). Deleting a list
requires a confirmation dialog and also deletes its items.

## Flow

```mermaid
flowchart LR
  A[User change] --> B[Update React state]
  B --> C[IndexedDB put immediately]
  C --> D[Progress bar recomputed]
  A --> E{Delete list?}
  E -->|confirm| F[IndexedDB delete]
```
