# Workspace (tools.yunedia.com/workspace)

- Tool ID: `workspace` / App: `apps/portal` / Island: `Workspace.tsx`
- Purpose: A personal dashboard on the portal: favorite tools, recently
  used tools, a quick memo and a to-do list. Free, no account. Unlike the
  other tools it lives on the portal itself (tools.yunedia.com/workspace,
  Japanese at /ja/workspace) instead of its own subdomain app.

## Processing

The page is a static Astro page (`WorkspacePage.astro`) in the portal's
usual composition: a server-rendered intro, one React island
(`Workspace.tsx`, `client:load`) and a server-rendered "How it works"
section. The island receives the full tool and category lists as props,
serialized from `@yunedia/tool-registry` exactly like the portal home
page builds its search data, and renders four personal sections plus the
all-tools index grouped by category.

Availability mirrors the portal home page: tools with status IMPLEMENTED,
VERIFIED or DEPLOYED render as link cards (URL from `toolUrl`); all other
tools render as disabled cards with their status label. Every card, in
every section, carries a star toggle button.

Interactions:

- Star toggle: adds/removes the tool id in the favorites list. The
  Favorites section re-renders from the same state, so toggling anywhere
  updates everywhere.
- Tool link click: the click is recorded (tool id + timestamp) before
  navigation; the browser still follows the link normally.
- Memo: saved to storage on every keystroke; the "Saved" indicator shows
  after a successful write. Clearing uses a two-step confirm button (the
  first click arms it for 3 seconds, the second click clears).
- To-dos: add (button or Enter), toggle done, delete; the remaining
  (not-done) count is always shown.

## Storage

All data is localStorage on the **tools.yunedia.com origin only**:

| Key | Content |
|---|---|
| `yt-workspace-favorites` | JSON array of tool ids, in the order they were starred |
| `yt-workspace-recent` | JSON array of `{ id, at }` (epoch ms), newest first, max 8 |
| `yt-workspace-memo` | Plain string (not JSON) |
| `yt-workspace-todos` | JSON array of `{ id, text, done }` |

Stored values are parsed defensively on load: anything that is not the
expected shape is ignored, and ids that no longer exist in the registry
are dropped at render time. Writes are wrapped in try/catch; if storage
is full or blocked, the page keeps working with in-memory state for the
session.

Note: the registry row for `workspace` declares `storage: indexedDB`,
but this implementation deliberately uses localStorage — the data is a
few small JSON values, and localStorage keeps it synchronous and simple.
The registry is the record that would need correcting.

## Privacy

Nothing is sent to a server. Browser storage is scoped per origin, so
this data is **not** shared with the tools on other subdomains: the memo
written here is a different memo from memo.yunedia.com, and favorites do
not follow the user to other devices or browsers. The page states this
in its intro. Clearing the browser's site data for tools.yunedia.com
deletes everything stored by this page.

## Behaviour notes

- Without JavaScript, the page still works as a tools index: the intro,
  the "How it works" section and the all-tools grid (rendered into the
  static HTML by the island's server render) are fully usable, and the
  personal sections show a note that they need JavaScript and browser
  storage. That note is also what every visitor sees for the first paint,
  until the island mounts and loads storage.
- "Recently used" only records clicks made on this page. Opening a tool
  from the portal home page, a bookmark or another site does not add it
  here — there is no cross-page tracking.
- Favorites keep the order in which tools were starred; there is no
  manual reordering.
- The memo has no size cap beyond the browser's localStorage quota
  (typically ~5 MB per origin, shared with the rest of the portal).

## Flow

```mermaid
flowchart LR
  A[Star toggle on any card] --> B[yt-workspace-favorites]
  C[Tool link click] --> D[yt-workspace-recent, max 8]
  E[Memo textarea] --> F[yt-workspace-memo]
  G[To-do add / toggle / delete] --> H[yt-workspace-todos]
  B --> I[Favorites section]
  D --> J[Recently used section]
  F --> K[Memo section]
  H --> L[To-do section]
  M[Registry props] --> N[All tools by category]
```
