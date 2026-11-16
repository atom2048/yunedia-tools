# Invite Chat (chat.yunedia.com)

- Tool ID: `chat` / App: `apps/share` / Island: `ChatRoom.tsx`
- Purpose: A temporary, invite-only chat room with no accounts. Free.
  Design: docs/PHASE6_SAFETY.md.

## Processing

The creator picks a display name and a lifetime (30 minutes, 2 hours,
or 24 hours), creates a room with `POST /api/rooms` on the live server,
and connects to the room WebSocket. Guests join with a display name and
the room code (or the invite link, which prefills the code). Messages
are sent as `{type:"chat", text}` and relayed by the server's Room
Durable Object to everyone in the room. On join, the server sends the
last 100 messages as `history`; the UI renders them muted, separated
from live messages by a divider. The participant count is tracked from
the `joined` peer list plus `peer-joined` / `peer-left` events.

The client renders its own message immediately when sending. If the
server also echoes it back, the echo is recognised (same sender name
and text within 10 seconds) and dropped, so the message appears once
either way.

## Storage

Messages live only in the room's Durable Object memory/storage for the
room's lifetime and are deleted when the room expires. Nothing is kept
after expiry, and the client stores nothing locally.

## Privacy

Stated on the page before joining, next to the entry form: messages are
relayed through the server and are **not end-to-end encrypted** — the
server can read them, so users must not share sensitive information.
Display names are per-room labels, not identities. Anyone with the room
code can join and read the conversation. There is no public room
directory, and room state is never in the page HTML.

## Behaviour notes

Server-enforced limits: 20 peers per room, 30-character display names,
2,000-character messages, 30 messages per minute per connection
(abusive connections are closed with code 4408). The client mirrors the
name and message length caps in its inputs. There is no early-close
button: a room and its history persist until expiry even if everyone
leaves, which the FAQ states openly.

## Flow

```mermaid
flowchart LR
  A[Create room with name + lifetime] --> B[Invite link / code]
  B --> C[Guest joins with name + code]
  C --> D[Server sends history - last 100]
  D --> E[Messages relayed via Room DO]
  E --> F[Room expires: messages deleted]
```
