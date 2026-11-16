# File Transfer (WebRTC) (file.yunedia.com)

- Tool ID: `file-share` / App: `apps/share` / Island: `FileShare.tsx`
- Purpose: Send one file directly between two browsers with a one-time
  room code. Free, no account. Design: docs/PHASE6_SAFETY.md.

## Processing

The host creates a room with `POST /api/rooms` on the live server
(`live.yunedia.com`; TTL fixed at 30 minutes) and connects to the room
WebSocket as host. A guest who opens the share link (`?code=`) or types
the code connects as guest; the server rejects a guest while no host is
connected, which the UI reports as "the host is not connected yet" with a
retry path. WebRTC negotiation follows the guest-offers / host-answers
pattern in `src/lib/live.ts` (`PeerManager`), with a single public STUN
server and no TURN relay.

Transfer protocol over the `file` data channel (either side may send):
a JSON text frame `{kind:"meta", name, size, mime}`, then the file as
binary chunks of 65,536 bytes, then a JSON text frame `{kind:"done"}`.
The sender polls `bufferedAmount` and pauses above 1 MB until it drains.
The receiver assembles the chunks into a `Blob` and offers it as a
download once `done` arrives. Progress on both sides is counted in bytes
actually handed to / received from the channel.

## Storage

Nothing is stored anywhere: not on the server (it never sees file bytes
or names, only SDP/ICE signaling), not on disk. The received file exists
only as an in-memory `Blob` and an object URL, revoked when replaced or
when the page unloads.

## Privacy

Disclosed on the page before starting: the file travels directly
between the two browsers over a DTLS-encrypted WebRTC connection; the
other party can see your IP address, as with any peer-to-peer
connection; anyone with the room code can join while the host is
connected.

## Behaviour notes

Rooms hold at most 2 peers (enforced server-side) and die with the
host. There is no resume: closing a tab mid-transfer discards the
partial file. The receiver assembles the file in memory, so roughly
1 GB is a practical size guide, stated on the page.

## Limitations

STUN only, no TURN: some NAT combinations (notably symmetric NATs and
strict corporate networks) cannot establish a direct connection, and
there is no relay fallback — by design (see docs/PHASE6_SAFETY.md,
"What was deliberately NOT built").

## Flow

```mermaid
flowchart LR
  A[Host: create room] --> B[Code / share link]
  B --> C[Guest opens link, connects as guest]
  C --> D[WebRTC data channel open]
  D --> E[meta frame]
  E --> F[64 KB binary chunks with backpressure]
  F --> G[done frame]
  G --> H[Receiver assembles Blob and downloads]
```
