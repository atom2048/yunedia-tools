# Yunedia Tools — Architecture

How the platform is actually built and served. Operational procedures
(deploy, rollback, incident pointers) live in `docs/OPERATIONS.md`;
decisions and their rationale in `docs/adr/`; the sharing tools' threat
model in `docs/PHASE6_SAFETY.md`. Contributor rules are in `AGENTS.md`.

## Overview

Yunedia Tools is a free web-tools platform: 124 tools published on
subdomains of `yunedia.com` in 12 locales (about 2,940 published URLs).
Everything is static-first and browser-local unless a tool explicitly
needs the one live worker described below.

The system is **registry-driven**. `packages/tool-registry` is the single
source of truth: one typed entry per tool (id, category, subdomain,
canonical path, localized name/description, runtime kind, storage kind,
data class, permissions, ads flag, status, search keywords). Generated
from it: portal listings and tool-detail pages, related-tool links,
every app's sitemap, the portal search index
(`apps/portal/public/search-index.json`), the recents map
(`packages/ui/src/recents-map.ts`), and `docs/IMPLEMENTATION_STATUS.md`.
If a fact about a tool exists in two places, the registry wins.

Stack (ADR-001): TypeScript strict, Astro with static output, React
islands, Tailwind CSS v4, pnpm workspace + Turborepo. Pure logic lives
in `packages/core-*` so it can be unit-tested with Vitest and reused
outside the UI.

## Monorepo layout

```
apps/       17 Astro apps (build units; see the table below)
packages/   tool-registry, i18n, ui, state,
            core-time, core-text, core-math, core-color,
            core-dev, core-study
infra/      deploy.py (static apps), deploy-live.py + live-worker.js
scripts/    generators (gen-status, gen-search-index, gen-recents-map,
            gen-locale-pages) and production audits (audit-production,
            check-all-urls, check-perf-budget)
tests/e2e/  Playwright suite, run against production URLs
docs/       ADRs, OPERATIONS.md, PHASE6_SAFETY.md, BLOCKED.md,
            PERFORMANCE.md, ADSENSE.md, per-tool specs in docs/tools/
```

## Apps and subdomains

One app can serve several subdomains (ADR-002). Inside an app, page
paths are the tool paths; the subdomain root is that subdomain's
representative tool.

| App | Subdomains |
|---|---|
| portal | tools (portal, search, workspace, legal pages) |
| time | clock, timer, stopwatch, calendar |
| notes | memo, list, count |
| qr-text | qr, text, translate |
| dev | speed, seo |
| media | pdf, image, closet |
| visual | color, paint |
| fun | random, games, fortune |
| sensors | audio, sound, compass, measure, steps, score, vision, health |
| share | file, chat, camera, location |
| video | video |
| calc, study, finance, ai, schedule, map | one subdomain each, same name |

## Request routing

Apps are deployed as Cloudflare Workers with Static Assets
(ADR-003). `infra/deploy.py` generates a small host-routing module per
app and uploads it with the assets:

- On a `*.yunedia.com` host, the module reads the first DNS label. For
  a multi-subdomain app it rewrites the request path to
  `/<subdomain><path>` before fetching from the ASSETS binding, because
  the build output stores each subdomain's pages under that prefix.
- `/sitemap.xml`, `/robots.txt`, `/sw.js` and `/manifest.webmanifest`
  are app-root files shared by all of the app's subdomains and are
  served **without** the prefix.
- If the prefixed fetch returns 404, the module retries the original
  unprefixed request, so shared build assets (`/_astro/*`, favicons,
  public files) resolve from the app root.
- The dev app additionally intercepts `POST /__speed-upload` (a body
  sink for the speed test; nothing stored or logged) with `--speed-upload`.

Canonical URLs end with a trailing slash. The assets config uses
`html_handling: "auto-trailing-slash"`, and every URL builder
(`localePath` in `@yunedia/i18n`, `toolUrl` in the registry) emits the
slashed form directly, so links, canonical tags, hreflang alternates
and sitemaps point at the final URL instead of a redirect.
`not_found_handling: "404-page"` serves each app's static 404.
`run_worker_first` is enabled for every app (deploy.py sets it
unconditionally): the generated Worker injects the per-app security
headers on every response, so even single-subdomain apps run it for
asset requests too. Reducing that is Phase V work — see
`docs/delivery-audit-v.md` for the audit and the planned
pattern-array design.

There is no separate staging build: the same Worker script serves both
its `*.workers.dev` staging URL and the production Custom Domains,
which are attached per hostname to that script.

## Pages and i18n

English is the default locale and lives at the root path; the other 11
locales (ja, es, fr, de, pt-BR, ko, zh-Hans, zh-Hant, hi, ar, id) use a
`/<locale>/` prefix. `releasedLocales` in `@yunedia/i18n` gates which
locales appear in hreflang and sitemaps. Per-locale page wrappers are
committed source: `ja` wrappers are hand-maintained and
`gen-locale-pages.mjs` mirrors them for the other ten.

`packages/ui/src/BaseLayout.astro` is the shared page frame: it emits
title/description, canonical, hreflang + x-default, the header
(brand, All tools / Workspace / search, language and theme menus), the
pre-paint preferences script, and the body script that applies saved
preferences and rewrites same-platform links to the saved language.
`ToolShell.astro` wraps individual tool pages (name, description,
how-to/notes/FAQ slots, related tools, ad slot). An explicitly opened
locale URL always wins: pages never force-redirect to the saved
language, and capability URLs (`/view/…`, `/e/…` share links) are never
rewritten.

## The live worker

`yunedia-tools-live` (`infra/live-worker.js`, deployed by
`infra/deploy-live.py`) is a hand-written Worker on
**live.yunedia.com** — an infrastructure host, not a tool page. It is
the only server-side state in the platform, held in Durable Objects
with SQLite storage:

- `ScheduleEvent` — one object per schedule event (create, read,
  respond; data deleted by a DO alarm at expiry).
- `Room` — one object per realtime room: WebRTC signaling relay for
  file/camera/location sharing and the chat relay. Chat is relayed in
  plaintext and is **not** end-to-end encrypted; this is disclosed on
  the page. File bytes move peer-to-peer and never reach the server.
- `Guard` — singleton per-UTC-day creation counters that bound abuse
  (schedule 2,000/day, rooms 5,000/day).

Routes: `POST /api/schedule`, `GET /api/schedule/<id>`,
`POST /api/schedule/<id>/respond`, `POST /api/rooms`,
`GET /ws/room/<code>` (WebSocket upgrade), and `GET /api/region`.
CORS and WebSocket origin checks accept only `https://*.yunedia.com`
and the project's workers.dev staging origins. Per-tool limits, TTLs
and the full threat model live in `docs/PHASE6_SAFETY.md` — consult it
before changing any limit. The worker never logs message contents,
file data, SDP/ICE payloads or location data.

`GET /api/region` returns `{country, adsAllowed}` from Cloudflare edge
data (`Cache-Control: private, no-store`). `adsAllowed` is false for
the EEA-27, Iceland, Liechtenstein, Norway, the UK and Switzerland —
the regions where ads would require a consent flow this site does not
have.

## Client platform pieces

- **@yunedia/state** (`packages/state`): on-device working-state
  persistence. Versioned envelopes under `yt-state:<tool>:<name>` keys
  on localStorage/sessionStorage, plus an IndexedDB blob store
  (`yunedia-tools-state`). Corrupt or stale entries are dropped and the
  caller's fallback is used; quota failures prune old entries, then
  degrade to memory. `guardUnsaved()` provides the beforeunload warning
  for tools whose work cannot be saved (file tools). React binding:
  `usePersistentState` in `packages/state/src/react.ts`.
- **Preferences cookie** `yunedia-tools-prefs`: JSON `{v:1, lang,
  theme}` (theme: light | dark | system), `Domain=.yunedia.com`,
  one-year Max-Age, written only on an explicit user choice. The
  BaseLayout head script applies it before first paint (legacy
  per-origin `localStorage["yt-theme"]` is only a fallback). Public
  API: `window.YunediaPrefs.get() / setLang(l) / setTheme(mode)`.
  Details: `docs/OPERATIONS.md`, “User preferences”.
- **Recents cookie** `yunedia-tools-recents`: the last 8 tool ids,
  newest first, 30 days, recorded by the BaseLayout click handler via
  the generated recents map. Ids only — no input or personal data.
  Read by the portal home and the command palette.
- **Handoff fragments** (`packages/ui/src/handoff.ts`): cross-tool
  text transfer as `#h=<base64url(UTF-8)>`, capped at 8,000
  characters. Fragments are never sent to a server; the receiver reads
  once and clears the fragment with `history.replaceState`. Over-limit
  sends are refused visibly, never truncated. Never used for secrets.
- **Service workers**: apps time, calc, qr-text and notes ship
  `public/sw.js` + `public/manifest.webmanifest` and opt in via
  BaseLayout's `offline` prop. Cache name `yt-offline-v1`; HTML
  navigations are network-first with cache fallback, `/_astro/` assets
  cache-first; non-GET and cross-origin requests are never intercepted.
- **AdSlot** (`packages/ui/src/AdSlot.astro`): renders nothing unless
  all of these hold — the registry `ads` flag for the tool is true,
  the build env has `PUBLIC_ADS_ENABLED=true`, a real
  `PUBLIC_ADSENSE_PUBLISHER_ID` (`ca-pub-…`) is configured, and the
  loader's `/api/region` check returns `adsAllowed: true`. Any failure
  or timeout means no ad code is loaded (fail-closed). Until AdSense
  approval exists, ads are disabled platform-wide.

## Deployment

`infra/deploy.py` performs the Workers Static Assets Direct Upload
flow: build a manifest of `sha256(base64(content) + extension)[:32]`
hashes, open an assets-upload session, upload the buckets, then PUT
the script with the completion JWT, the ASSETS binding and the
generated routing module, and enable the workers.dev subdomain. The
API token is never read by the script — requests carry a surrogate
placed by the Cloudflare connector; upload JWTs exist in memory only.
The live worker is deployed separately by `infra/deploy-live.py`
(its v1 SQLite-class migration is applied once; on error 10074 it
retries without the migrations field).

Rollback is a Worker previous-version rollback or a redeploy of a
previous commit; see `docs/OPERATIONS.md`.

## Invariants

- The pre-existing Yunedia Network and Connect Workers, D1 databases,
  R2 buckets and DNS records are not part of this repository and must
  never be modified or reused. The one DNS record this project added
  is the `google-site-verification` TXT record for Search Console —
  do not delete it while that property is in use.
- Operating cost is ¥0/month: everything runs on Cloudflare free
  allowances, and no paid external API is used. AI model files load
  from public CDNs at visitor cost, not operator cost.
- No secrets in the repository: no API tokens, no Publisher IDs, no
  credentials. Secrets reach Cloudflare only through the connector's
  secure flow.
- User input is processed in the browser by default. The only data
  that leaves the device is what a sharing tool explicitly relays
  (see `docs/PHASE6_SAFETY.md`) and what the visitor explicitly saves
  on-device.
