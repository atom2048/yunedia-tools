# Yunedia Tools — Operations Runbook

Last updated: 2026-11-17. Owner: the site operator (Mottie). This document is
the day-to-day reference for running, checking and rolling back the platform.

## Architecture in one paragraph

Seventeen Astro apps in a pnpm monorepo are deployed as Cloudflare Workers with
Static Assets (Direct Upload API, see `infra/deploy.py`). Multi-subdomain apps
(portal/time/notes/qr-text/dev/media/visual/fun/sensors/share) route hosts in
a generated worker module. One hand-written worker, `yunedia-tools-live`
(`infra/live-worker.js`), serves the Phase 6 APIs on live.yunedia.com with
Durable Objects (schedule events, realtime rooms, daily creation guard) and
the `/api/region` advertising gate. The Tool Registry
(`packages/tool-registry`) is the single source of truth for tools, statuses
and SEO data; `docs/IMPLEMENTATION_STATUS.md` is generated from it by
`scripts/gen-status.mjs` — never edit it by hand.

## Routine checks

- Weekly automated audit (GitHub Actions, `.github/workflows/audit.yml`):
  fetches every published sitemap, checks every English URL plus locale
  samples for HTTP 200, title, canonical and hreflang, runs typecheck, unit
  tests and a dependency audit, and opens/updates a `production-audit` issue
  on failure. Note (2026-11-17): the repository is on GitHub and the
  workflows are registered, but the corrected workflow files still await
  the operator's replacement via the GitHub web UI — no green run exists
  yet, so until then this audit is run locally
  (`scripts/improvement-check.mjs`).
- Manual audit at any time: `python3 scripts/audit-production.py`
  (writes `/tmp/prod-audit.json`).
- Search Console (domain property `yunedia.com`) and Bing Webmaster Tools
  hold the 18 submitted sitemaps (as of 2026-11-17). "Discovered pages" in those consoles is
  NOT the indexed count; indexing data appears only after Google/Bing
  process the properties (days).

## Deploy

```bash
pnpm -r build                      # build every app
python3 infra/deploy.py --name yunedia-tools-<app> --dist apps/<app>/dist [--prefixes a,b,c] [--speed-upload]
python3 infra/deploy-live.py       # live worker (Phase 6 APIs + region gate)
```

Staging first (mandatory for app code; skippable only for docs-only
changes). `--staging` deploys the same dist to a separate script
`yunedia-tools-<app>-staging` and enables only its workers.dev
subdomain — no custom domain is attached and the production script
is not modified:

```bash
python3 infra/deploy.py --staging --name yunedia-tools-<app> --dist apps/<app>/dist [--prefixes a,b,c] [--speed-upload]
# prints: STAGING URL: https://yunedia-tools-<app>-staging.<account>.workers.dev/
node scripts/smoke-staging.mjs https://yunedia-tools-<app>-staging.<account>.workers.dev/ / <key paths...>
```

The smoke script asserts HTTP 200, the per-app CSP header, HSTS and
an expected body marker (default `<html`, override with `--marker`)
for each path, and exits non-zero on any failure. Only after it
passes, run the production deploy (same command without
`--staging`), then the production audit
(`python3 scripts/audit-production.py`), then record the deploy in
`docs/quality-gates.md` §3. The same smoke script also works
against a production origin after promotion.

Multi-subdomain prefix sets: time=clock,timer,stopwatch,calendar;
notes=memo,list,count; qr-text=qr,text,translate; dev=speed,seo (+
--speed-upload); media=pdf,image,closet; visual=color,paint;
fun=random,games,fortune; sensors=audio,sound,compass,measure,steps,score,
vision,health; share=file,chat,camera,location. Portal, calc, study,
finance, ai, schedule and map take no prefixes.

Custom Domains are attached per hostname to the app's worker; the full list
is visible in the Cloudflare API (`GET /zones/<zone>/workers/domains`).

Before deploying, every gate in `docs/quality-gates.md` must pass and
no release blocker may apply; after deploying, the deploy is recorded
in that file's deploy log (§3) in the same session.

## Rollback

Workers keep previous versions. To roll an app back:

1. Cloudflare dashboard → Workers & Pages → `yunedia-tools-<app>` →
   Deployments → choose the previous version → Rollback. (The API token used
   by `infra/deploy.py` can also list versions:
   `GET /accounts/<account>/workers/scripts/<name>/versions`.)
2. Or redeploy the previous git commit's build:
   `git checkout <previous-commit> && pnpm -r build && python3 infra/deploy.py ...`
   then return to the main branch.
3. The live worker rolls back the same way. Deleting the live worker removes
   ALL Phase 6 server state (schedule events and rooms) — treat as a last
   resort kill switch.
4. DNS changes (e.g. the Search Console TXT record) are individual records in
   the yunedia.com zone; delete or edit the single record to revert. Never
   delete the google-site-verification TXT record while the Search Console
   property is in use.

## Advertising (AdSense)

Ads stay OFF until the operator completes AdSense signup and approval.
Enabling is a build-time switch, deliberately:

1. Set `PUBLIC_ADS_ENABLED=true` and
   `PUBLIC_ADSENSE_PUBLISHER_ID=ca-pub-<real id>` in the build environment.
2. Rebuild and redeploy the apps (`pnpm -r build` + deploy each app).
3. Place `ads.txt` at the domain root (see `docs/ADSENSE.md`).

Even when enabled, the AdSlot loader asks `live.yunedia.com/api/region`
first and loads no ad code for EEA/UK/CH visitors or when the region cannot
be determined. Tools flagged `ads: false` in the registry (sensitive data,
full-screen, recording, location/camera) never render a slot.

## Limits and cost guardrails

- All serving is on Cloudflare's free allowances (Workers Static Assets,
  Durable Objects free tier). The live worker enforces daily creation caps
  (schedule 2,000/day, rooms 5,000/day) and per-room TTLs so state cannot
  grow unboundedly; DO storage auto-expires via alarms.
- No paid external APIs are used. Model files load from public CDNs
  (Hugging Face / jsDelivr / IMG.LY) at visitor cost, not operator cost.
- Current operating cost: **¥0/month — verified with evidence on
  2026-11-17** (Phase S; per-resource table, measured usage, and the
  remaining gaps in `docs/operations-cost.md`). The mechanism is
  structural: the account holds no Workers Paid subscription, so
  exceeding a free allowance produces request errors rather than
  charges, and Tools holds no D1 database, R2 bucket, or KV
  namespace. The binding constraint is the account-wide 100,000
  Worker requests/day free allowance — every app worker deploys with
  `run_worker_first: true`, so asset requests count toward it (peak
  measured day: 59,616 on 2026-11-16, driven by our own full-site
  audits). Domain registration for yunedia.com aside, which predates
  this project.

## User preferences (language / theme)

- The only cross-subdomain state is a first-party cookie named
  `yunedia-tools-prefs`, written by the shared BaseLayout script only when
  the visitor explicitly picks a language or a theme. Value: JSON
  `{v:1, lang, theme}` where theme is `light` | `dark` | `system`.
  Attributes: `Domain=.yunedia.com` (production hosts only), `Path=/`,
  `Max-Age=31536000` (1 year), `SameSite=Lax`, `Secure` on https. It is
  never used for tracking or advertising, and the name is namespaced so it
  cannot collide with Yunedia Network / Connect cookies.
- Theme: the BaseLayout head script reads the cookie before first paint
  and sets `data-theme` (effective) and `data-theme-mode` (chosen) on
  `<html>`; System mode follows `matchMedia` live. No FOUC by design; the
  script is inline because static delivery has no earlier hook (the
  per-app CSP generated by `infra/deploy.py` hashes these inline
  scripts into script-src — since Phase Q3 there is no
  'unsafe-inline' and no uniform policy; never edit a page's inline
  script without redeploying through deploy.py so its hash lands).
- Language: cross-tool links are generated with the page locale
  (`toolUrl(tool, locale)`), and the BaseLayout script additionally
  rewrites same-platform navigation links to the saved language. Pages
  themselves never redirect: an explicitly opened locale URL always wins.
  Capability URLs (`/view/…`, `/e/…` share links) are never rewritten.
- Client API: `window.YunediaPrefs.get() / setLang(locale) /
  setTheme(mode)`. Reset = clear the cookie (or the browser's cookies).
- Regression coverage: `tests/e2e/prefs.spec.ts` (Playwright, production
  URLs, Chromium/Firefox/WebKit/mobile) runs in the weekly audit workflow
  and via `pnpm test:e2e`. The static production audit also checks each
  sampled page's own stylesheet loads from its own origin.

## E2E test suite (Playwright)

All specs live in `tests/e2e/` and run against the production URLs on
purpose — the behaviors under test (cross-subdomain cookies, service
workers, IndexedDB state) only exist on the real domains. Per browser
project (Chromium / Firefox / WebKit / mobile) the suite is:

- `prefs.spec.ts` (7 tests): language/theme persistence across
  subdomains, the settings cookie's scope, asset loading per app.
- `state.spec.ts` (4 tests): working-state persistence (stopwatch,
  JSON input, paint canvas, memo) across reloads and language switches.
- `tools-smoke.spec.ts` (140 tests, data-driven): one test per DEPLOYED
  tool from `apps/portal/public/search-index.json` — canonical URL
  answers 200, H1 renders, zero uncaught page errors. The 4 BLOCKED
  tools are in the index but filtered out by status. New tools gain a
  smoke test automatically when the index is regenerated.
- `functional.spec.ts` (20 tests): deep interaction for key tools —
  calculator arithmetic, unit conversion, JSON format/error, QR
  generation, timer preset start, a full flashcards
  create/review/grade flow, plus text counter, password generator,
  document scan, stopwatch, pomodoro, base64, URL encode, hash, UUID,
  contrast checker, health calculators, split bill, markdown preview
  and data convert.
- `offline.spec.ts` (6 tests): the six service-worker apps (clock,
  calc, text, memo, flashcards, paint) loaded online, then reloaded with
  `context.setOffline(true)` and required to render from cache. This
  describe allows 120s per test (several full loads); WebKit is
  skipped because Playwright cannot emulate offline there.

When things run: `.github/workflows/e2e.yml` runs the whole suite on
push to main when tests, the shared UI/state packages, or the config
change (Chromium/Firefox/WebKit matrix; the mobile project is covered
by local/manual runs), and on manual dispatch. The weekly
`audit.yml` additionally runs the browser matrix as part of the
recurring audit. Failures open or update a `production-audit` issue.
Writing a test is not verification — a green run of this workflow is.

## Incident pointers

- A subdomain serves a 404 page for everything: check the Custom Domain is
  attached to the right worker and that the app's dist was deployed with the
  right `--prefixes`.
- Sitemap 404 on a subdomain of a multi-subdomain app: the host-routing
  worker exempts `/sitemap.xml` and `/robots.txt` from prefix mapping; if a
  redeploy used an old `infra/deploy.py`, redeploy with the current one.
- Phase 6 rooms/schedule failing: check `yunedia-tools-live` is deployed and
  live.yunedia.com answers `yunedia-tools-live` on `/`.

## CI workflows

Three workflows under `.github/workflows/` divide verification by
trigger. None of them deploys: production deploys run through the
operator's Cloudflare connector (`infra/deploy.py`) with operator
approval, not GitHub secrets.

- `ci.yml` — on every pull request and every push to `main`. The
  `verify` job installs with `--frozen-lockfile`, regenerates the dev
  app's speed-test payload (exactly 5,242,880 bytes), then runs
  `pnpm -r typecheck`, `pnpm -r test`, and `pnpm -r build`. It proves
  the committed sources alone reproduce a clean typecheck, a passing
  unit-test suite, and a full 17-app build. The `lint` job runs the
  root `pnpm lint`; it has no continue-on-error, so a missing or
  failing lint script fails the check honestly.
- `e2e.yml` — on push to `main` when the Playwright suite, the shared
  UI/state packages, or the config change, and on manual dispatch.
  Runs the full suite against the live production URLs on Chromium,
  Firefox, and WebKit. It proves real browser behavior (rendering,
  input, cross-subdomain persistence, offline) — a green run of this
  workflow, not the existence of the test files, is the verification.
- `audit.yml` — weekly (Mondays 03:17 UTC) and on manual dispatch.
  Audits the deployed platform itself: a sampled page audit
  (`scripts/audit-production.py`), a status check of every published
  URL (`scripts/check-all-urls.py`), the performance budgets
  (`scripts/check-perf-budget.py`), dependency audit, and the browser
  matrix. It proves the live platform still matches what CI built.
  Failures open or update a `production-audit` issue.

## Continuous improvement loop

The checks above feed a standing loop rather than one-off audits:

1. **Weekly audit** — `.github/workflows/audit.yml` (Mondays 03:17 UTC,
   also on manual dispatch) audits the deployed platform: the sampled
   page audit (`scripts/audit-production.py`), a status check of every
   published URL (`scripts/check-all-urls.py`), the performance budgets
   (`scripts/check-perf-budget.py`), a dependency audit, and the
   Playwright browser matrix. Any failure opens or updates a
   `production-audit` issue; that issue is the work queue for the next
   fix, and a failing check is treated as a defect to fix, not a
   threshold to relax. (Registered on GitHub; awaiting the operator's
   workflow-file replacement before its first green run — see the CI
   workflows section.)
2. **Health page regeneration** — the public status page
   (https://tools.yunedia.com/status/) renders
   `apps/portal/src/data/health.json`, which `scripts/gen-health.mjs`
   regenerates from the tool registry, the sitemap rules,
   `docs/BLOCKED.md` and the performance budgets. The generator runs
   automatically as the portal's `prebuild`, so every portal build —
   and therefore every portal deploy — republishes fresh counts. The
   page shows the generation time and source revision, so a stale
   deployment is visible at a glance.
3. **Operator's recurring checks** — between audits, the operator
   rechecks Search Console and Bing Webmaster Tools (indexing data
   appears only after Google/Bing finish processing the properties)
   and reviews the BLOCKED tools in `docs/BLOCKED.md`: each entry
   states the unblock condition (a licensed data source, an API key
   registered in the operator's name), and when a condition is met the
   tool leaves BLOCKED and enters the normal implementation flow.
4. **Local improvement check** — `node scripts/improvement-check.mjs`
   runs the same verifications on demand (unit tests, typecheck, lint,
   i18n audit, Tool Contract drift check, performance budgets,
   production audit, search-quality measurement) and writes a dated
   triage report to `docs/improvement-reports/`, with deltas against
   the previous report and a "needs human decision" section. It is
   report-and-prepare only (see the forbidden list below); run it
   after any significant change, or weekly alongside the audit.

### Forbidden automation

No automated process — including the improvement loop above and any
future scheduler — may do the following without the operator's
explicit, per-action approval:

- deploy or roll back any Worker, or change DNS records;
- change authentication, account, billing or payment settings, or
  subscribe to any paid plan;
- change security policy: CSP/header generation in `infra/deploy.py`,
  the live worker's rate limits and caps, secrets, or API tokens;
- migrate, delete or rewrite user data or production state;
- enable advertising (AdSense stays off until a real Publisher ID
  exists — see `docs/ADSENSE.md`);
- commit or push code on the operator's behalf.

Automation may only *check and report*: run read-only verifications,
write reports under `docs/`, and prepare changes for the operator to
approve.
