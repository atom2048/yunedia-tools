# Map & Saved Places (map.yunedia.com)

- Tool ID: `map` / App: `apps/map` / Island: `MapApp.tsx`
- Purpose: A simple web map with place search and a personal list of
  saved places. Free, no account. Client-only tool (see
  `docs/PHASE6_SAFETY.md`, map section).

## Data flows

The page itself is static. Three external flows exist, all initiated by
the user, and all disclosed on the page:

1. **Map tiles** — Leaflet renders tiles from
   `https://tile.openstreetmap.org/{z}/{x}/{y}.png` with the required
   attribution "© OpenStreetMap contributors". As with any web map, the
   tile server sees the viewer's IP address and which tile coordinates
   (i.e. roughly which area and zoom) are requested.
2. **Place search** — only when the user presses Search, the query is
   sent to the OpenStreetMap Foundation's Nominatim service:
   `GET https://nominatim.openstreetmap.org/search?format=json&limit=5&accept-language=<locale>&q=<query>`.
   Up to 5 results (display name, latitude, longitude) are shown in the
   side panel. Search is never fired on keystrokes, both for privacy and
   to respect the Nominatim usage policy. Yunedia Tools' own servers
   never see the query.
3. **Current location** — only when the user presses "My location",
   `navigator.geolocation.getCurrentPosition` reads the position once
   (no `watchPosition`, no tracking). The coordinates stay in the page
   unless the user explicitly saves that point as a place.

Clicking a search result or a saved place flies the map to it at zoom
15 and drops a marker. Clicking the map drops the marker on that exact
point and offers to save it, with the coordinates prefilled as the name.

## Implementation notes

Leaflet is loaded only in the browser: the island dynamic-imports
`leaflet` and `leaflet/dist/leaflet.css` inside its mount effect, so the
library is not part of the server-rendered page. Markers are
`L.divIcon`s styled by the app's CSS classes (`yt-map-pin`, with
`-saved` amber and `-you` green variants), which sidesteps Leaflet's
default marker-image URL problem entirely. The initial view is Tokyo
(35.6762, 139.6503) at zoom 11 for the Japanese locale, and a world
view centred on (30, 10) at zoom 2 for English.

## Storage

Saved places live in IndexedDB database `yunedia-map`, object store
`places` (keyPath `id`), on the map.yunedia.com origin only. A record is
`{ id, name, lat, lng, note, createdAt }`. Nothing is synced, exported,
or sent anywhere; clearing the browser's site data deletes the list.
Deletion from the panel is a two-step in-UI confirm.

## Privacy

Saved places and the map's state never leave the device. The only
parties that learn anything are OpenStreetMap's tile servers (IP +
viewed area, inherent to web maps) and Nominatim (the search query,
only on explicit submit). Both are stated in the page's notes section,
as required by the Phase 6 safety review.

## Behaviour notes

Zero-result searches and fetch failures are reported plainly in the
panel; a denied or unavailable geolocation shows a message and leaves
search and map clicking fully usable. If IndexedDB is unavailable the
map still works and the saved list stays empty. Saved-place markers are
amber; clicking one (on the map or in the list) flies to it.

## Limitations

- Search quality and coverage depend entirely on OpenStreetMap data;
  unregistered or very new places may not be found, and result ranking
  is Nominatim's.
- No routing or directions in this version, and no offline maps: tiles
  and search both need a network connection.
- Saved places are per-browser and per-device, with no backup or sync.

## Flow

```mermaid
flowchart LR
  A[Type query, press Search] --> B[Nominatim search API]
  B --> C[Result list in panel]
  C --> D[Click result: fly + marker]
  E[My location button] --> F[getCurrentPosition once]
  F --> D
  G[Click map] --> D
  D --> H[Save with name + note]
  H --> I[(IndexedDB yunedia-map / places)]
  I --> J[Saved list + amber markers]
  J --> K[Click: fly to place / Delete with confirm]
  L[Pan / zoom] --> M[OpenStreetMap tile server]
```
