# Memo (memo.yunedia.com)

- Tool ID: `memo` / App: `apps/notes` / Island: `MemoApp.tsx`
- Purpose: A fast memo app with Markdown editing and preview, full-text
  search, automatic saving and JSON backup. Free, no account.

## Data model

`Note = { id, title, body, createdAt, updatedAt }`. Notes are listed by
`updatedAt` descending and filtered by a search query over title and body.

## Storage

IndexedDB database `yunedia-notes`, store `notes` (keyPath `id`), via the
app-local wrapper `src/lib/idb.ts`. Edits auto-save after a 500 ms debounce;
the saved time is shown under the editor. A pending save is flushed before
switching notes or deleting.

## Privacy

Notes never leave the device. There is no server component, no sync and no
analytics on note content. Markdown preview renders with marked and is
sanitized with DOMPurify before insertion, so embedded scripts cannot run.

## Export / import

Current note downloads as `.md` (title becomes an H1). All notes export as a
JSON backup; import validates each record's shape and merges by `id`.

## Flow

```mermaid
flowchart LR
  A[User edits title/body] --> B[Debounced 500 ms]
  B --> C[IndexedDB put]
  C --> D[Show Saved HH:MM:SS]
  A --> E[Preview toggle]
  E --> F[marked parse + DOMPurify sanitize]
  F --> G[Rendered HTML]
```
