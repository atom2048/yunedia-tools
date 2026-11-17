# Delivery Audit — Phase V1 (Cloudflare Worker-Invocation Reduction)

Written 2026-11-17 (JST). Analysis only: nothing in this document has
been deployed or configured. Evidence comes from `infra/deploy.py`,
the built `apps/*/dist` trees, `docs/operations-cost.md` (Phase S,
measured 2026-11-17), `scripts/audit-production.py`, and Cloudflare's
published Static Assets documentation (binding/billing pages, updated
2026-11-12, consulted 2026-11-17). Every number below is labelled
**measured**, **official**, or **estimate**; §11 lists what could not
be verified.

## 1. Executive summary

Every one of the 17 app Workers exists, per request, to do at most
three things: attach six security headers, rewrite paths for
multi-subdomain apps, and (dev app only) sink a speed-test upload.
For the 8 single-subdomain apps the routing code is dead — the
generated module's `PREFIXES` map is empty and `handle()` degenerates
to `env.ASSETS.fetch(request)` — so those Workers are pure
header-injection shims that nevertheless consume one Worker
invocation for **every** request, including every CSS/JS/font/WASM
asset, because `infra/deploy.py` deploys all apps with
`run_worker_first: true`.

**Recommendation (Option B + C, §5–§6):**

- Change the assets config in `deploy.py` from `run_worker_first:
  true` to an array — `["/*", "!/_astro/*", "!/ffmpeg/*",
  "!/favicon.svg", "!/og.png", "!/robots.txt", "!/sitemap.xml",
  "!/search-index.json", "!/speed-payload.bin"]` — so the Worker
  still runs first for every HTML/document path (where the per-app
  CSP and the prefix rewrite live) while pure asset paths are served
  directly by Static Assets, free and uncounted.
- Add **one** zone-level Response Header Transform Rule that sets the
  five app-invariant headers (HSTS, X-Content-Type-Options,
  Referrer-Policy, X-Frame-Options, Permissions-Policy) on the tools
  hostnames, so bypassed asset responses keep those headers. The
  per-app CSP **stays in the Worker** — it is per-app and per-build
  (sha256 hashes of inline scripts) and cannot move (§6, Option G is
  rejected explicitly).

Estimated effect: Worker invocations per cold page view fall from
≈8 (estimate, §4) to ≈1.1 — an ≈85% cut — and the sustainable
ceiling rises from ≈150k–375k page views/month (estimate range,
§8) to ≈2.7M page views/month. A side benefit with real
availability value: per Cloudflare's billing documentation,
negative-pattern paths **keep serving even after the daily free
limit is exceeded**, while Worker-first paths return 429 — so under
the recommended design an over-cap day degrades to "pages fail,
assets still load" only for paths that genuinely need the Worker,
instead of the whole platform going dark at once.

Two documentation defects found on the way (fix in V2, §10):
`ARCHITECTURE.md` claims "`run_worker_first` is enabled only for
apps deployed with prefixes" — false; `deploy.py` sets it `True`
unconditionally, and per `AGENTS.md` the code wins. The preferences
note in `docs/OPERATIONS.md` ("CSP for these static pages is
delivered via meta-free defaults") is likewise stale against the
Phase Q3 per-app CSP.

## 2. What the generated Worker actually does today

`infra/deploy.py` generates one module per app (`worker_module()`)
and PUTs it with an assets config of `html_handling:
"auto-trailing-slash"`, `not_found_handling: "404-page"`,
`run_worker_first: true`. Per request, the module:

1. **`secure()` — header injection (all 17 apps, every response).**
   Wraps whatever `handle()` returns and sets six headers:
   `Strict-Transport-Security`, `X-Content-Type-Options`,
   `Referrer-Policy`, `X-Frame-Options`, `Permissions-Policy` (all
   five are byte-identical literals for every app — see
   `security_headers()`), plus `Content-Security-Policy` built
   **per app** from `APP_CSP_PROFILES` and a deploy-time scan of the
   dist (sha256 of every executable inline script; fail-safe
   `'unsafe-inline'` fallback if an inline handler or `javascript:`
   URL is ever found). This is the enforcement point because, under
   Direct Upload, an uploaded `_headers` asset is served as a plain
   file and its rules are never applied (verified live 2026-11-16;
   the `_headers` files remain in `apps/*/public/` as a documented,
   deliberately looser fallback for non-Worker serving).
2. **Prefix rewrite (9 multi-subdomain apps only).** If the host's
   first label is in `PREFIXES`, requests for the shared root files
   (`/sitemap.xml`, `/robots.txt`, `/sw.js`,
   `/manifest.webmanifest`) pass through unrewritten; any other path
   not already under `/<prefix>/` is rewritten to `/<prefix><path>`
   (the dist physically stores each subdomain's pages under its own
   top-level directory), and on a 404 the original unprefixed
   request is retried so shared build assets (`/_astro/*`, favicons,
   public files) resolve from the app root.
3. **Speed-upload sink (dev app only).** With `--speed-upload`,
   `POST /__speed-upload` drains and discards the body, returns 204.

Everything else — trailing-slash handling, the 404 page, asset
lookup — is done by the Static Assets config itself, not by Worker
code. The Worker never touches request/response bodies, never reads
cookies, and makes no subrequests other than `env.ASSETS.fetch`.

**Contrast — `yunedia-tools-live`:** a hand-written 615-line Worker
(`/api/region`, `/api/schedule`, `/api/rooms`, three Durable Object
classes) where every request is genuinely dynamic. It is out of
scope for invocation reduction; it matters here only because it
shares the same account-wide 100,000 requests/day Workers pool and
has its own 100,000/day Durable Object allowance (measured: 419 DO
requests in 7 days, ≈60/day — negligible, Phase S).

## 3. Per-app audit

Hostnames are the production custom domains from
`scripts/audit-production.py`'s `SUBDOMAIN_APP` map (41 enumerated;
Phase S counted 42 tools custom domains account-wide — the 42nd is
not attributed in repo evidence and is most plausibly
`live.yunedia.com`, §11). "Worker functions" lists only what the
generated module can actually exercise for that app. Dist figures
are file counts of the current local builds (measured).

| App (Worker) | Hostnames | Prefix rewrite | SW | Special paths / notes | Dist files (HTML) |
|---|---|---|---|---|---|
| portal (`yunedia-tools-portal`) | tools (1) | — (pass-through) | no | `/search-index.json` fetched at runtime by search / command palette; ONNX WASM (~21 MB) inside `/_astro/` for Studio tools | 1,875 (1,837) |
| time | clock, timer, stopwatch, calendar (4) | yes | yes | Shared root files branch exercised on all 4 origins | 148 (121) |
| notes | memo, list, count (3) | yes | yes | | 53 (37) |
| qr-text | qr, text, translate (3) | yes | yes | ONNX WASM (~21 MB) in `/_astro/` (translate/OCR) | 108 (85) |
| calc | calc (1) | — | yes | | 144 (121) |
| dev | speed, seo, dev (3) | yes | no | **Only dynamic route among the 17:** `POST /__speed-upload`; `/speed-payload.bin` is a 5 MiB file the speed test downloads repeatedly | 377 (277) |
| media | pdf, image, closet (3) | yes | no | ONNX WASM (~23 MB) in `/_astro/` (background removal) | 130 (97) |
| visual | color, paint (2) | yes | yes | | 80 (61) |
| study | study (1) | — | yes | KaTeX fonts inside `/_astro/` | 284 (193) |
| fun | random, games, fortune (3) | yes | no | | 168 (145) |
| sensors | audio, sound, compass, measure, steps, score, vision, health (8) | yes | no | Largest hostname fan-out; routing only | 222 (193) |
| finance | finance (1) | — | no | Smallest build | 22 (13) |
| ai | ai (1) | — | no | ONNX WASM (~21 MB) in `/_astro/` (on-device model tools) | 148 (121) |
| schedule | schedule (1) | — | no | Pages call the live Worker's API client-side; its own Worker is headers-only | 36 (25) |
| share | file, chat, camera, location (4) | yes | no | WebRTC signalling goes to the live Worker client-side; OSM embed via `frame-src` | 62 (49) |
| map | map (1) | — | no | Leaflet tiles load from `tile.openstreetmap.org` (not our invocations) | 24 (13) |
| video | video (1) | — | no | `/ffmpeg/` tree (31 MB: core JS + 2 WASM parts + worker) fetched once per tool session | 171 (145) |

Reading of the table: 8 apps (portal, calc, study, finance, ai,
schedule, map, video) use the Worker **only** for headers. The other
9 need it for HTML-path rewriting as well — but no app needs it for
asset paths, which is the asymmetry Option B exploits.

## 4. Request anatomy of one page view (dist-derived model)

Measured from the built HTML/JS (English sample pages, all apps):

- 1 document request (HTML).
- 2–3 subresources referenced directly by the HTML (median across
  apps): one `/_astro/*.css`, `favicon.svg`, and on SW apps the
  manifest link. Every app ships exactly 1–2 CSS files.
- Hydration JS: median 1 island/page, referencing a component chunk
  + a renderer chunk; built chunks average ~2–2.7 relative imports,
  so a cold view pulls ≈3–5 JS files total (component, renderer,
  React runtime, shared feature chunks).
- Portal only: +1 fetch of `/search-index.json` when search is used.
- **Cold-view total: ≈8 requests (range 6–12)** that today are all
  Worker invocations. (Estimate — assembled from the counts above,
  not from traffic logs; see §11.)
- Repeat view: on the 6 SW apps, navigations are network-first
  (`apps/time/public/sw.js`: fresh HTML is fetched, then cached)
  and assets are cache-served, so ≈1 network request. On non-SW
  apps, repeat cost depends on HTTP caching of `/_astro/*`, whose
  response headers were not inspected for this audit (§11); model
  ≈1–3.

**First-visit service-worker burst (6 SW apps).** On install, the
SW precaches 7 app pages (time's `PRECACHE_PAGES`; other apps are
similar) and then walks the discovered asset closure — every
`/_astro/` JS/CSS referenced by those pages, their chunk imports,
and CSS-referenced fonts/images — roughly **+25–35 requests,
one-time per origin**. Because scope is per origin, a user who
visits all four time subdomains triggers four installs against four
origins serving the same build. Today every one of those requests
is also a Worker invocation; under Option B only the ~7 page
fetches still are.

Phase S's "≈20 asset requests per page view" (in
`docs/operations-cost.md`) is **not** reproduced by this dist model
and appears to reflect the composition of our own audit crawls
rather than organic browsing; it is retained in §8 as a
conservative upper bound, not as the central estimate.

## 5. Options analysis

Hard constraints applied to every option (from the 4.0 order and
Phase Q3): never a uniform CSP; never weaken the per-app CSP;
language-prefixed URLs, canonical/hreflang, service workers and
404 behaviour must be preserved. Any option breaking one is
rejected with the reason stated.

### Option A — status quo (`run_worker_first: true` everywhere)
Every request invokes the Worker. Zero engineering risk, maximal
invocation cost, and the worst failure shape: past 100,000/day the
**entire** response (HTML and assets alike) is a 429, because no
path falls back to asset serving (official, billing doc). Rejected
as the end state; remains the rollback position.

### Option B — `run_worker_first` as a pattern array (RECOMMENDED)
Official semantics (Static Assets binding docs, updated
2026-11-12): the array form runs the Worker first only where a
non-negative pattern matches and no negative (`!`-prefixed) pattern
does; negatives take precedence; order is insignificant; at most
100 entries; patterns are path-only. Non-matching requests follow
asset-first routing: served directly if an asset matches (free,
uncounted), else passed to the Worker. Billing doc, verbatim in
substance: negative-pattern paths "will continue to serve assets
correctly" even after the free limit is exceeded, while matching
paths get 429 instead of a fallback.

Proposed value (9 entries, identical for every app — it is routing
config, not policy):

```
["/*",
 "!/_astro/*",          all build output: JS/CSS/fonts/WASM, content-hashed
 "!/ffmpeg/*",          video app's self-hosted ffmpeg tree
 "!/favicon.svg",
 "!/og.png",            crawler/social fetch only
 "!/robots.txt",        crawler only
 "!/sitemap.xml",       crawler only
 "!/search-index.json", portal runtime fetch (static JSON)
 "!/speed-payload.bin"] dev speed-test download (5 MiB, repeated)
```

Deliberately **kept Worker-first**: all HTML/document paths
(CSP + prefix rewrite + 404-page behaviour unchanged); `/sw.js`
and `/manifest.webmanifest` (tiny, infrequent; the SW script keeps
its full header set including CSP — a CSP header on a service
worker script constrains the worker's own context, and there is no
reason to give that up to save ≤1 request/visit); `/__speed-upload`
(the dev app's POST sink is a different path from
`/speed-payload.bin`, so excluding the download does not touch the
sink — to be re-verified at canary, §10); `/_headers` itself (never
browser-requested; irrelevant either way).

Risk analysis:

- **CSP on documents: preserved.** HTML still runs the Worker
  first and gets the per-app, per-build policy. No change to
  `build_csp()`, profiles, or the dist scan.
- **Headers on bypassed assets: partially lost, then restored.**
  A bypassed response no longer passes through `secure()`. Of the
  six headers, CSP is not enforced by browsers on subresource
  responses (it governs documents and worker scripts), and
  X-Frame-Options / frame-ancestors matter only for documents —
  but `X-Content-Type-Options: nosniff` is meaningful for
  script/style, and HSTS/Referrer-Policy/Permissions-Policy are
  cheap defence in depth. Option C restores the five static ones
  at the zone layer. Until C lands, B alone leaves assets with
  weaker headers than today — so B and C ship together (§10).
- **Prefix routing: preserved, and one hop gets shorter.** On
  multi-subdomain apps, `/_astro/*` requests previously cost a
  rewritten 404 fetch plus a fallback fetch inside the Worker;
  asset-first serving resolves the same manifest path directly
  (asset keys are paths, host-independent). HTML paths still
  rewrite exactly as today. A bypassed path that *misses* (stale
  chunk after a redeploy — the pre-existing version-skew case)
  falls through to the Worker, which 404s through the same
  fallback chain and returns the assets 404 response; end state
  unchanged.
- **Trailing slash / 404-page:** both are assets-config behaviour
  (`html_handling`, `not_found_handling`), applied by the asset
  router regardless of Worker ordering, and inside
  `env.ASSETS.fetch` for Worker-first paths. Preserved.
- **Canonical / hreflang / locale URLs:** these are HTML content
  and URL generation in the apps; untouched by routing config.
- **Service workers:** script URL, scope and bytes unchanged;
  install-time fetches still succeed (pages via the Worker, assets
  direct). The SW's own fetch handler already excludes `/sw.js`
  and non-GET/other-origin traffic. Offline behaviour must be
  re-verified per app via the existing `offline.spec.ts` (§10).
- **Range requests:** per the billing doc's limitations, asset
  serving answers a `Range` request with `200` and the full body
  instead of `206`. No in-repo consumer needs ranges: dists
  contain no streamed audio/video (the only large files are the
  ONNX/ffmpeg WASM blobs, fetched whole, and
  `speed-payload.bin`, where a full body is the point). Accepted.
- **workers.dev staging:** zone rules (Option C) do not apply to
  `*.workers.dev`; there, bypassed assets lose the five static
  headers that the Worker gives them today. Staging-only posture
  delta; production custom domains are unaffected. Accepted and
  recorded here so it is a decision, not a surprise.
- **API accepts the array via Direct Upload:** the assets config
  in the script PUT mirrors the documented wrangler field; the
  canary deploy (§10) is where this is proven, with rollback =
  redeploy with `true`.

### Option C — five static headers via one zone Response Header Transform Rule (RECOMMENDED, as B's complement)
`security_headers()` emits the same five non-CSP values for every
app, so a single rule — filter: `http.host` in the explicit list
of the 41 tools hostnames; action: Set static ×5 — covers every
tools response, Worker-first or bypassed. Response-header rules
run after the Worker/origin response and "Set" overrides a
same-named header, so during transition the rule and `secure()`
overlap harmlessly with identical values; `secure()` is **not**
removed (it is the only header source on workers.dev and the
safety net if the rule is ever deleted).

Risks: (i) **Scope** — the zone also hosts the pre-existing
Yunedia Network / Connect properties, which this project must
never modify; the filter therefore enumerates tools hostnames
explicitly rather than matching `*.yunedia.com`, and §10 includes
a spot check that a non-tools host is unchanged. (ii) **Quota** —
the Free plan's Transform Rules allowance is small (10 rules
zone-wide per Cloudflare's published plan comparison, as
summarised in secondary sources; §11 flags this as not verified
against the account) — one rule is affordable, seventeen would
not be. (iii) **CSP by zone rule is impossible in practice** —
see Option G.

### Option D — Cache Rules / Workers Caching for HTML (DEFERRED, not counted)
If repeat HTML views could be served from edge cache without
invoking the Worker, the per-view cost could fall below 1. The
mechanics for `run_worker_first` Workers (whether a cache hit
skips invocation, and how it interacts with per-visitor
cookie-driven theme/language rendering — the prefs cookie is read
client-side, so pages are in principle cacheable) were **not**
verified from repo evidence or documentation in this audit.
Phase S listed "Workers Caching" as a possible mitigation without
detail. V2 may investigate it as an experiment with a canary
measurement; the capacity plan in §8 takes no credit for it.

### Option E — one Worker script per subdomain (REJECTED for V2)
Splitting the 9 multi-subdomain apps into 41 per-host scripts
would make the prefix rewrite unnecessary, but the header problem
remains on every script, asset uploads multiply per script, and
the deploy tooling (one dist → one script, subdomain enablement)
has to be reworked — all to remove a rewrite that costs nothing
once assets bypass. Revisit only if pattern routing misbehaves in
the canary.

### Option F — drop the Worker; rely on `_headers` (REJECTED)
Verified in Phase L/Q3 and recorded in `deploy.py` and every
`_headers` file: under Direct Upload the file is served as a
plain asset and its rules are never applied. There would be no
CSP and no static headers at all in production.

### Option G — freeze the CSP into zone rules and drop the Worker (REJECTED)
This is the uniform-CSP trap in a new costume. The CSP differs
per app (profiles) **and per build** (inline-script hashes from
the dist scan). Zone rules would need one rule per app (≥9–17,
over the free quota), rewritten non-atomically on every deploy by
a second tool, with a window on every release where the served
hash list and the served HTML disagree — which breaks pages, the
exact failure Phase Q3 fixed. It also weakens the policy the
first time a hash update is skipped. The per-app CSP stays in
the Worker, full stop.

## 6. Recommended design (B + C), stated exactly

1. `infra/deploy.py`: assets config `run_worker_first` becomes
   the 9-entry array in §5 (same for all apps; `--dry-run` prints
   it). Nothing else in the module, headers, or CSP changes.
2. One zone Response Header Transform Rule, tools hostnames only,
   setting the five static headers to the exact values
   `security_headers()` uses today.
3. `secure()` stays in the generated module unchanged.

Resulting request flow: document requests behave exactly as
today; asset requests are served by Static Assets with the five
static headers from the zone rule and no Worker invocation;
`/sw.js`, `/manifest.webmanifest` and `/__speed-upload` behave
exactly as today.

## 7. Invocation reduction (estimates from the §4 model)

| Per cold page view | Today | B + C |
|---|---|---|
| Worker invocations | ≈8 (range 6–12) | ≈1.1 (HTML + amortised SW/manifest checks) |
| First visit to an SW app (install burst) | +25–35 | +≈7 (precached pages only) |
| Repeat view (SW apps) | ≈1–8 (assets via SW cache, HTML network-first; invocations depended on what the SW revalidates) | ≈1 |

Platform-wide reduction at constant traffic: **≈85%** of app
Worker invocations (estimate). Crawler traffic improves too:
sitemap/robots/og.png fetches stop invoking entirely.

## 8. Capacity plan

**Inputs.** Official (Cloudflare pricing/billing docs, via
`docs/operations-cost.md`, accessed 2026-11-17): Workers free =
**100,000 requests/day, account-wide, all scripts** (the 17 app
Workers, the live Worker, and the pre-existing Yunedia Network /
Connect Workers share this pool); static-asset responses are free
and unlimited when the Worker is not invoked; over the cap,
Worker-first paths return 429 while negative-pattern paths keep
serving. Durable Objects free = 100,000 requests/day.
Measured (Phase S, GraphQL): zone Worker invocations 12,800
(2026-11-15) and 59,616 (2026-11-16, a day of our own full-site
audits); static-asset requests ≈118,000 over the same two days;
DO requests 419 in 7 days (≈60/day) — DO load is decoupled from
static page views and stays negligible in all scenarios below;
its flood bound is the live Worker's own Guard caps (Phase S
worst case), addressed by the ladder in §9, rung 2.
Estimates: requests per page view from §4 — "S-bound" = Phase S's
≈20, "model" = ≈8 cold; recommended design ≈1.1.

**Scenarios (page views per month → per day → Worker requests/day):**

| Scenario | Today @ S-bound 20/PV | Today @ model 8/PV | B + C @ ≈1.1/PV |
|---|---|---|---|
| 100k PV/mo (≈3.3k/day) | ≈67k/day — 67% of cap: fits, no headroom for audit days | ≈27k/day — fits | ≈3.7k/day — 4% of cap |
| 1M PV/mo (≈33k/day) | ≈667k/day — **6.7× over** | ≈267k/day — **2.7× over** | ≈37k/day — fits at 37% of cap |
| 5M PV/mo (≈167k/day) | ≈3.3M/day — 33× over | ≈1.3M/day — 13× over | ≈183k/day — **1.8× over** |

**Ceilings (sustained page views the 100k/day pool can carry,
before the other tenants' share):**

- Today: ≈5,000 PV/day ≈ **150k PV/month** at the S-bound;
  ≈12,500/day ≈ 375k/month at the model estimate. The truth for
  organic traffic is unmeasured (§11) — the only honest statement
  is "between those, and audit crawls already consumed 60% of a
  day once."
- B + C: ≈90,000 PV/day ≈ **2.7M PV/month**. 5M PV/month does
  not fit the free pool under any design that keeps a per-view
  Worker invocation for HTML; reaching it requires Option D to
  prove out or an operator decision on Workers Paid ($5/month
  minimum, per Phase S) — both are operator decisions, recorded
  here, not taken.

## 9. Degradation ladder (approaching the free cap)

Ordered by "sacrifice first". Rungs 0–1 are available today;
rung 3+ assume B + C has shipped (it is itself the main
mitigation).

0. **Stop self-inflicted load.** Pause the weekly audit workflow
   (`.github/workflows/audit.yml`, Mondays 03:17 UTC) and any
   manual full-site crawls. Our own audits produced the only
   near-cap day measured (59,616). Cost: temporary loss of the
   weekly check, nothing user-facing.
1. **Let the design degrade, don't improvise.** Under B + C an
   over-cap day automatically keeps all asset paths serving
   (official behaviour); only HTML, `/sw.js` and the live API
   429. Communications, not code, is the action.
2. **Throttle creation on the live Worker.** Lower the Guard
   global caps (today 2,000 schedule events/day, 5,000
   rooms/day) via a live-worker redeploy — creation is the
   flood vector and the only dynamic surface that can consume
   the shared pool at scale. Existing rooms/events keep working;
   WebSocket messages bill at 20:1 and hibernation bounds
   duration, so connected sessions are cheap to keep.
3. **Shrink the SW precache.** Reduce `PRECACHE_PAGES` breadth
   per app (fewer pages/assets per install) to cut the
   first-visit burst while keeping offline for the app's main
   page. User-visible only as reduced offline coverage.
4. **Squeeze the remaining per-view invocation.** If Option D
   has been proven by then, enable HTML caching for the
   highest-traffic apps; otherwise accept 429s on HTML during
   peak days (assets and SW-cached pages keep the tools usable
   offline for returning visitors).
5. **Operator decision point.** Workers Paid ($5/month minimum,
   Phase S) removes the cap as a billing question instead of an
   availability one. Never taken unilaterally (¥0 constraint).

Explicitly **not** on the ladder: weakening the CSP, dropping
security headers, or disabling service workers — availability
fixes that spend security are the Phase L/Q3 failure mode in
reverse.

## 10. V2 implementation sequence (each step with its verification)

1. **Baseline.** Pull 7 days of zone Worker invocations and
   asset requests via the GraphQL queries in
   `docs/operations-cost.md`; record in the V2 report. (Per-script
   attribution is unavailable — §11 — so canary deltas are read
   from quiet-window aggregates.)
2. **Zone rule first.** Create the Response Header Transform
   Rule scoped to the 41 tools hostnames. Verify: the five
   headers present on a sample page **and** on a sample
   `/_astro/*.js` response for one app per class (single-,
   multi-subdomain, SW); a non-tools host on the zone (a
   Connect/Network hostname and the apex) byte-identical headers
   before/after. Rollback: disable the rule.
3. **Canary: calc.** Add a `--run-worker-first` mode to
   `deploy.py` (array vs `true`), deploy calc with the array.
   Verify: `audit-production.py` header checks pass for calc
   URLs; a missing asset and a missing page both return the
   styled 404; `offline.spec.ts` passes for calc in CI (SW
   install + offline reload); page hydration confirmed in the
   production E2E run; zone invocations in the following quiet
   window drop by roughly calc's share. Rollback: redeploy with
   `true` (one command, same dist).
4. **Single-subdomain remainder.** portal, study, finance, ai,
   schedule, map, video with the array. Extra checks: portal
   search fetches `/search-index.json` (bypassed) and the
   command palette works; a Studio tool loads its ONNX WASM
   from `/_astro/`; video loads `/ffmpeg/*` and processes a
   clip; schedule page still reaches the live API.
5. **Multi-subdomain apps.** time, notes, qr-text, media,
   visual, fun, sensors, share, dev. Extra checks per app: each
   subdomain's root and one tool page return 200 with headers;
   `/sitemap.xml`, `/robots.txt`, `/sw.js`,
   `/manifest.webmanifest` answer on **every** subdomain;
   a shared `/_astro/*` asset answers on every subdomain;
   cross-subdomain prefs cookie flow (prefs.spec) passes. For
   dev specifically: `POST /__speed-upload` still returns 204
   and a full speed test completes (download bypassed, upload
   sunk by the Worker).
6. **Make the array the default** in `deploy.py`; delete the
   flag. Update `docs/operations-cost.md` (replace the
   mitigation paragraph with the shipped design + new ceiling),
   `docs/OPERATIONS.md`, and `ARCHITECTURE.md` — including
   fixing the stale "`run_worker_first` … only for apps deployed
   with prefixes" line and the stale CSP note in OPERATIONS.md.
7. **Re-measure.** One week after step 5, repeat the baseline
   queries; compare invocations/day at comparable traffic and
   confirm the ≈85% reduction or report the gap honestly.
   Close with a dated addendum to this document.

## 11. Unverified assumptions (flagged, not hidden)

- **Requests per organic page view.** The ≈8 figure is a model
  assembled from dist artefacts (HTML subresource counts, island
  chunk graphs), not from traffic logs; Phase S's ≈20 could not
  be reproduced from the dist and is carried only as an upper
  bound. No per-script invocation attribution exists in the
  token-readable analytics (Phase S), so neither figure can be
  confirmed until the §10 baseline/canary deltas are measured.
- **The 118k asset requests vs 72k invocations discrepancy.**
  Over 2026-11-15→16, measured asset requests (≈118k) exceed
  measured zone Worker invocations (≈72k) although
  `run_worker_first: true` should make the latter ≥ the former
  for tools hosts. The datasets' exact scopes (which hosts, what
  counts as an "asset request", workers.dev traffic) are not
  documented in repo evidence; the capacity plan therefore uses
  the invocation dataset as authoritative and treats the asset
  dataset as indicative only.
- **HTTP caching of `/_astro/*`.** Repeat-view cost on non-SW
  apps depends on the `Cache-Control` Static Assets actually
  sends for fingerprinted assets; response headers were not
  inspected for this audit. The model's 1–3 range is an estimate.
- **Transform Rules free-plan quota.** "10 rules" is from
  Cloudflare's published plan comparison as summarised by
  secondary sources consulted 2026-11-17, not from the account
  itself; the design needs exactly 1 rule, but V2 step 2 must
  confirm the zone's current rule usage before creating it.
- **Response-header rule ordering.** That Set-static rules run
  after the Worker response and override same-named headers is
  the documented rules-engine behaviour; the §10 step-2 header
  checks are the empirical confirmation.
- **The 42nd tools custom domain.** 41 hostnames are enumerated
  in repo evidence; Phase S's count of 42 is believed to include
  `live.yunedia.com`. The zone-rule hostname list in V2 must be
  taken from the live account inventory, not from this document.
- **Direct Upload API accepting the array form.** The field
  mirrors the documented wrangler/binding schema; the first
  proof is the §10 canary deploy itself.
