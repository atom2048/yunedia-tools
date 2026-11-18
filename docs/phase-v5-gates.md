# Phase V-5 — automated quality gates for the delivery configuration

Implemented 2026-11-18, after the Phase V-3 rollout put all 17 apps
on Assets-first delivery. Purpose: detect configuration drift and
usage regressions automatically, at a sampling cost the free quota
absorbs easily.

## Gates

### 1. Delivery-configuration drift (CI + local)

`scripts/check-delivery-config.mjs` — for each of the 17 apps,
samples the primary host:

- HTML carries the full security header set (CSP + 5 invariant).
- One `/_astro` asset carries the 5 invariant headers and **no**
  CSP. Asset WITH CSP = the app silently fell back to Worker-first;
  asset MISSING invariant headers = the zone transform rule lost
  scope. Both are drift and fail the gate.
- `sw.js` / `manifest.webmanifest` (apps that ship them) remain
  Worker-first with CSP — the Service Worker update path breaks
  silently otherwise.
- The styled 404 keeps CSP.

Cost: ~68 requests/run, ~51 of them Worker invocations. Weekly is
negligible. Verified 2026-11-18: **all 17 apps PASS** against
production. Network-level fetch errors and deploy-window 5xx retry
(3 attempts) so transients do not flake the gate; only persistent
mismatches fail it. Duplicate-header exact-once counting stays with
the migration tool's curl-based matrix (fetch() cannot expose
duplicates reliably); this gate checks presence/absence and the two
drift signatures.

CI wiring: add this job to `.github/workflows/audit.yml` (the file
cannot be pushed by the GitHub App — apply via the Web UI, same as
previous workflow updates):

```yaml
  delivery-config:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 24
      - run: node scripts/check-delivery-config.mjs
```

(The script discovers its sample asset from the live HTML, so it
needs no local build and runs from a bare source checkout.)

### 2. Worker usage regression (local weekly cron)

`scripts/check-worker-usage.py` — reads the account billing counter
(GraphQL `workersInvocationsAdaptive`) for yesterday (UTC) and
today: flags yesterday ≥60,000 (WARN) / ≥85,000 (CRITICAL), any
single script >40% of the day (concentration), and today's pace.
The Cloudflare token never enters CI, so this runs in the operator
environment as part of the weekly `yunedia-tools-improvement-check`
cron. Verified 2026-11-18: it reproduces 2026-11-17 as CRITICAL
(189,690 = 190% of the limit, matching the Phase V-1 measurement).

### 3. Existing gates that already cover the rest of the V-5 list

- CSS/JS/WASM 404s and canonical/hreflang/sitemap: the weekly
  `audit.yml` audit job (`audit-production.py`, sampled) and
  link-check job (`check-all-urls.py`, every published URL).
- Real-operation regression: Production E2E (`e2e.yml`), which also
  logs cf-ray on non-200s since the Issue #5 escalation.
- Unintended Assets-first release: any normal `deploy.py` run
  without `--assets-first` reverts an app to Worker-first, which
  gate 1 flags on its next run; deploy procedure now goes through
  `infra/migrate_assets_first.py` for this configuration.

## Remaining wiring (owner actions)

1. Add the `delivery-config` job to `audit.yml` via the Web UI —
   or accept the local weekly run as the gate until then. The
   script is committed and runnable either way.
   **Update (UI-9, 2026-11-19):** do not paste this document's
   standalone snippet any more — the `delivery-config` job is
   job 1 of the single integrated snippet in
   `docs/design/DESIGN_QUALITY_GATES.md` §6, which also adds the
   UI-9 `design-gates` job. Paste that one block instead.
2. The weekly improvement-check cron prompt gains one line: run
   `scripts/check-delivery-config.mjs` and
   `scripts/check-worker-usage.py` and report only failures.
