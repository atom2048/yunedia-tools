# Phase V-2 Design — Static Assets-First Delivery

Written 2026-11-18 (JST). **Design + opt-in implementation only.**
Nothing in this document has been deployed; no Cloudflare zone or
account setting has been changed; the Response Header Transform Rule
in §3 is specified here and is **not created** by this phase. The
implementation is a new `--assets-first` flag in `infra/deploy.py`
(default behaviour unchanged), verified by `--dry-run` only (§8).

Inputs: `docs/delivery-audit-v.md` (Option B + C),
`docs/phase-v1-findings.md` (§7 is the requirements list this design
implements), `docs/phase-v0-baseline.md`, `infra/deploy.py`, and the
current official Cloudflare documentation (§1, consulted
2026-11-18).

## 1. Spec verification against the current official docs

Every load-bearing assumption of the delivery audit was re-checked
against developers.cloudflare.com as it reads today.

### 1.1 `run_worker_first` as a pattern array — CONFIRMED

> "You can also specify `run_worker_first` as an array of route
> patterns to selectively run the Worker script first only for
> specific routes. The array supports glob patterns with `*` for
> deep matching and negative patterns with `!` prefix. Negative
> patterns have precedence over non-negative patterns. The Worker
> will run first when a non-negative pattern matches and none of
> the negative pattern matches. The order in which the patterns are
> listed is not significant."
> — https://developers.cloudflare.com/workers/static-assets/binding/
> (updated 2026-11-12)

Requests that do not run the Worker first follow asset-first
routing: served directly if an asset matches the path, otherwise
passed to the Worker script ("With default asset-first routing, a
missing asset goes to the selected version's `fetch()` handler if
you have a Worker script" —
https://developers.cloudflare.com/workers/versions-and-deployments/version-skew/).

Billing behaviour — CONFIRMED, verbatim in substance:

> "Requests to static assets are free and unlimited. … When using
> `run_worker_first`, requests matching the specified patterns will
> always invoke your Worker script. If you exceed your free tier
> request limits, these requests will receive a 429 (Too Many
> Requests) response instead of falling back to static asset
> serving. Negative patterns (patterns beginning with `!/`) will
> continue to serve assets correctly, as requests are directed to
> assets, without invoking your Worker script."
> — https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/
> (updated 2026-11-12)

Range behaviour — CONFIRMED (same page): a `Range` request to a
static asset returns `200 OK` with the full file and no
`Content-Range`/`Accept-Ranges`; §6 shows no served content needs
ranges.

One audit detail could **not** be re-verified: the "at most 100
entries" cap for the pattern array (delivery audit §5) does not
appear in the current binding doc text. The array in §2 has 9
entries, so the cap is immaterial either way.

### 1.2 `_headers` under this repo's Direct Upload flow — audit conclusion stands, its phrasing was too broad

The current `_headers` documentation describes the file as a
general Workers Static Assets feature:

> "This file will not itself be served as a static asset, but will
> instead be parsed by Workers and its rules will be applied to
> static asset responses." Limits: "You may define up to 100 header
> rules. Each line in the `_headers` file has a 2,000 character
> limit." A header applied twice has its values "joined with a
> comma separator"; `! ` detaches a previously applied header.
> — https://developers.cloudflare.com/workers/static-assets/headers/
> (updated 2026-11-12)

Against that stand two facts specific to this repo:

1. The official **Direct Upload** guide — the exact flow
   `deploy.py` implements (assets-upload-session → assets/upload →
   script PUT with a manifest) — **never mentions `_headers` at
   all** (full-text check of
   https://developers.cloudflare.com/workers/static-assets/direct-upload/,
   2026-11-18). The documented `_headers` support is realised by
   the Wrangler deploy pipeline, which this repo does not use.
2. This repo **live-verified on 2026-11-16** (Phase L/Q3, recorded
   in `deploy.py` and in every app's `_headers` file) that with
   this flow `GET /_headers` returned the file itself and none of
   its rules were applied to any response — four days *after* the
   doc update above. For this deploy flow, the live evidence wins.

**Design consequence:** bypassed responses do **not** get their
headers from `_headers`. They get them from the zone transform rule
(§3). The audit's Option F rejection therefore stands, restated
precisely: "`_headers` rules are not applied under the Direct
Upload API flow this repo uses (live-verified 2026-11-16)", not
"never applied" as a platform-wide claim.

Residual risk, recorded so it is a decision and not a surprise: if
a future platform change ever made the uploaded `_headers` files
apply to asset-first responses, bypassed assets would additionally
gain that file's deliberately looser CSP. A CSP header on a
subresource response is not enforced by browsers (it governs
documents and worker scripts, and `/sw.js` stays Worker-first), so
the impact would be cosmetic — but the canary checklist (§7) still
re-checks `GET /_headers` on the canary app to detect any change.

### 1.3 Response Header Transform Rules — Set overwrites, Add appends

> "Set static — Sets the value of an HTTP response header to a
> static string value. Overrides the value of any existing headers
> with the same name or adds a new header if it does not exist."
> "Add static — Adds an HTTP response header … This operation will
> not remove any existing response headers with the same name."
> One rule can modify up to 30 HTTP response headers.
> — https://developers.cloudflare.com/rules/transform/response-header-modification/create-dashboard/

The API parameter reference states the same for `operation: set`:
"To set an HTTP response header, overwriting any headers with the
same name" —
https://developers.cloudflare.com/rules/transform/response-header-modification/reference/parameters/.

So the audit's Option C assumption is confirmed: a rule using
**Set static** replaces any same-named header the Worker already
set (no duplicates); **Add** would append and duplicate, and is
forbidden by this design. Response header rules run on the
response as it returns through Cloudflare, i.e. after the Worker
has run, which is why Set-with-identical-values is a no-op on
Worker-first responses (§3.3).

## 2. The `run_worker_first` pattern array

Exact value implemented in `infra/deploy.py`
(`ASSETS_FIRST_RUN_WORKER_FIRST`, used only with `--assets-first`):

```json
["/*",
 "!/_astro/*",
 "!/ffmpeg/*",
 "!/favicon.svg",
 "!/og.png",
 "!/robots.txt",
 "!/sitemap.xml",
 "!/search-index.json",
 "!/speed-payload.bin"]
```

### 2.1 The bypass list is complete — dist evidence

A scan of all 17 built dists (2026-11-18) for files that are
neither HTML nor under `/_astro/` returns exactly:

| File class | Where | Count |
|---|---|---|
| `sitemap.xml`, `robots.txt`, `og.png`, `favicon.svg`, `_headers` | every app root | 17 each |
| `sw.js`, `manifest.webmanifest` | 6 service-worker apps' roots | 6 each |
| `search-index.json` | portal root only | 1 |
| `speed-payload.bin` | dev root only | 1 |
| `ffmpeg/*` (core JS, 2 WASM parts, parts.json, worker/const/errors JS) | video root only | 7 files |

There are **no** other static classes: no `.wasm`/font files
outside `/_astro/` and `/ffmpeg/`, no `favicon.ico` or
apple-touch-icon, no sitemap variants (a single `sitemap.xml` per
app), no media files at all. The audit's 8 negative patterns cover
every purely static class that exists. (`/_headers` is deliberately
not a pattern: it is never browser-requested, and under `/*` it
keeps today's behaviour — served by the Worker as a plain file.)

### 2.2 Deliberately kept Worker-first

- **All HTML/document paths** (everything under `/*` not
  negatively matched): the per-app CSP, the multi-subdomain prefix
  rewrite and the 404-page behaviour live here (§3.2).
- **`/sw.js` and `/manifest.webmanifest`**: tiny and infrequent;
  the service-worker script keeps its full header set including
  CSP (a CSP on a worker script constrains the worker's own
  context). Saving ≤1 request per visit is not worth the posture
  change (delivery audit §5, upheld).
- **`POST /__speed-upload`** (dev): a different path from
  `/speed-payload.bin`; the sink stays in the Worker under `/*`.
  Re-verified at the dev step of the rollout, not the canary.

### 2.3 Prefix-rewrite safety (multi-subdomain apps)

The generated module rewrites a path to `/<prefix><path>` when the
host's first label is a known prefix, then falls back to the
original request on a 404. Question: does any bypassed class
depend on that rewrite? **No — every bypassed class is a
root-level file, and for each one today's end state is already
"the root asset, unrewritten":**

- `/_astro/*` exists **only at the app root** in every dist (no
  prefix directory contains an `_astro` tree; prefix dirs hold
  locale dirs and `index.html` only). Today, `clock.yunedia.com/
  _astro/x.js` costs a rewritten fetch (`/clock/_astro/x.js` →
  404) plus the fallback fetch. Asset keys are host-independent
  paths, so asset-first serving resolves `/_astro/x.js` directly
  to the same bytes — the rewrite was never load-bearing for this
  class, and bypass removes one internal fetch per asset.
- `/favicon.svg`, `/og.png`: root-only files in all 17 dists;
  today they resolve through the same rewrite-404-then-fallback
  path. Direct serve returns identical bytes.
- `/robots.txt`, `/sitemap.xml`: the module already special-cases
  these as pass-through (no rewrite). Bypass changes nothing but
  who answers.
- `/search-index.json` (portal) and `/ffmpeg/*` (video): both
  apps are single-subdomain; no prefix logic exists to depend on.
- `/speed-payload.bin` (dev): root file; on `speed.yunedia.com`
  today it resolves via rewrite-404-then-fallback. Direct serve
  returns identical bytes.

Conversely, everything that *does* depend on the rewrite — HTML
under locale/tool paths on multi-subdomain hosts, and the
shared-root branch for `/sw.js` + `/manifest.webmanifest` — stays
Worker-first. A bypassed path that *misses* (stale chunk after a
redeploy) falls through to the Worker under asset-first routing
(§1.1), which runs the same fallback chain and ends at the same
404-page as today (§5).

## 3. Security headers for bypassed responses

### 3.1 The five app-invariant headers (exact values)

From `security_headers()` in `infra/deploy.py` — byte-identical
literals for all 17 apps (the same five values also appear in the
apps' `_headers` fallback files):

| Header | Value |
|---|---|
| `Strict-Transport-Security` | `max-age=31536000; includeSubDomains` |
| `X-Content-Type-Options` | `nosniff` |
| `Referrer-Policy` | `strict-origin-when-cross-origin` |
| `X-Frame-Options` | `DENY` |
| `Permissions-Policy` | `camera=(self), microphone=(self), geolocation=(self), payment=(), usb=(), interest-cohort=()` |

The sixth header the Worker sets, `Content-Security-Policy`, is
**not** in this list and is **not** set by the rule (§3.2).

### 3.2 CSP stays per-app in the Worker — documents keep it

HTML stays Worker-first under `/*` (§2.2), so every document
response keeps the per-app, per-build CSP that `build_csp()`
generates (profile + sha256 hashes of the dist's inline scripts).
The zone rule never sets CSP: a zone rule cannot express per-app,
per-build policies (delivery audit Option G, rejected, upheld).
Bypassed responses are subresources; browsers do not enforce a
CSP header on them, so assets neither need nor receive one.

### 3.3 The transform rule (DESIGN ONLY — not created by V-2)

One zone-level Response Header Transform Rule:

- **Name:** `yunedia-tools-static-security-headers`
- **Filter (custom expression):** `http.host` in the explicit set
  of the 41 tools hostnames — enumerated, never a `*.yunedia.com`
  wildcard, because the zone also hosts the pre-existing Yunedia
  Network / Connect properties this project must not modify:

  ```
  http.host in {"tools.yunedia.com" "clock.yunedia.com" "timer.yunedia.com"
  "stopwatch.yunedia.com" "calendar.yunedia.com" "memo.yunedia.com"
  "list.yunedia.com" "count.yunedia.com" "qr.yunedia.com" "text.yunedia.com"
  "translate.yunedia.com" "calc.yunedia.com" "speed.yunedia.com"
  "seo.yunedia.com" "dev.yunedia.com" "pdf.yunedia.com" "image.yunedia.com"
  "closet.yunedia.com" "color.yunedia.com" "paint.yunedia.com"
  "study.yunedia.com" "random.yunedia.com" "games.yunedia.com"
  "fortune.yunedia.com" "audio.yunedia.com" "sound.yunedia.com"
  "compass.yunedia.com" "measure.yunedia.com" "steps.yunedia.com"
  "score.yunedia.com" "vision.yunedia.com" "health.yunedia.com"
  "finance.yunedia.com" "ai.yunedia.com" "schedule.yunedia.com"
  "file.yunedia.com" "chat.yunedia.com" "camera.yunedia.com"
  "location.yunedia.com" "map.yunedia.com" "video.yunedia.com"}
  ```

  (Hostname list taken from `scripts/audit-production.py`'s
  `SUBDOMAIN_APP` map. Per V-1 §7 and the audit's §11, the V-3
  operator must reconcile this list against the live account
  inventory before creating the rule — repo evidence enumerates
  41; Phase S counted 42 tools custom domains, the 42nd most
  plausibly `live.yunedia.com`, which is **excluded on purpose**:
  the live Worker's responses are hand-written and out of scope.)
- **Actions:** 5 × **Set static**, one per header in §3.1, with
  exactly the values in §3.1. (One rule supports up to 30 header
  modifications; 5 are used.)
- **Rollback:** disable or delete the rule; `secure()` in the
  Worker is unchanged and remains authoritative on every
  Worker-first response.

### 3.4 Duplicate-header analysis

Three layers can touch these headers on a production response:

1. The Worker (`secure()` uses `Headers.set()` — collapses to a
   single value by construction).
2. The transform rule (Set static — **overwrites** any existing
   same-named header, §1.3).
3. `_headers` (not applied under this deploy flow, §1.2).

On a Worker-first response, (1) sets the five values and (2)
replaces them with byte-identical values: exactly one instance of
each header, unchanged bytes. On a bypassed response, only (2)
applies. There is no path on which two instances can appear,
**provided the rule uses Set static**; Add static would append a
second instance on every Worker-first response and is prohibited
by this design. The canary checklist (§7) asserts single-instance
headers on both a page and an asset response.

### 3.5 workers.dev staging delta (accepted)

Zone rules do not apply to `*.workers.dev`. On staging deploys
with `--assets-first`, bypassed assets are served **without** the
five static headers (today the staging Worker adds them).
Documents on staging are unaffected (Worker-first, full header
set incl. CSP). This is a staging-only posture delta, recorded in
the delivery audit and upheld here; production custom domains are
fully covered by the rule.

## 4. Cache strategy split

What the platform sends today — and what asset-first serving
sends; they are the same mechanism (`env.ASSETS.fetch` responses
carry the same defaults), and `secure()` never sets
`Cache-Control`:

> Default asset response headers: `Cache-Control: public,
> max-age=0, must-revalidate` (when the request has no
> `Authorization` or `Range` header) plus an `ETag` (a hash of the
> asset file) enabling `If-None-Match` revalidation.
> — https://developers.cloudflare.com/workers/static-assets/headers/

| Class | Today | Under V-2 design | Change |
|---|---|---|---|
| HTML documents | Worker-first; `max-age=0, must-revalidate` + ETag from the asset layer | Identical (still Worker-first) | **None** |
| `/_astro/*` (content-hashed JS/CSS/fonts/WASM) | Same default; revalidation via ETag/304 | Same values, served directly | **None** (server path only) |
| Other bypassed files (favicon, og.png, robots, sitemap, search-index, speed-payload, ffmpeg) | Same default | Same values, served directly | **None** |
| SW-controlled repeats (6 apps) | Service worker decides (cache-first for assets, network-first navigations) | Identical | **None** |

Deliberately **not** changed: `/_astro/*` does **not** gain
`Cache-Control: immutable`. It does not have it today (the
`_headers` files that could set it are not applied, §1.2), and
adding it — via a second transform rule or a Cache Rule — is a
repeat-view behaviour change that needs its own canary; the
invocation win does not depend on it. Repeat-view cost stays
ETag/304-based, which V-1 showed is the working mechanism in
practice (28,710 304 responses on 2026-11-17). Revisit only as a
separate, measured optimisation after V-3.

## 5. Mixed-version risk during deploys

Mechanism (official): each Worker version carries its own asset
manifest; "Serving HTML from one version does not keep later
requests on that version", and during deployment propagation
different locations can run different versions, so an asset
request can reach a version whose manifest lacks the file
(https://developers.cloudflare.com/workers/versions-and-deployments/version-skew/).
The binding doc adds: "The binding uses the current Worker
version's assets and configuration. It does not search other
versions' assets."

**This risk exists identically today.** `env.ASSETS.fetch` inside
the current Worker is bound to the serving version's manifest in
exactly the same way. V-2 changes *who answers first*, not which
version's manifest is consulted:

- Asset hit (either mode): served from the selected version's
  manifest.
- Asset miss on a bypassed path: asset-first routing passes the
  request to the Worker (§1.1), which runs the existing chain
  (prefix rewrite → fallback fetch → `not_found_handling:
  "404-page"`) and returns the same styled 404 as a Worker-first
  miss today. Failure mode and end state are unchanged.

Mitigations already in place, unchanged by V-2:

- `/_astro/*` filenames are content-hashed: changed content gets
  a new path, unchanged chunks keep their path and are present in
  every new version's manifest (`deploy.py`'s manifest covers the
  whole dist on every deploy; unchanged files are not re-uploaded
  but are re-registered).
- HTML is never cached beyond revalidation (`max-age=0`,
  §4), so the stale-HTML window is one revalidation wide.

Residual risk (accepted, identical to today): a page left open
across a deploy can request a chunk that was renamed or removed;
it receives the styled 404 and the page's hydration for that chunk
fails until reload. The documented Cloudflare mitigation —
carrying older releases' assets in the new manifest — is **not**
adopted: Astro rebuilds emit a fresh `/_astro` set and carrying
old chunks would require build changes, for a risk V-2 does not
increase.

## 6. Special delivery conditions

| Condition | Affected by the bypass? | Evidence |
|---|---|---|
| **Video Range requests** | **No.** Asset serving answers `Range` with `200` + full body (billing doc, §1.1), but nothing served needs ranges: no dist contains any streamed media file (scan, §2.1); the video app processes user files client-side and plays results from `blob:` URLs (`media-src 'self' blob: data:` in its CSP). The bypassed large files — ffmpeg WASM parts, ONNX WASM, `speed-payload.bin` — are fetched whole by design; a full body *is* the correct response. Safari's Range need applies to `<video src>` playback of served files, of which the platform has none. | Dist scan §2.1; billing doc Range section; `APP_CSP_PROFILES["video"]` |
| **Service workers (6 apps: time, notes, qr-text, calc, visual, study)** | **Functionally no; invocation burst shrinks.** `/sw.js` stays Worker-first (§2.2): script bytes, scope and headers (incl. CSP) unchanged. Install-time fetches still succeed — precached pages via the Worker (≈7 invocations), the discovered `/_astro` closure direct (saves the ≈25–35 one-time requests per origin the audit modelled). The SW's own fetch handling is untouched. Offline behaviour is re-verified per app via `offline.spec.ts` (canary §7, then each SW app's rollout step). | `worker_module()` shared-root branch; audit §4/§5; dist scan (sw.js at root ×6) |
| **WebRTC share tools** | **No.** Signalling and relay go from the browser directly to `yunedia-tools-live` (hand-written Worker, untouched) over `wss://live.yunedia.com`; nothing WebRTC transits the share app's generated Worker. Share pages stay Worker-first; only share's `/_astro` etc. bypass. | `APP_CSP_PROFILES["share"]` connect/frame entries; audit §2/§3 |
| **External model fetches (Hugging Face)** | **No.** transformers.js downloads model files cross-origin from HF CDN hosts directly from the browser (`connect-src 'self' https:` on ai/qr-text/portal) — those requests never touch our Workers. The on-device runtime (ONNX WASM, ~21 MB) ships inside `/_astro/` and is bypassed, but WASM *compilation* is governed by the **document's** CSP (`'wasm-unsafe-eval'`), and documents stay Worker-first with the per-app CSP (§3.2). | `APP_CSP_PROFILES` (ai, qr-text, portal, media `wasm: True`); audit §3 |
| **OCR** | **No.** Both paths key off the document CSP, which is unchanged: (a) media/portal tesseract loads its worker + core from `cdn.jsdelivr.net` via `importScripts()` inside a blob worker inheriting the document policy (`script_origins` jsdelivr — the Phase Q3 H1 fix); (b) qr-text/ai on-device OCR runs the ONNX path above. V-2 does not touch `build_csp()`, the profiles, or the dist scan at all (§8). This is precisely the failure mode (uniform/changed CSP breaking OCR) that Phase Q3 fixed; the design keeps it out of scope by construction. | `deploy.py` CSP comment block; `APP_CSP_PROFILES["media"]` |

## 7. Canary for V-3: calc

**Choice: `calc`** (also the delivery audit's §10 choice, upheld
with the V-1 evidence added).

Why calc, over the alternatives:

- **Single hostname** (`calc.yunedia.com`) and **single-subdomain**:
  its `PREFIXES` map is empty, so the generated module is a pure
  header shim. The canary therefore isolates the assets-config
  change from *all* prefix-rewrite behaviour — the one variable
  V-3 most needs to isolate first.
- **It has a service worker** — the riskiest bypass interaction
  (SW install burst + offline reload) is exercised in the very
  first step instead of surfacing later on a bigger app.
- **Small blast radius**: 144 dist files / 121 HTML (finance is
  smaller at 22 files but has no SW, so it would defer the SW
  question to a later, larger step; calc covers more risk classes
  per unit of exposure).
- **No special paths**: no WASM, no ffmpeg tree, no dynamic route,
  no cross-origin fetches beyond `'self'`. Nothing in §6 is in
  play except the SW.
- **Rollback is one command**: redeploy the same dist without
  `--assets-first` (assets config returns to `true`; module and
  dist are unchanged).

### Exact staging verification checklist (V-3, in order)

Preconditions (operator, before any deploy):

1. **Dashboard baseline.** Read the Cloudflare dashboard Workers
   usage counter (account level) and record value + timestamp.
   Per V-1 §3/§7.2 this counter is the *only* billing truth and is
   **not readable via the API token** — the operator must read it
   from the dashboard before the canary and again after, at
   comparable traffic. Also record a quiet-window GraphQL baseline
   (no audits/E2E/deploys running): zone invocations
   (`workersZoneInvocationsAdaptiveGroups`) and the HTTP status
   mix for host `calc.yunedia.com` (`httpRequestsAdaptiveGroups`),
   including its **504 share** — V-1 §5a measured calc with 7,379
   504s on 2026-11-17, the second-highest host count.
2. **Rule preconditions.** Confirm the zone's current Transform
   Rules usage against the free-plan quota (audit §11 flagged the
   "10 rules" figure as unverified against the account), reconcile
   the §3.3 hostname list against the live account inventory,
   then create the §3.3 rule. Verify on **current** production
   (still all Worker-first): the five headers present, single
   instance each, on one calc page and one calc `/_astro/*` asset;
   and a non-tools host (apex + one Connect/Network hostname)
   byte-identical headers before/after the rule.
3. **Header baseline capture.** Dump full response headers for:
   one calc page, one `/_astro/*.css`, one `/_astro/*.js`,
   `/favicon.svg`, `/og.png`, `/robots.txt`, `/sitemap.xml`,
   `/sw.js`, `/manifest.webmanifest`, and `GET /_headers` (expect:
   the file itself, status 200 — §1.2 regression check).

Staging (`deploy.py --name yunedia-tools-calc --dist apps/calc/dist
--staging --assets-first`):

4. `scripts/smoke-staging.mjs` against the staging workers.dev
   URL: all paths 200 + CSP + HSTS (documents are Worker-first;
   must pass unchanged).
5. On staging, fetch one `/_astro/*.js` and `/favicon.svg`: expect
   200 + correct `Content-Type`, and the five static headers
   **absent** (the documented workers.dev delta, §3.5). Record;
   do not treat as failure.
6. Rollback drill on staging: redeploy staging **without**
   `--assets-first`; confirm behaviour returns to today's
   (assets carry the Worker's headers again).

Production (`deploy.py --name yunedia-tools-calc --dist
apps/calc/dist --assets-first`), only after 1–6 pass:

7. `scripts/audit-production.py` passes for calc URLs (it asserts
   all six headers on every checked page).
8. Header diff vs step 3, for the same URL set: page responses
   byte-identical headers (CSP included); asset responses carry
   the five static headers, **single instance each**, no CSP added
   by the rule, `Cache-Control`/`ETag` shape unchanged.
9. Negative paths: `/_astro/does-not-exist.js` → falls through to
   the Worker → styled 404 (status 404, 404 page, full headers);
   `/no-such-tool/` → styled 404, unchanged.
10. Functional: production E2E run for calc, including
    `offline.spec.ts`'s calc case (SW install, offline reload
    renders) and one calculator's hydration + a computed result;
    `prefs.spec.ts` unaffected (calc is single-subdomain) but the
    run must be green overall.
11. **Measurement window.** In a quiet window after the deploy,
    re-read the GraphQL aggregates from step 1 for `calc.yunedia.com`
    and compare: (a) asset-path requests no longer appear as Worker
    invocations (zone aggregate delta at comparable traffic);
    (b) **504 rate on the calc host vs baseline** — if B + C does
    not reduce calc's 504 share, the 504s have a separate cause
    and V-2 must not be closed on invocation counts alone
    (V-1 §7.3). Operator re-reads the dashboard counter from
    step 1 and records the delta.
12. Soak: leave calc on the array for at least one full UTC day
    (one full free-pool cycle) with no other app changed, before
    the single-subdomain remainder proceeds.

## 8. Implementation in `infra/deploy.py` (this phase)

Opt-in only; the generated Worker module, `build_csp()`, the CSP
profiles and the dist scan are **untouched**.

- New module constant `ASSETS_FIRST_RUN_WORKER_FIRST` holding the
  §2 array, with the semantics cited in a comment.
- New flag `--assets-first`. In `main()`, the assets config value
  becomes `ASSETS_FIRST_RUN_WORKER_FIRST if args.assets_first else
  True`, and the effective value is printed (`assets:
  run_worker_first=…`) before the `--dry-run` exit so dry runs
  show it in both modes.
- **Default is byte-identical:** without the flag the metadata
  dict receives the same bool `True` in the same key position, so
  `json.dumps` produces the identical metadata part; the multipart
  body also carries the generated module, which is unchanged.
  Nothing else in the deploy flow (manifest, upload session,
  buckets, subdomain POST) references the flag.

Verification performed 2026-11-18 (dry-run only; no deploy in any
mode was run):

- `python3 -m py_compile infra/deploy.py` — OK.
- `deploy.py --name yunedia-tools-calc --dist apps/calc/dist
  --dry-run` vs the same with `--assets-first`: outputs differ in
  **exactly one line** — `assets: run_worker_first=true` vs
  `assets: run_worker_first=["/*", "!/_astro/*", "!/ffmpeg/*",
  "!/favicon.svg", "!/og.png", "!/robots.txt", "!/sitemap.xml",
  "!/search-index.json", "!/speed-payload.bin"]`. The CSP lines
  (app=calc, 121 HTML files, 16 inline-script hashes, no inline
  fallback, no AdSense) are identical.
- `deploy.py --name yunedia-tools-time --dist apps/time/dist
  --prefixes clock,timer,stopwatch,calendar --dry-run` vs with
  `--assets-first`: same single-line difference.
- **No test in the repo covers `deploy.py`.** `tests/` contains
  only the Playwright E2E suite (run against production) and
  visual baselines; no file in `tests/` or `scripts/` imports or
  invokes `deploy.py` (the deploy references there are comments
  and the staging smoke script). The dry-run diff above is
  therefore the verification, and it is recorded here as such —
  not as a test pass.

## 9. Corrections to the delivery audit (explicit)

1. **Capacity ceilings withdrawn.** Audit §8's ceilings
   (≈5,000 PV/day today; ≈2.7M PV/month after B + C) rested on
   "zone invocations = billed requests", which V-1 §4 disproved
   (2026-11-16 recorded 103,357 zone invocations with zero 429s).
   Both ceilings are withdrawn as billing statements (V-1 §6).
   This design makes **no** PV-ceiling claim; the ≈85% figure
   survives only as a dist-model estimate of Worker-script
   invocations per cold page view (≈8 → ≈1.1), to be validated by
   the canary against the dashboard counter (§7 step 1/11).
2. **`_headers` phrasing.** Audit §2/Option F said `_headers`
   rules "are never applied" under Direct Upload. Restated per
   §1.2: not applied under the Direct Upload API flow this repo
   uses (live-verified 2026-11-16); the current official docs
   describe `_headers` as a supported Workers Static Assets
   feature realised by the Wrangler pipeline. The design
   conclusion (headers come from the transform rule, not
   `_headers`) is unchanged.
3. **Transform Rules facts updated.** The audit's "Set overrides"
   assumption is now confirmed from the current official docs
   (§1.3), and the per-rule header-modification limit is
   officially 30 (5 needed). The audit's "10 rules zone-wide"
   free-quota figure remains **unverified against the account**
   and is a V-3 precondition check (§7 step 2), not a design
   input.
4. **Pattern-array entry cap unverified.** The audit's "at most
   100 entries" does not appear in the current binding doc; the
   9-entry array is far below any plausible cap (§1.1).
5. **504s added as a first-class canary metric.** The audit
   predates the V-1 finding that HTTP 504s are chronic and
   load-proportional (15.6% of zone HTTP on 2026-11-17) and
   unrelated to the 429 mechanism. §7 steps 1 and 11 make the
   calc host's 504 share a measured canary outcome; V-2 does not
   claim the redesign fixes them.
6. **Per-script attribution remains impossible** (V-1 §3): all
   canary deltas are read from quiet-window zone aggregates plus
   the operator-read dashboard counter. No per-app invocation
   reduction may be claimed beyond what those two sources support.

## 10. What V-3 still needs before the first production change

- Operator approval for the zone rule creation and for each
  production deploy (per repo rules, deploys go through the
  operator's connector with approval).
- The dashboard counter readings (§7 steps 1 and 11) — only the
  operator can supply these.
- Zone Transform Rules quota + hostname-inventory reconciliation
  (§7 step 2).
- After all 17 apps: make the array the default in `deploy.py`,
  remove the flag, and fix the two stale doc claims the audit
  found (`ARCHITECTURE.md`'s "`run_worker_first` … only for apps
  deployed with prefixes"; the stale CSP note in
  `docs/OPERATIONS.md`) — audit §10 step 6, unchanged.
