# Camera Sharing (Time-limited) (camera.yunedia.com)

- Tool ID: `camera-share` / App: `apps/share` / Island: `CameraShare.tsx`
- Purpose: Share one camera with a few invited viewers over a
  time-limited room link. Free, no account. Design:
  docs/PHASE6_SAFETY.md.

## Processing

The host picks a length (15/30/60 minutes). Camera access is requested
only when the host presses "Start camera & create room"
(`getUserMedia({video: true})` — video only, the microphone is never
used); a denied permission creates no room. The room is then created
with `POST /api/rooms` and the host connects to the room WebSocket.
Each viewer's offer triggers a dedicated `RTCPeerConnection` on the
host (via `PeerManager` in `src/lib/live.ts`), to which the local
camera tracks are added. Viewers connect as guests with a recvonly
video transceiver and render the incoming track in a large `<video>`.
The host sees a muted local preview and a live count of viewers whose
connection state is `connected`. A single public STUN server is used;
there is no TURN relay.

"Stop sharing" (and page unmount) stops every media track, closes all
peer connections and closes the socket. The server ends the room after
a 60-second grace period once the host disconnects.

## Storage

Nothing is recorded or stored anywhere by the service. Video exists
only as live media streams between browsers.

## Privacy

Disclosed on the page before starting: the service never records the
video, but viewers could record on their own side, so share only with
people you trust; peers can see your IP address, as with any
peer-to-peer connection; anyone with the room code can watch while the
host is sharing.

## Behaviour notes

Server-enforced limits: 1 host + 4 viewers per room. Because the host
sends a separate stream per viewer, upload bandwidth scales with the
viewer count — stated in the page notes. Camera denial produces a
specific error message telling the user to check site permissions.

## Limitations

STUN only, no TURN: some NAT combinations (notably symmetric NATs and
strict corporate networks) cannot establish a direct connection, and
there is no relay fallback — by design (see docs/PHASE6_SAFETY.md,
"What was deliberately NOT built"). The camera is shared at whatever
resolution the browser negotiates; there is no quality selector.

## Flow

```mermaid
flowchart LR
  A[Host presses Start] --> B[getUserMedia - video only]
  B --> C[Create room + connect as host]
  C --> D[Viewer opens link, connects as guest]
  D --> E[Viewer offers, host adds camera tracks and answers]
  E --> F[Video flows peer-to-peer]
  F --> G[Stop / disconnect: tracks stopped, room ends]
```
