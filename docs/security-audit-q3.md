# Security Effectiveness Audit — Yunedia Tools (Phase Q3, 3.0)

Scope: the CSP delivered by `infra/deploy.py`'s generated host-routing
worker, the live worker (`infra/live-worker.js`) and its IP-hash rate
limiting, malicious-input handling across tools (CSV / SVG / HTML /
ZIP / Markdown), the six offline service workers, and the shared
cookies. Method: source inspection of the installed dependency tree
and the built `dist` of all 16 apps, live header checks against
production (2026-11-16), and the Phase L red-team report as baseline.

Nothing in this change touches the parent domain: the apex
`yunedia.com` HSTS / includeSubDomains / preload posture and the
pre-existing Yunedia Network / Connect workers are exactly as before.
Every header change below applies only to the Yunedia Tools apps' own
responses on their tool subdomains.

Status vocabulary per finding: **fixed-in-this-change** (code changed
here; production effect requires the coordinator's redeploy),
**documented-residual** (risk accepted and recorded), **needs-decision**
(operator must choose before anything changes).

## High

### H1. The Phase L CSP silently broke tesseract OCR (media + portal)

The uniform CSP shipped in Phase L sets
`script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval'`. tesseract.js
v5.1.1 (the installed version; `node_modules/.pnpm/tesseract.js@5.1.1`)
loads itself like this in a browser, with no path options set anywhere
in this repo (verified by grep — neither `apps/media` ImageOcr, nor
`packages/engine` ocr, nor the portal studio passes any):

- `src/worker/browser/defaultOptions.js`:
  `workerPath = https://cdn.jsdelivr.net/npm/tesseract.js@v5.1.1/dist/worker.min.js`
- `src/worker/browser/spawnWorker.js`: creates a **blob worker** whose
  entire body is `importScripts("<workerPath>")`. A blob worker
  inherits the page's CSP, and `importScripts` is governed by
  **script-src** — jsDelivr is not in it, so the worker script is
  blocked and worker creation fails.
- The core (`src/worker-script/browser/getCore.js`, jsDelivr default)
  and the language data (`src/worker-script/index.js`, jsDelivr
  `@tesseract.js-data` default, fetched — connect-src) sit behind the
  same first step.

So Image OCR in the media app and the OCR steps of the portal
Workflow Studio ("PDF to text" preset) have been broken in production
since the Phase L deploy. Phase Q2's `docs/ai-execution.md` even
documented the jsDelivr loading (§"Load", line ~150) without
connecting it to the CSP. The Phase L post-deploy regression pass
checked portal search, the studio JSON pipeline, /status and a timer
— not OCR — which is why this survived.

**Status: fixed-in-this-change.** `infra/deploy.py` now adds
`https://cdn.jsdelivr.net` to script-src for the **media and portal
apps only** (the two tesseract hosts) and keeps the language-data
host in their connect-src. This restores pre-Phase-L behaviour for
those two apps; the other 14 get no CDN script origin. Trade-off,
stated plainly: on media/portal an injected `<script src>` could now
point at any jsDelivr-hosted file — but with the hash-based
script-src below, injected tags without a matching hash are blocked
unless they use that origin, and no other app carries the exposure.
**Proper end-state (follow-up, not this change):** self-host the
tesseract worker script, core WASM and `eng`/`jpn` traineddata under
the apps' own origins, set `workerPath`/`corePath`/`langPath`
explicitly, and drop jsDelivr from script-src entirely.
**Coordinator must browser-verify OCR after redeploy** (media
image-ocr with a real image; portal studio "PDF to text" preset) —
this audit cannot run a browser against production from the VM.

### H2. The Phase L CSP silently broke the location-share map embed

`apps/share/src/components/LocationShare.tsx` renders the shared
position in an `<iframe src="https://www.openstreetmap.org/export/embed.html?...">`
(URL built at line ~981, iframe at line ~1116). The Phase L CSP has
no `frame-src`, so framing fell back through `child-src 'self' blob:`
to `default-src 'self'` — the OpenStreetMap embed is cross-origin and
is blocked. The location tool's map has therefore not rendered since
Phase L (the tool is additionally WebRTC-dependent and was already
flagged browser-unverified, which masked this).

**Status: fixed-in-this-change.** The CSP now carries an explicit
`frame-src 'self'` on every app, plus
`https://www.openstreetmap.org` on the share app only.
**Coordinator must browser-verify the embed after redeploy** (share a
location, confirm the map renders on the receiving side).

## Medium

### M1. CSV formula injection in every user-data CSV export

All CSV writers quoted per RFC 4180 but never neutralised
formula-leading cells. A cell whose text starts with `=`, `+`, `-` or
`@` (spread
sheet applications strip leading spaces/tabs before deciding) is
evaluated as a formula when the file is opened — the classic CSV
injection path from shared/user text to command execution on the
opener's machine. Affected writers, all carrying user text:

- `packages/core-dev` `jsonToCsv` / `csvCell` — backs the dev app's
  JSON↔CSV converter and the engine `data.jsonToCsv` step.
- `packages/engine` `csvCellText` / `serializeCsvRows` — the
  `data.csvClean` step output.
- `packages/core-study` `escapeCsvField` / `formatCardsCsv` —
  flashcard deck export (front/back are free user text).

The calc/finance CSV downloads were checked and are not affected in
practice: their cells are formatted numbers (`csvNum`) and
app-controlled localised headers, never raw user text.

**Status: fixed-in-this-change.** New `guardCsvFormula` in core-dev
(exported, unit-tested): string cells starting with `=` `+` `-` `@`,
a tab or CR, or spaces/tabs followed by one of those, are prefixed
with a single quote (the OWASP CSV-injection mitigation). Applied in
core-dev `csvCell` (string values only — real JSON numbers stay
numeric), in engine `csvCellText` (imported from core-dev), and in
core-study `escapeCsvField` (same rule, duplicated — the package has
no dependencies). Tests added in all three packages
(core-dev 21, core-study 29, engine 177 — all passing). Known
trade-off, accepted: a guarded cell round-trips with its leading
quote (visible, standard behaviour for this mitigation).

### M2. Guard Durable Object storage grew without bound

The Guard DO is a single global object. Its counters are keyed
`count:<UTC day>:<kind>` and `count:<day>:<kind>:ip:<bucket>`; only
the current day is ever read, but nothing ever deleted older keys —
one global key plus one key per distinct IP bucket, per kind, per
day, forever (unbounded SQLite growth in a free-tier DO, and an
ever-lengthening record of IP-bucket pseudonyms; see L1).

**Status: fixed-in-this-change.** `Guard.purgeStaleDays` runs on the
first cap check of each UTC day (marker key `meta:lastPurgeDay`),
paginates `count:` keys with `startAfter`, deletes every key whose
day is not today, in 128-key batches, and is wrapped so a purge
failure can never fail the cap check itself. Verified with a stubbed
storage harness under Node: stale global + per-IP keys deleted,
today's counters preserved and incrementing, second same-day check a
no-op. (The harness lives outside the repo — the repo has no test
runner for `infra/`; the logic is small and the stub exercised the
real class.)

### M3. The uniform CSP was far broader than any app needs

The Phase L policy gave **every** app `connect-src 'self' https:
wss:`, `script-src 'unsafe-inline'`, `'wasm-unsafe-eval'`, and the
OpenStreetMap tile origin — a policy written for the most permissive
app (dev) and applied to all 16. Q3 inventories, from source and from
the built bundles:

- Executable inline scripts: **15–16 distinct per app**, zero inline
  event-handler attributes and zero `javascript:` URLs in ~3,000
  built HTML files. The per-page variance that made hashes look
  impractical is the JSON-LD block, which script-src does not govern.
  Hash-based script-src is therefore practical, and deploy.py already
  sees the exact dist it uploads.
- Cross-origin fetches per app (source grep + bundle host scan):
  dev = arbitrary user URLs (by design); ai / qr-text / portal =
  Hugging Face (file downloads redirect across `cdn-lfs.huggingface.co`
  / `cas-bridge.xethub.hf.co`, not reliably enumerable) + jsDelivr
  defaults (H1); media = jsDelivr (tesseract) + `staticimgly.com`
  (`@imgly/background-removal` fetches its model from there by
  default — no override in `BackgroundRemove.tsx`); map = Nominatim;
  schedule / share = the live worker only; study = Crossref;
  calc / finance / fun / notes / sensors / time / visual = **none**.
- WASM shipped in dist only in ai, media, portal, qr-text.

**Status: fixed-in-this-change.** `infra/deploy.py` now builds the
CSP per app: `APP_CSP_PROFILES` (connect-src per the inventory,
`wasm-unsafe-eval` only on the four WASM apps, tile origin only on
map, OSM frame origin only on share, jsDelivr script origin only on
media/portal) + sha256 hashes of the dist's inline scripts computed
at deploy time. Fail-safes: a dist containing an inline handler or
`javascript:` URL falls back to `'unsafe-inline'` **for that app**
with a loud deploy-log warning; an empty dist aborts the deploy; the
generated worker module is syntax-checked with `node --check`
before any upload; `--dry-run` prints the exact CSP per app.
All 16 current dists dry-run clean (15–16 hashes each, no fallback,
no AdSense marker), and generated modules for representative apps
pass `node --check` and a Node runtime simulation of the fetch
handler (headers attached, routing intact).
`scripts/audit-production.py` now asserts the new expectations on
every sampled page (no `'unsafe-inline'` in script-src, explicit
frame-src, broad connect-src only on portal/ai/qr-text/dev, OSM
frame origin on share) — run against pre-deploy production it flags
the old policy on essentially every page, as designed; it should go
green after the redeploy. The 16 `apps/*/public/_headers` fallback
files were updated to stop claiming hashes are impractical and to
point at deploy.py as authoritative (they remain a looser static
fallback — a static file cannot carry per-build hashes — and are
never applied by the real deploy flow).

## Low

### L1. IP-hash buckets: salt is public, truncation and sharing effects documented

Review of the Phase L per-IP caps (`infra/live-worker.js`,
`ipBucketKey` + `Guard`):

- **Header choice is correct.** The key input is
  `CF-Connecting-IP` only — the header Cloudflare's edge sets and
  overwrites on every request. `X-Forwarded-For` is never read
  (grep-verified), so the bucket cannot be spoofed by a client
  header through Cloudflare. **No fix needed.**
- **Salt.** `IP_HASH_SALT = "yunedia-tools-live:guard:v1"` is a
  hard-coded constant in source. It is therefore **not a secret**:
  anyone with the source can hash candidate IPs and match stored
  buckets, and the IPv4 space is only 2^32 — full reversal of any
  stored IPv4 bucket is a few minutes of hashing. The stored keys
  must be treated as IP-equivalent pseudonyms, not anonymised data
  (which is also why M2's daily purge matters).
  **Status: partially fixed-in-this-change + needs-decision.**
  `ipBucketKey` now prefers a `GUARD_IP_SALT` secret binding when
  configured and falls back to the constant, so behaviour is
  unchanged until the operator sets the secret (a Workers secret on
  `yunedia-tools-live`, set at deploy time — deliberately not done
  here). Setting it makes buckets non-reversible without the secret;
  rotating it simply resets the daily buckets (counters are
  per-day, so the blast radius is one day's counts). Recommendation:
  set it during the Q3 redeploy.
- **Truncation (16 hex chars = 64 bits).** Distinct IPs collide
  into one bucket only on a 64-bit hash-prefix collision; the
  birthday bound is ~2^32 buckets, while a day's distinct visitor
  IPs are orders of magnitude smaller. Collision risk is negligible
  and fails closed (a shared bucket reaches the cap sooner).
  **Documented-residual.**
- **IPv6.** The full address string is hashed; there is no prefix
  truncation of the address itself, so IPv6 does not collapse into
  shared buckets beyond the hash effect above (and a /64-rotating
  user simply lands in the global cap's scope, as intended).
  **Documented-residual.**
- **Shared-IP collateral.** 50 creations/day/kind per IP bucket is
  tight for a large NAT (a university or carrier-grade NAT could
  exhaust schedule creation for everyone behind it). The 429 body
  already distinguishes `limit: "ip"` from `"global"`, so the UI
  can explain it. Raising the cap trades abuse resistance for
  availability; the global caps (2000 schedule / 5000 rooms per
  day) remain the outer bound either way. **Documented-residual —
  no change; revisit only if real users report lockouts.**

### L2. Live-worker body cap counted UTF-16 units, not bytes

`readJsonBody` compared `text.length > 65536` — the same class of
bug as Phase L M3 (fixed there for WebSocket frames): a body of
65,536 three-byte characters is ~192 KB and passed. Impact was
small (JSON bodies are validated field-by-field right after), but
the cap should mean what it says.

**Status: fixed-in-this-change** — the check now measures
`utf8Encoder.encode(text).length`.

### L3. Live-worker JSON responses had no `nosniff`

The tools apps send `X-Content-Type-Options: nosniff`; the live
worker's `json()` helper did not. Its responses are
`application/json` with no user-controlled reflection, so the
practical risk was minimal.

**Status: fixed-in-this-change** — `json()` now sets
`X-Content-Type-Options: nosniff` on every API response.

## Checked and found clean

### Studio HTML preview iframe

`WorkflowStudio.tsx` renders the `html` artifact in
`<iframe sandbox="" srcDoc={...}>` — the empty sandbox value means
**no** `allow-scripts` and **no** `allow-same-origin`: the preview
document gets an opaque origin and cannot execute script at all,
and the srcdoc document additionally inherits the page CSP. No
sandbox escape path found; no change.

### Markdown rendering (re-verified against current code)

- `packages/engine/src/text.ts` `renderMarkdown`: marked +
  DOMPurify with default configuration, and **fail-closed** — if
  DOMPurify is unsupported or lacks `sanitize`, it throws rather
  than returning unsanitised HTML.
- `apps/dev/src/components/MarkdownPreview.tsx` and
  `apps/notes/src/components/MemoApp.tsx`: `DOMPurify.sanitize(...)`
  with defaults before `dangerouslySetInnerHTML`.
- `apps/dev/src/components/MermaidEditor.tsx`: mermaid is
  initialised with `securityLevel: "strict"` (line ~204) before its
  SVG output is inserted.
No other `dangerouslySetInnerHTML` sinks exist in apps/packages.

### SVG uploads

Every image input (`accept="image/*"` in media, visual/paint,
qr-text) consumes files through `new Image()` /
`createImageBitmap` + canvas `drawImage`, or `<img>` previews —
the SVG *image* context, in which script never executes and
external subresources are not loaded. No code inlines an uploaded
SVG into the DOM. Generated SVGs (QR codes, Mermaid export) are
download blobs of the user's own content. File-share reception
creates a download URL only — received files are never rendered
inline (`apps/share/src/components/FileShare.tsx`).

### ZIP handling

There is **no zip reading anywhere** in the repo (no jszip, fflate,
`loadAsync`, or manual inflater — grep-verified). The only zip code
is `apps/media/src/lib/zip.ts`, a STORE *writer* whose entry names
are generated (`page-N.png`), never user-controlled — no path
traversal surface. Workflow import is JSON, validated by
`validateWorkflowImport` (`apps/portal/src/lib/workflow-io.ts`:
≤50 workflows, ≤50 steps each, name ≤100 chars, unknown config keys
dropped, never auto-runs) with its own tests.

### Service workers (time, calc, qr-text, notes, study, visual)

All six `public/sw.js` share one reviewed shape: the fetch handler
ignores non-GET requests, returns immediately for any cross-origin
URL (`url.origin !== self.location.origin`), and excludes `/sw.js`
itself. Only same-origin navigations (network-first, cache
fallback) and static assets (cache-first) are handled. The live
API is a different origin (`live.yunedia.com`), so **`/api`
responses can never be SW-cached** — by the origin check, not by
convention. Cache name `yt-offline-v1`; activation deletes older
`yt-offline-*` caches; cached content is the app's own public pages
and hashed build assets (no user data — tool state lives in
storage, not in HTML). One note, not a defect: the cache name has
never needed a bump because navigations are network-first and
assets are content-hashed.

### Cookies (`yunedia-tools-prefs`, `yunedia-tools-recents`)

Both are set in `packages/ui/src/BaseLayout.astro` with
`Path=/; SameSite=Lax`, `Secure` whenever the page is https, and
`Domain=.yunedia.com` only on yunedia.com hosts (prefs: 1 year;
recents: 30 days). Neither is HttpOnly — by design: page JS is the
only reader/writer (there is no server side to read them). Contents
are non-sensitive and validated on read: theme is whitelisted to
`light|dark|system` in the pre-paint bootstrap, language is checked
against the locale list before links are rewritten, and recents
are filtered to strings and intersected with the registry map.
**Documented-residual:** the `Domain=.yunedia.com` scope is the
feature (preferences follow the user across tool subdomains), and
it necessarily means every `*.yunedia.com` property — including
the pre-existing Yunedia Network / Connect services — receives
these cookies, and a hypothetical XSS on any of them could read or
overwrite them. Impact is bounded to preference/recents tampering;
no input, content, or credential ever enters either cookie.

### ONNX Runtime loading (why ai/qr-text do not need jsDelivr)

Transformers.js ships an ORT `wasmPaths` default pointing at
jsDelivr, but in the built bundle the ORT worker is created from a
same-origin chunk (`new Worker(new URL("ort.bundle.min.mjs",
import.meta.url))`, verified in `apps/ai/dist/_astro/`) and path
resolution prefers the bundled assets (each AI-hosting dist ships
its `.wasm`). Model *files* still download from Hugging Face over
`https:` — which is why ai/qr-text/portal keep the broad
connect-src (M3) — but no ORT script loads from jsDelivr, so their
script-src needs no CDN origin. If COOP/COEP cross-origin isolation
is ever introduced (it would enable threaded WASM), this loading
path must be re-audited before deployment.

### No server-side fetch surface

The dev HTTP checker and SEO tools fetch user-supplied URLs **from
the visitor's own browser**; the platform has no server-side fetch
proxy (static Workers + the live worker, whose routes expose no
fetch primitive), so there is no SSRF target. The dev speed-upload
sink drains and discards bodies.

### HSTS scope

Unchanged and deliberately so: the tools apps send
`max-age=31536000; includeSubDomains` on their own responses, as
they did in Phase L. This change does not touch the apex domain,
its preload posture, or any pre-existing service.

## Remediation summary (this change)

| Finding | Change | Production effect |
|---|---|---|
| H1 | deploy.py: jsDelivr in script-src for media+portal only | Requires redeploy of media + portal; browser-verify OCR |
| H2 | deploy.py: explicit frame-src; OSM origin on share | Requires redeploy of share (all apps get frame-src); browser-verify the embed |
| M1 | guardCsvFormula in core-dev, applied in engine + core-study; tests in 3 packages | Ships with the next build of dev/portal/study apps (code-only; no header change) |
| M2 | Guard daily purge in live-worker.js | Requires `deploy-live.py` redeploy |
| M3 | deploy.py per-app CSP profiles + dist hash scan + `--dry-run` + `node --check` gate; audit-production.py assertions; `_headers` comments corrected | Requires redeploy of all 16 apps |
| L1 | `GUARD_IP_SALT` secret override read in live-worker.js | Inert until the operator sets the secret (recommended during redeploy) |
| L2 | readJsonBody measures UTF-8 bytes | Requires `deploy-live.py` redeploy |
| L3 | `nosniff` on live-worker JSON responses | Requires `deploy-live.py` redeploy |

### Coordinator redeploy checklist

1. Rebuild all apps (`pnpm -r build`; regenerate
   `apps/dev/public/speed-payload.bin` first, per AGENTS.md).
2. Deploy one low-traffic app first (e.g. finance) with the usual
   `infra/deploy.py` invocation; confirm the deploy log shows
   `needs_inline_fallback=False` and curl the app's headers — CSP
   should show sha256 hashes and `frame-src`. Staging and
   production are the same script, so this is the point of no
   return per app; proceed app by app.
3. Redeploy the live worker (`infra/deploy-live.py`); optionally
   set the `GUARD_IP_SALT` secret on `yunedia-tools-live` in the
   same window (L1).
4. Browser-verify, in this order: media image-ocr (H1), portal
   studio "PDF to text" preset (H1), location-share map embed
   (H2), portal search + command palette, a timer page, studio
   JSON pipeline, background removal (staticimgly fetch), map
   geocoding search, schedule create/respond, share room create +
   chat, DOI lookup, dev HTTP checker against an https URL, one AI
   tool's model download (real device — the sandbox browser cannot
   fetch HF models).
5. Run `python3 scripts/audit-production.py` — the Q3 assertions
   should pass on every sampled page — and
   `python3 scripts/check-all-urls.py`.

### Residual risks accepted by this audit

style-src `'unsafe-inline'` (style attributes cannot be hashed;
external CSS beacons remain blocked by img/font/connect-src);
jsDelivr as a script origin on media+portal until tesseract is
self-hosted (H1); HF's broad connect-src on ai/qr-text/portal
(redirecting CDN hosts); shared-IP cap collateral (L1);
IP buckets as pseudonyms until `GUARD_IP_SALT` is set (L1).
