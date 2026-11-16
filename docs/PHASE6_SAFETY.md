# Phase 6 — Safety Review and Design (sharing tools)

Status: reviewed and decided 2026-11-16, before implementation (per the project
rule that sharing tools ship only after a safety review).

Tools: schedule, file-share, chat, camera-share, location-share, map.

## Infrastructure

One hand-written Worker, `yunedia-tools-live`, on **live.yunedia.com**
(infrastructure host, not a tool page). It holds all server-side state for
Phase 6 in Durable Objects. The static apps (schedule / share / map) call it
cross-origin; CORS and WebSocket origin checks allow only
`https://*.yunedia.com` origins and the project's workers.dev staging origins.

Durable Objects:

- `ScheduleEvent` (SQLite storage), one per event.
- `Room` (SQLite storage), one per realtime room: WebRTC signaling relay and
  chat relay.
- `Guard` (singleton): per-UTC-day creation counters as a storage-abuse
  bound. Two counters per kind: a global outer bound (rooms 5,000/day,
  schedules 2,000/day) and a per-IP cap (50/day each), keyed by a
  truncated salted SHA-256 of the client IP — raw IPs are never stored
  or logged. The per-IP cap exists because the Origin check means
  nothing to a scripted client: without it, one actor could burn the
  whole global quota and deny creation to everyone (red-team H1,
  fixed 2026-11-16).

Nothing else is stored anywhere. The worker never logs message contents, file
data, SDP/ICE payloads, or location data.

## Per-tool design and threat model

### schedule (schedule.yunedia.com → ScheduleEvent DO)

- Create: title (≤100 chars), candidate slots (≤50 ISO datetimes), optional
  organizer name. Event id = 128-bit random, base32 (unguessable capability
  URL, `/view?id=…`).
- Respond: name (≤30 chars) + per-slot mark yes/maybe/no; upsert by name;
  ≤200 responses per event.
- Anyone with the link can view and respond — stated on the page. Names are
  visible to all link holders — stated on the page.
- Expiry: 90 days, enforced by a DO alarm that deletes all event data.
- Abuse bound: Guard caps on creations per day (per-IP 50, global
  2,000); payload caps everywhere.

### file-share (file.yunedia.com → Room DO, WebRTC data channel)

- Room code from POST /api/rooms: 10 chars from a 32-symbol alphabet
  (~50 bits), TTL 30 min. Max 2 peers. The host must be connected for a guest
  to join; the room dies with the host.
- File bytes flow peer-to-peer only. The server relays SDP/ICE signaling and
  never sees, stores, or logs file content or names.
- Disclosed on the page: as with any peer-to-peer connection, the other party
  can see your IP address.
- Client: 64 KB chunks with bufferedAmount backpressure; practical size
  guidance ~1 GB (browser memory); no server-side file size to enforce.

### chat (chat.yunedia.com → Room DO relay)

- Room code as above; TTL chosen by the creator: 30 min / 2 h / 24 h max.
  Max 20 peers; display name ≤30 chars; message ≤2,000 chars; ≤30 messages
  per minute per connection (the DO closes abusive connections).
- **Not end-to-end encrypted.** The relay server can read messages. This is
  stated on the page before joining, with "do not share sensitive
  information". History (last 100 messages) lives only in the room's DO and
  is deleted at expiry. No accounts, no public room directory, no indexing
  (room pages are noindex and require the code).

### camera-share (camera.yunedia.com → Room DO, WebRTC media)

- Host creates a room (TTL 15/30/60 min). Max 1 host + 4 viewers. Video flows
  peer-to-peer; the server only relays signaling. Host can stop at any time;
  host disconnect ends the room after a 60-second grace period.
- Disclosed on the page: the service never records, but viewers could record
  on their own side; peers can see your IP address; share only with people
  you trust. Camera access starts only from an explicit button and tracks
  stop on end/unmount.

### location-share (location.yunedia.com → Room DO, WebRTC data channel)

- Host creates a room (TTL 15/30/60 min). Max 1 host + 9 viewers. Location
  updates (every ~5 s) flow over peer-to-peer data channels; the server only
  relays signaling and never receives or stores coordinates.
- Disclosed on the page: you are sharing your precise location with everyone
  in the room; stop any time; sharing expires automatically; share only with
  people you trust. Location access starts only from an explicit button.

### map (map.yunedia.com, client-only)

- Leaflet + OpenStreetMap tiles (attribution shown; tile server sees the
  viewer's IP and visible tile coordinates, as with any web map — noted in
  the spec doc). Place search is user-initiated against Nominatim
  (OpenStreetMap Foundation) — the query goes to that service; stated on the
  page. Saved places live in IndexedDB on this origin only. Current location
  is fetched once per explicit button press; no tracking.

## Cross-cutting rules

- Share URLs and room codes are capabilities: high entropy, expiry,
  revocation by closing the room, no public listings. The schedule event
  view page is `noindex`. The share tools' pages are ordinary indexable
  tool pages: they contain no room data in their HTML (all room state is
  fetched client-side with the code), and room codes are never linked or
  listed anywhere.
- WebSocket messages are capped at 64 KB measured in UTF-8 bytes
  (red-team M3, fixed 2026-11-16); malformed messages are dropped;
  signaling is relayed only between peers of the same room.
- Signaling is rate-limited per connection (120/min, rolling window):
  excess messages are dropped with an error frame, and a third trip
  inside a minute closes the connection with 4408 — the same policy
  shape as the chat relay's 30/min limit (red-team M1, fixed
  2026-11-16).
- Room creation never overwrites a live room: if a generated code
  collides with an unexpired room, the Room DO answers 409 and the
  worker retries with a fresh code (up to 3 attempts) (red-team M2,
  fixed 2026-11-16).
- All limits above are enforced server-side in the DOs, not only in the UI.
- Kill switches: room TTLs, host-presence rules, schedule expiry alarms, and
  the Guard creation caps. Deleting the `yunedia-tools-live` Worker removes
  all Phase 6 server state capability immediately.

## What was deliberately NOT built

- No E2EE claim for chat (it is a plaintext relay; an E2EE design would be a
  separate project).
- No file storage or relay fallback for file-share (P2P or nothing).
- No public live directory (the registry's `live-directory` tool stays
  BLOCKED).
- No accounts or identity: names are per-room display strings only.
