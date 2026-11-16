# Schedule Coordinator (schedule.yunedia.com)

- Tool ID: `schedule` / App: `apps/schedule` / Islands: `CreateEvent.tsx` (create page), `EventView.tsx` (event page)
- Purpose: Coordinate a meeting time without accounts: an organizer
  creates an event with candidate times, shares one link, and everyone
  marks yes / maybe / no per slot in a shared grid. Free, no account.
- Design authority: `docs/PHASE6_SAFETY.md` (reviewed 2026-11-16). This
  is one of the few Yunedia tools with server-side state, because the
  coordination itself is the feature.

## Processing

All event data flows through the `yunedia-tools-live` Worker
(`https://live.yunedia.com`; the staging Worker
`https://yunedia-tools-live.quest-live.workers.dev` is used automatically
when the app itself is served from a workers.dev host — see
`apps/schedule/src/lib/api.ts`, `apiBase()`). State lives in one
`ScheduleEvent` Durable Object per event (SQLite storage).

API used by the islands:

- `POST /api/schedule` `{title, slots: string[] (ISO 8601), organizerName?}`
  → `201 {id, expiresAt}`. Errors: `400` invalid input, `429` daily
  creation limit (Guard counter).
- `GET /api/schedule/:id` → `{title, organizerName, slots, responses:
  [{name, marks}], createdAt, expiresAt}`. `404` when the event does not
  exist or has expired.
- `POST /api/schedule/:id/respond` `{name, marks}` → `{ok: true}`.
  Upserts by name. Errors: `400` invalid, `404` gone, `429` response cap.

Marks are keyed by slot index as a string: `2` = yes, `1` = maybe,
`0` = no. A missing index means "no answer yet" and is rendered
distinctly from `0`.

Client behaviour:

- The create form collects candidate slots as `datetime-local` values
  (organizer's local time) and converts them with `toISOString()` before
  sending. The event page formats each slot with `Intl.DateTimeFormat`
  in the viewer's own time zone and prints that time zone once.
- The results grid has one row per slot and one column per respondent,
  plus a summary column per slot (yes count, maybe count in
  parentheses). Slot rows with the highest yes count (above zero) are
  highlighted.
- The response editor cycles each slot through unanswered → yes →
  maybe → no → unanswered. If the entered name matches an existing
  response, that response's marks are loaded into the editor (on page
  load via the stored name, and on name-field blur), so saving edits the
  existing response instead of duplicating it.

## Storage

- Server: the event (title, organizer name, slots) and all responses
  (names + marks) are stored in the event's Durable Object on
  Cloudflare. **Retention is 90 days from creation**: a Durable Object
  alarm deletes all event data at expiry, after which the link returns
  404. Nothing else is stored; the Worker does not log event contents.
- Browser: only the respondent's own name is kept, in localStorage key
  `yt-schedule-name`, to prefill the response form on later visits. No
  event data is cached client-side.

## Privacy

- **Link-as-capability model**: the event ID is a 128-bit random value
  in the share URL (`/view?id=…`). Anyone who has the link can view the
  event and respond; there is no login and no per-person permission.
  This is stated on both the create page and the event page.
- **Names are visible to every link holder**, together with their
  answers. Names are unverified display strings (≤30 chars); the pages
  suggest using a nickname if a real name is not desired.
- Events are never listed or linked publicly. The event page is
  excluded from the app sitemap (only the create page, the registry
  tool, is listed) and `robots.txt` disallows `/view` and `/ja/view`.
  A `<meta name="robots" content="noindex">` tag could not be added:
  the shared `BaseLayout` exposes no head slot or robots prop, and
  `packages/ui` is outside this app's edit scope (known gap, reported
  2026-11-16).

## Behaviour notes

- Server-enforced limits: title ≤100 chars, ≤50 slots, name ≤30 chars,
  ≤200 responses per event, plus a per-day cap on event creation.
  The create form mirrors the title/name/slot caps in the UI.
- There is no organizer delete or edit after creation; the FAQ on the
  create page says so, and notes that an unshared link is unreachable
  in practice.
- Saving a response re-fetches the event so the grid immediately shows
  the saved state; a failed save keeps the editor contents and shows a
  specific error for invalid input (400), a full event (429) or an
  expired event (404).

## Flow

```mermaid
flowchart LR
  A[Organizer fills title + slots] --> B[POST /api/schedule]
  B --> C[ScheduleEvent DO created, 90-day alarm set]
  C --> D[Share link /view?id=...]
  D --> E[Respondent opens event page]
  E --> F[GET /api/schedule/:id]
  F --> G[Grid + response editor]
  G --> H[POST /api/schedule/:id/respond - upsert by name]
  H --> F
  C -.-> I[Alarm at 90 days: all data deleted]
```
