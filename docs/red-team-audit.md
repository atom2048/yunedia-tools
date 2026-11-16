# Red-Team Audit — Yunedia Tools (Phase L3)

Date: 2026-11-16. Scope: production code and live configuration as of
commit `29a6089` plus the Phase K deployments. Method: source review of
the live worker, deploy tooling, shared packages and sampled app
components; a full census of network calls and HTML-injection sinks;
live response-header checks against `tools.yunedia.com` and
`clock.yunedia.com`. Nothing was fixed; this file only reports.

Severity scale: Critical = exploitable or a platform-wide guarantee is
absent today. High = cheap, anonymous abuse of a production feature.
Medium = real defect with bounded blast radius. Low = wording,
robustness or rule-tension items worth correcting.

---

## Critical

### C1. No security headers are served in production

The original platform specification required CSP, HSTS and
Permissions-Policy. None exist. Live `HEAD` responses from
`https://tools.yunedia.com/` and `https://clock.yunedia.com/` contain
only Cloudflare defaults (`Nel`, `Report-To`, `alt-svc`,
`Speculation-Rules`) — no `Content-Security-Policy`, no
`X-Frame-Options` / `frame-ancestors`, no
`Strict-Transport-Security`, no `X-Content-Type-Options`, no
`Referrer-Policy`, no `Permissions-Policy`.

Evidence:

- No `_headers` file exists in any app's `public/` directory
  (`find apps -name _headers` returns nothing), and Workers Static
  Assets only emits custom headers from `_headers`.
- The generated host-routing module in `infra/deploy.py`
  (`worker_module()`) returns `env.ASSETS.fetch(...)` responses
  untouched and sets no headers; for apps without prefixes
  `run_worker_first` is `false`, so the worker does not even run.
- `packages/ui/src/BaseLayout.astro` sets no `<meta http-equiv>` CSP.

Impact: every tool page can be framed by any site (clickjacking —
relevant for the share/schedule tools where a framed page could trick
a user into creating or joining rooms), there is no defense-in-depth
if any future XSS slips in, and browsers get no HSTS protection on
first visits to the ~40 subdomains.

Fix: add a `_headers` file per app (the reliable route under Static
Assets) with `Strict-Transport-Security`, `X-Content-Type-Options:
nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`,
`Permissions-Policy` denying unused sensors by default, and a CSP
whose `frame-ancestors` is `'none'` (or `'self'` where embedding is
intended) and whose `connect-src` / `img-src` allowlist names the
origins the code actually uses: `live.yunedia.com`,
`huggingface.co` and its CDN, `tile.openstreetmap.org`,
`nominatim.openstreetmap.org`, `api.crossref.org`, and — only on
ad-enabled builds — the AdSense origins. Verify with the production
audit script after deploy, and add a header assertion to
`scripts/audit-production.py` so this cannot silently regress again.

---

## High

### H1. Live-worker creation caps are global and the gate is forgeable

Room and schedule creation are gated by (a) an `Origin` header check
and (b) a single global daily counter in the `Guard` Durable Object
(rooms 5,000/day, schedules 2,000/day) — see `infra/live-worker.js`
`originAllowed()`, `GUARD_CAPS`, `guardAllow()`.

`Origin` is only meaningful for browsers. Any scripted client can send
`Origin: https://tools.yunedia.com` and pass. One anonymous actor can
therefore burn the entire day's global quota in minutes, after which
**every** legitimate user gets `429 daily creation limit` for rooms
and schedules until the UTC day rolls over. The only server-backed
features of the platform can be switched off by a curl loop.

Fix: key the Guard by a hash of the client IP (`CF-Connecting-IP`)
with per-IP daily caps (e.g. 50 rooms / 20 schedules) in addition to a
higher global ceiling, and consider a proof-of-work or Turnstile
token on creation if abuse appears. Do not log raw IPs; store only a
salted hash in the Guard object, consistent with the worker's
no-logging design.

---

## Medium

### M1. WebSocket signaling relay has no rate limit

In `Room.webSocketMessage` (`infra/live-worker.js`), chat messages
are rate-limited (30/min, close 4408) but `signal` messages — the
WebRTC path used by file, camera and location rooms — are relayed
with no rate limit and no cost accounting, up to the per-message size
cap, to every other peer in the room. A malicious room member can
flood the host and all guests with maximum-size signaling payloads
for the room's whole TTL, consuming their bandwidth and CPU
(`PeerManager.handleSignal` parses and acts on each one).

Fix: apply a token bucket to `signal` per connection (sustained
~120/min with a burst allowance is far above legitimate ICE/SDP
traffic), closing with 4408 on violation, mirroring the chat path.

### M2. Room creation silently overwrites a live room on code collision

`POST /api/rooms` generates a 10-character code and calls
`Room /init`, which unconditionally `put("meta", ...)` and resets the
alarm. If the code collides with an existing room (same
`idFromName`), the existing room's app type, TTL and host state are
silently replaced mid-session; its connected peers are then subject
to the new room's rules. The space is ~49 bits so accidental
collision is unlikely, but the failure mode is hostile and the check
is cheap.

Fix: `/init` returns 409 when a non-expired `meta` already exists;
the worker retries with a fresh code (bounded attempts).

### M3. WS size cap counts characters, not bytes

`MAX_WS_MESSAGE = 65536` is enforced as `message.length > 65536` on
the decoded string, i.e. UTF-16 code units. A 65,536-unit message of
3-byte BMP characters is ~196 KB on the wire; the documented 64 KB
limit (`docs/PHASE6_SAFETY.md`) is therefore not the real bound, and
the relay amplifies it to all peers (compounds M1).

Fix: measure with `new TextEncoder().encode(message).length` (or
track byte length incrementally) and enforce 65,536 bytes.

### M4. Image OCR page claims offline use the app cannot deliver

`apps/media/src/components/pages/ImageOcrPage.astro` FAQ (all
locales) says, in English: "Once the engine and language data are
cached by your browser it usually works offline." The tesseract
assets do get cached, but the media app has **no service worker**
(Phase J3 added SWs to study and visual only), so the page itself is
not reliably loadable offline; a user who bookmarks the tool and
loses connectivity gets a browser error page, not the tool. The
hedge "usually" does not fix the mechanism gap.

Fix: either add the media app to the service-worker set, or reword
the FAQ to state that the recognition engine is cached but the page
still needs a connection to load.

### M5. Workflow engine result cache is unbounded

`WorkflowRunner` (`packages/engine/src/runner.ts`) keeps a `Map`
cache of step outputs keyed by step/input/config with **no entry
count, byte budget or eviction**. Outputs are full artifacts —
images, PDFs and audio up to the 50 MiB step limit. The Workflow
Studio (`apps/portal/src/components/WorkflowStudio.tsx`) creates one
runner per mounted page and never calls `clearCache()` /
`clearWorkflowCache()`. A long studio session that runs many chains
over large files accumulates every intermediate artifact in memory
for the life of the page; on a low-end phone this is an OOM tab
crash waiting for a heavy user.

Fix: byte-budgeted eviction in the runner (e.g. evict
least-recently-used entries above ~200 MiB total, using
`artifactByteSize`), and have the studio clear the cache when the
input artifact is replaced.

---

## Low

### L1. Room-code generation has a small modulo bias

`randomRoomCode()` maps random bytes with `b % 31` over 0–255;
256 = 8×31 + 8, so the first eight alphabet symbols occur with
probability 9/256 against 8/256 for the rest. Effective entropy is
≈49.4 bits instead of ≈49.5 — practically negligible, but the
correct rejection-sampling pattern already exists in the codebase
(`packages/core-dev` password generator). Use it here too so the
server matches the standard the client code set.

### L2. Chat page understates where messages live

The chat tool's notes (e.g. `apps/share/src/components/pages/
ChatPage.astro`, en) say messages "live only in the room's memory
and are deleted when the room expires." The worker writes the last
100 messages to Durable Object **storage** (`chatlog` in
`infra/live-worker.js`) — durable storage, not memory — so they
survive isolate restarts until expiry. The deletion claim is true;
the "memory" framing is not, and the privacy dashboard describes it
more accurately than the tool page does. Reword to "stored by the
relay until the room expires."

### L3. Step counter persistence sits in tension with the repo rule

`AGENTS.md` lists health/body measurements under "never persist."
`apps/sensors`' step counter stores the daily total in localStorage.
The tool discloses this in its own UI note (all locales) and cannot
keep a daily total otherwise, so this is a rule tension, not a
stealth violation — but either the rule needs a written carve-out
for user-visible aggregate counts the tool exists to keep, or the
tool needs an explicit opt-in. Resolve it in writing; do not leave
the code and the rule disagreeing.

### L4. Speed-test upload sink buffers unbounded bodies

The generated dev-app worker (`infra/deploy.py --speed-upload`)
answers `POST /__speed-upload` with `await request.arrayBuffer()` —
it buffers the entire body before discarding it, with no size
ceiling and no authentication. Anyone can repeatedly POST
near-platform-limit bodies (~100 MB) at the speed test endpoint and
force the worker to allocate for each. Impact is bounded by
Cloudflare's own limits, but the sink should stream-discard with a
byte ceiling (e.g. stop after 25 MB) instead of buffering.

### L5. Schedule responses silently overwrite on name collision

`ScheduleEvent` stores responses under `resp:${name}`. A second
person answering under the same display name silently replaces the
first person's marks, and the respond UI does not disclose this.
This is defensible as "edit your own answer," but it is undisclosed
and abusable by anyone with the link (impersonation = answer
replacement). Disclose it in the respond UI ("answering again with
the same name replaces that answer") or key responses by name plus
a per-browser token kept in localStorage.

### L6. Cross-subdomain fallback serves tools under sibling hostnames

The host-routing worker falls back to the unprefixed asset when a
prefixed path 404s, so e.g. the timer pages are also served under
`clock.yunedia.com/timer/`. Canonical tags point at the correct
subdomain, so the SEO damage is minimal, but the "one tool, one
subdomain" model the URLs promise is not enforced, and a share link
on the wrong hostname still works. Consider returning the app 404
for paths that match a *different* tool's prefix.

### L7. Raw localStorage key outside the state standard

The measure/vision tools share a screen-calibration value through
the raw key `yt-measure-pxmm` (read in
`apps/sensors/src/components/VisionCheck.tsx`), bypassing
`@yunedia/state`'s versioned envelope. Harmless data, but it is
invisible to the state package's tool listing (the privacy
dashboard files it under "other") and has no corruption handling.
Move it into `@yunedia/state` under the measure tool.

### L8. Misleading comment on room-code case handling

`apps/share/src/lib/live.ts` `sanitizeCode()` lowercases input
while its comment says codes "are case-sensitive capability
strings." The behavior is right (the server alphabet is
lowercase-only); the comment invites a future maintainer to
"fix" it wrongly. Rewrite the comment.

---

## Checked and found clean

Coverage is stated so the absence of a finding is meaningful. Items
marked (live) were verified against production responses, not only
source.

### Claims vs reality (20 tools sampled, 3 spot-checked across locales)

- Sensors speech-to-text: the note in all 12 locales states
  recognition is done by the browser's speech service, that in
  Chrome audio may go to Google's servers, and that the site never
  stores or uploads audio. Matches the `webkitSpeechRecognition`
  implementation. This was the single most likely false-privacy
  claim on the platform; it is honest.
- AI transcription and translator: pages/components disclose the
  first-use Hugging Face model download (with sizes) and that input
  itself is never sent. Matches the on-device transformers.js code.
- Volume meter: dBFS ≠ dB SPL is explained, with an explicit "cannot
  support legal or health decisions" FAQ. Vision check: "rough
  references only," "not a medical diagnosis," and the 20/25 floor
  and DPI assumption are all disclosed.
- Health calculators: adults-only (no results under 18), "general
  information only," named formulas, and "nothing you enter is
  stored or sent anywhere" — verified: `HealthCalculators.tsx`
  contains no persistence or network calls at all.
- File share and location share notes: P2P-only bytes/coordinates,
  peer IP visibility, STUN-only/no-TURN limits, and the 30-minute
  file-room expiry all match `infra/live-worker.js` TTL rules and
  `live.ts`. Location share additionally discloses the OSM embed's
  visibility.
- Chat: not-E2EE disclosure is present and blunt in the sampled
  locales (en/ja/id quoted verbatim during the audit).
- Map: tiles-from-OSM, Nominatim-on-search-only, "your location is
  read once, only when you press My location," and the nuance that
  a *saved* place keeps its coordinates in IndexedDB — all
  disclosed and matching `MapApp.tsx`.
- DOI lookup: discloses that only the entered DOI goes to
  api.crossref.org. HTTP checker and SEO fetch tools: disclose the
  direct from-browser fetch and CORS limits.
- Document scan: automatic corners are labeled an estimate / "a
  starting guess" in how-to and notes; "never uploaded, nothing
  stored" matches the component (no storage calls).
- AI model pricing: `PRICES_AS_OF` with a "verified from official
  pricing pages" provenance comment in `apps/ai/src/lib/pricing.ts`.
- Password generator: entropy is computed from the actual pool
  (`entropyBits(poolSize, length)` over the joined set string in
  `packages/core-dev`), not a hardcoded number.
- Portal privacy policy: the blanket statement is correctly
  conditional — "Unless a tool explicitly states otherwise, your
  input is never uploaded" — and the prefs/recents cookies are
  described with names, contents and lifetimes that match the code.
- No occurrence of "unlimited" claims anywhere in page content;
  no keyword-stuffing patterns in the sampled generated content.

### Security

- XSS sink census: every `dangerouslySetInnerHTML` in the repo was
  read. MemoApp and the dev Markdown preview pass marked output
  through DOMPurify; `packages/engine` `renderMarkdown` refuses to
  return HTML at all when DOMPurify has no DOM (fail-closed);
  Mermaid renders with `securityLevel: "strict"`; the LaTeX editor
  uses KaTeX `renderToString` with the default `trust: false`.
  Chat and schedule content render as React text. No unsanitized
  sink was found.
- QR scanner: decoded content is shown as text; the only link is an
  explicit user click with `target="_blank"
  rel="noopener noreferrer"`, and the URL must parse as http/https
  (`httpUrl()` in `QrScanner.tsx`). A repo-wide grep for
  `location.href` / `location.assign` / `location.replace` found
  only the command palette navigating to registry-built tool URLs.
  The "QR URLs are never auto-opened" rule holds.
- Live worker validation: schedule creation validates title
  (≤100), slot count (1–50), per-slot date parseability and
  organizer name; respond validates slot indices against the
  event, mark values ∈ {0,1,2}, and caps an event at 200 responses;
  room creation enforces the app/TTL matrix exactly as documented;
  the WebSocket upgrade checks `Origin`; per-app peer caps and the
  host-presence rule are enforced; chat is capped at 2,000 chars,
  30 messages/min and a 100-message stored history; TTL alarms
  delete event/room data; schedule IDs are 130-bit random values
  (26 base32 chars from `crypto.getRandomValues`, no modulo bias —
  256 is divisible by 32); the worker logs no message contents.
- Share client: room codes are sanitized before use
  (`sanitizeCode`), share links are built with `URL` +
  `encodeURIComponent`, reconnect logic treats 4400/4404/4408/4409
  as terminal and never retries past the known expiry.
- AdSlot: renders nothing unless the registry flag, the build-time
  enable flag and a real `ca-pub-` publisher ID are all present,
  and the loader fails closed on the region check (2.5 s timeout,
  any error → no ads). No placeholder or invented IDs.

### Privacy

- Network census: a grep for `fetch(`, `XMLHttpRequest`,
  `sendBeacon`, `new WebSocket`, `EventSource` across `apps/` and
  `packages/` returns exactly eight files, all classified: the
  live API client (by design), schedule API (by design), Crossref
  DOI lookup (disclosed), OSM tiles + Nominatim (disclosed),
  speed-test payloads (own origin), user-directed URL fetches in
  the HTTP/SEO tools (disclosed), the portal search index (own
  origin), and the AdSlot region check (no user data). No
  analytics beacons, no fingerprinting calls, no third-party
  requests carrying tool input were found.
- Persistence prohibitions in `AGENTS.md`, verified one by one:
  the JWT tool, hash tool and password generator contain **no**
  storage calls at all; the QR generator's Wi-Fi password is a
  plain `useState`, excluded from its session-persisted state
  exactly as the rule demands (SSID and encryption are persisted,
  the password is not); the four share tools contain no storage
  calls, so received files, camera/mic data and shared locations
  are never persisted; AI transcription stores no audio;
  vision-check results are not written anywhere (the component
  only *reads* the shared calibration value — see L7);
  health measurements are not persisted (see above).
- `@yunedia/state`: envelopes are validated (object, numeric `v`,
  `data` present) and corrupt entries are removed and replaced by
  the caller's fallback; version mismatches without a migration
  are discarded, never guessed; quota errors trigger one prune of
  the tool's oldest entries, then degrade to in-memory storage
  instead of throwing. Tools that load persisted state into typed
  structures additionally sanitize (spot-checked: stopwatch
  session loader, image-tools settings loader).

### SEO integrity

- (live) `https://dev.yunedia.com/password/` serves a
  self-referencing canonical and all 12 hreflang alternates plus
  `x-default`; `https://image.yunedia.com/scan/` canonical is
  correct.
- Both new tools are fully wired: `apps/portal/public/
  search-index.json` contains all 126 tools including
  `document-scan` and `password-generator`, and
  `packages/ui/src/recents-map.ts` maps both.
- Portal `robots.txt` allows all and references
  `https://tools.yunedia.com/sitemap.xml`; no sitemap/robots
  contradiction found in the sampled apps.

### Failure modes

- File-size discipline: media tools enforce a 50 MiB aggregate cap
  (`MAX_TOTAL_BYTES` in `apps/media/src/lib/files.ts`, checked at
  every intake path in `PdfTools.tsx`); engine steps enforce their
  declared `maxInputBytes` before running; the runner rejects
  wrong-kind inputs and surfaces step errors with the failing
  index rather than failing silently.
- Storage failure behavior is covered under Privacy above
  (`@yunedia/state` degrades, never throws into the UI).

### Accessibility (recent-change regression pass)

- The 44 px change is real: `.yt-btn` carries `min-height: 44px`
  in `packages/ui/src/global.css`, and `.yt-row` wraps
  (`flex-wrap: wrap`), so denser toolbars reflow instead of
  overflowing; the paint toolbar additionally uses wrapping
  inline-flex groups. No non-wrapping shared toolbar pattern was
  found.
- CodeArea (`apps/dev/src/components/CodeArea.tsx` +
  `apps/dev/src/styles.css`) is built entirely on CSS logical
  properties — `inset-inline-start` for the gutter,
  `padding-inline-start` for the text, `text-align: end` for the
  numbers — so in Arabic the gutter mirrors to the right and
  numbers stay adjacent to the text. The gutter and backdrop are
  `aria-hidden`, and the textarea keeps `aria-invalid` /
  `aria-describedby` wiring.
- Workflow Studio error surfacing: input errors and per-step
  errors render with `role="alert"` and carry the underlying
  error message (including the coercion step's explanation when a
  chain cannot be built); step status is text ("error"), not
  color alone.

---

## Recommended order of work

1. C1 (headers) — one `_headers` change per app plus an audit-script
   assertion; closes the only platform-wide gap.
2. H1 (per-IP creation caps) — before the share/schedule tools get
   any real traffic.
3. M1 + M3 together (signal rate limit, byte-accurate size cap) —
   one pass through `Room.webSocketMessage`.
4. M2, M4, M5 as ordinary fixes; the Low items opportunistically,
   with L2/L3 resolved in wording/rule text rather than code.

---

## Remediation

### 2026-11-16 — H1, M1, M2, M3 fixed in `infra/live-worker.js`

- **H1 (per-IP creation caps):** the worker computes a truncated
  salted SHA-256 of `CF-Connecting-IP` and passes only that hash to
  the Guard DO, which now keeps two counters per kind per UTC day:
  the existing global outer bound (rooms 5,000, schedules 2,000) and
  a per-IP cap of 50/day for both kinds. A denied check reports which
  limit hit (`limit: "global" | "ip"` in the Guard response and in
  the worker's 429 body). A missing IP falls into one shared
  `unknown` bucket, so the per-IP cap still applies (fail safe, not
  open). Raw IPs are never stored or logged.
- **M1 (signal rate limit):** `Room.webSocketMessage` now applies a
  per-connection rolling-window limit of 120 signal messages/minute
  (same attachment-window pattern as chat). On exceeding: the message
  is dropped and an error frame is sent; a third trip inside the same
  minute closes the connection with 4408, mirroring the chat path.
- **M2 (room collision):** `Room /init` returns 409 when an unexpired
  `meta` already exists; the worker re-rolls a fresh room code up to
  3 attempts before answering 503. The Guard quota is consumed once,
  before the retry loop. An expired meta may still be replaced.
- **M3 (byte-accurate WS cap):** message size is measured with
  `TextEncoder` (UTF-8 bytes) for strings and by `byteLength` for
  binary frames, against the same 65,536-byte limit; oversize still
  closes with 4409. Binary frames within the cap are dropped (the
  protocol is JSON text only).

Deploy evidence (2026-11-16): `python3 infra/deploy-live.py` — first
upload HTTP 400 (error 10074, the v1 migration is already applied),
retry without migrations HTTP 200 `success=True`; subdomain enable
HTTP 200. Production checks afterwards, all against
`live.yunedia.com`: `POST /api/rooms` (Origin
`https://chat.yunedia.com`, chat/30 min) → 201 with a room code;
`POST /api/schedule` → 201 with an event id; `GET /api/region` → 200
`{"country":"US","adsAllowed":true}`; a forged non-yunedia Origin →
403 as before; a WebSocket upgrade to the created room → 101
Switching Protocols. Before deploying, the exact shipped module was
exercised in a local Node harness with mock DO storage: per-IP cap
trips on the 51st creation with `limit:"ip"` while other IPs and the
no-IP bucket stay allowed; `/init` answers 200 → 409 on a live
collision → 200 again after expiry; a 30,000-character / 90,000-byte
message is closed 4409 while a normal ping still gets its pong; 120
signals pass, the 121st is dropped with an error frame, and the
third trip closes 4408. The signal flood and per-IP exhaustion were
deliberately not re-run against production (they would consume real
quota); those paths are covered by the local harness on the deployed
code. `docs/PHASE6_SAFETY.md` was updated to match.

### 2026-11-16 — C1 fixed: security headers served by the routing worker

**What was tried first and did not work:** a `_headers` file with the
full header set was added to every app's `public/` (16 apps) and all
apps were rebuilt and redeployed. Live responses still carried none of
the headers, and `GET https://tools.yunedia.com/_headers` returned the
file itself with HTTP 200 — with this repo's Direct Upload deploy flow
(`infra/deploy.py`), an uploaded `_headers` asset is served as a plain
file and its rules are never applied. The `_headers` files remain in
`public/` (mirroring the same set) for direct asset serving, but they
are not the enforcement mechanism.

**Mechanism that works:** `infra/deploy.py` now embeds the header set
as `SECURITY_HEADERS` and the generated host-routing module wraps
every response through a `secure()` helper that sets the six headers
(HSTS, CSP, X-Content-Type-Options, Referrer-Policy, X-Frame-Options,
Permissions-Policy). Every app is deployed with
`run_worker_first: true` (previously only prefixed apps ran the
worker), so the wrapper sees every request, including 404 pages.
All 16 apps were rebuilt and redeployed with the new module.

**Final CSP:** `default-src 'self'; base-uri 'self'; object-src
'none'; frame-ancestors 'none'; form-action 'self'; script-src 'self'
'unsafe-inline' 'wasm-unsafe-eval'; style-src 'self' 'unsafe-inline';
img-src 'self' data: blob: https://tile.openstreetmap.org; font-src
'self' data:; connect-src 'self' https: wss:; worker-src 'self' blob:;
child-src 'self' blob:; media-src 'self' blob: data:; manifest-src
'self'`. Allowances are evidence-based: `'unsafe-inline'` for Astro's
inline bootstrap/hydration scripts and critical CSS;
`'wasm-unsafe-eval'` for the on-device transformers/onnxruntime WASM
(JS eval stays off); the OSM tile host for map images (Leaflet is
bundled, no CDN); `connect-src https: wss:` because the dev HTTP
checker and SEO tools fetch arbitrary user-supplied URLs by design —
the same directive covers live.yunedia.com, Hugging Face downloads,
Nominatim and Crossref, while script execution stays locked to
`'self'`. No advertising origins are listed (AdSense disabled).

**Audit evidence (2026-11-16):** `scripts/audit-production.py` now
asserts all six headers on every sampled page (plus CSP
`frame-ancestors` presence and `X-Content-Type-Options: nosniff`
exactly) and fails the audit if any is missing. Post-deploy run:
3,012 published URLs, 452 pages checked, **0 problems**. Spot checks
with `curl -sI` confirmed the CSP on tools.yunedia.com (portal),
clock.yunedia.com, map.yunedia.com and ai.yunedia.com tool pages;
the portal 404 page also carries the headers, page stylesheets still
load (200), and the dev speed-test sink still answers
`POST /__speed-upload` with 204 and serves the 5,242,880-byte payload.
No app needed a special-cased policy; the single shared set is used
everywhere. Note ai.yunedia.com's root path is a 404 by design (the
app has no root page; its sitemap starts at tool paths) — unchanged
by this fix.
