# Location Sharing (Time-limited) (location.yunedia.com)

- Tool ID: `location-share` / App: `apps/share` / Island:
  `LocationShare.tsx`
- Purpose: Share a live location with invited viewers over a
  time-limited room link. Free, no account. Design:
  docs/PHASE6_SAFETY.md.

## Processing

The host picks a length (15/30/60 minutes). A one-shot
`getCurrentPosition` runs first, so a denied permission never creates a
room; then the room is created with `POST /api/rooms`, the host
connects to the room WebSocket, and `watchPosition` (high accuracy)
streams fixes. Each fix is sent as JSON `{lat, lng, accuracy, ts}` —
with the fix's own timestamp — over the `loc` data channel to every
connected viewer (`PeerManager` in `src/lib/live.ts`; guests create the
channel, the host receives it). A viewer who connects later receives
the host's most recent position as soon as their channel opens. Viewers
show the coordinates, the ± accuracy in meters, how many seconds ago
the position was measured, and an OpenStreetMap embed
(`openstreetmap.org/export/embed.html` with a ±0.01° bounding box and a
marker) that only reloads when the marker moved by more than ~0.0005°,
plus links to the Yunedia map tool and to OpenStreetMap. A single
public STUN server is used; there is no TURN relay.

"Stop sharing" (and page unmount) clears the geolocation watch, closes
all peer connections and closes the socket.

## Storage

The server never receives or stores coordinates — it only relays
WebRTC signaling. Positions exist only in the host's and viewers'
in-memory page state and vanish when the pages close.

## Privacy

Disclosed on the page before starting: the host shares their precise
location with everyone who has the room code, so share only with
people you trust; sharing stops on Stop, page close, or room expiry;
peers can see your IP address, as with any peer-to-peer connection.
The OpenStreetMap embed's tile server can see the viewer's IP address
and the visible map area, as with any web map — stated in the page
notes.

## Behaviour notes

Server-enforced limits: 1 host + 9 viewers per room. Accuracy is
whatever the host's device reports and is displayed as ± meters;
indoor or Wi-Fi positioning can be off by tens to hundreds of meters,
which the FAQ states openly. A stationary host produces few updates,
so a viewer's "updated Xs ago" can legitimately grow — the timestamp
is the fix time, never faked forward.

## Limitations

STUN only, no TURN: some NAT combinations (notably symmetric NATs and
strict corporate networks) cannot establish a direct connection, and
there is no relay fallback — by design (see docs/PHASE6_SAFETY.md,
"What was deliberately NOT built").

## Flow

```mermaid
flowchart LR
  A[Host presses Start] --> B[getCurrentPosition - permission + first fix]
  B --> C[Create room + connect as host]
  C --> D[watchPosition streams fixes]
  D --> E[JSON fixes over loc data channel to each viewer]
  E --> F[Viewer: coordinates + OSM embed update]
  F --> G[Stop / close / expiry: watch cleared, sharing ends]
```
