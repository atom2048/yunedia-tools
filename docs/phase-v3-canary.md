# Phase V-3 — calc canary record

Started 2026-11-18. Scope: one low-risk app (calc) through staging first,
per docs/phase-v2-design.md. Production is NOT modified by the staging steps.

## Breakthrough: the account billing counter IS API-readable (2026-11-18)

V-1 concluded the billing counter was dashboard-only because the GraphQL
field `workersInvocationsAdaptiveGroups` returned "unknown field". The
correct field is `workersInvocationsAdaptive` (account level, per-script
dimensions). Measured with the existing read-only token:

- 2026-11-17 UTC full day, account total: **189,690** requests — matches
  the Phase S dashboard figure of 189,661 within 0.02%, so this dataset
  is the counter's source (the residual is dataset revision timing).
- 2026-11-16 UTC full day, account total: **114,194** (zone HTTP data
  had suggested no 429s that day; the account counter says the 100k
  limit was in fact crossed on 11-16 as well — zone data cannot see
  this, which is exactly the V-1 correction).
- 2026-11-18 UTC, as of 03:52 UTC (12:52 JST): **26,895** requests
  (26.9% of the 100,000/day free limit; ≈73,100 headroom). Includes the
  UI-4 rollout and E2E #15 from the same morning. calc production alone:
  3,218. Scripts seen today: 39.

Consequence: before/after invocation measurement for V-3/V-4 no longer
needs the dashboard; the operator cross-check remains available at
dash.cloudflare.com → Workers & Pages → Overview → Requests.

429 attribution (for the record, per the 2026-11-18 order): the
2026-11-17 429 / Error 1027 cluster was the Workers **free-plan daily
limit** (account-wide 100,000 requests/day, resets 00:00 UTC), triggered
by our own ship burst. Not WAF, not a per-zone rate limit. Evidence:
docs/phase-v1-findings.md plus the account counter above (189,690 on
11-17, first 429s in the 09:00 UTC hour, cleared exactly at the reset).

## Staging canary — calc, --assets-first (2026-11-18 12:5x JST)

Deploy: `python3 infra/deploy.py --name yunedia-tools-calc --dist
apps/calc/dist --staging --assets-first` → success. Pattern array as
designed: `["/*", "!/_astro/*", "!/ffmpeg/*", "!/favicon.svg",
"!/og.png", "!/robots.txt", "!/sitemap.xml", "!/search-index.json",
"!/speed-payload.bin"]`. CSP generated identically to production
(16 inline script hashes, same policy string).

Baseline (production, Worker-first, before any change): HTML and static
assets alike carry the full header set (per-app CSP + HSTS + nosniff +
X-Frame-Options DENY + Referrer-Policy + Permissions-Policy), because
the Worker runs first for every request.

Staging results (https://yunedia-tools-calc-staging.quest-live.workers.dev):

- Smoke: /, /percentage/, /discount/ — 3/3 PASS (200, CSP + HSTS, marker).
- Assets-first paths (/_astro/*.js, /favicon.svg, /robots.txt,
  /sitemap.xml): 200 with correct content types and **no Worker
  headers** — served directly, Worker not invoked. On workers.dev the
  5 invariant headers are absent because the zone Response Header
  Transform Rule (production step) does not cover workers.dev; this is
  the documented expected delta, not a defect.
- Deliberately unpatterned paths (/sw.js, /manifest.webmanifest):
  Worker-first, full header set incl. CSP — Service Worker delivery
  preserved by design.
- Styled 404 (/nonexistent-page/): 404 with full headers via Worker.
- Invocation-count confirmation via workersInvocationsAdaptive lags
  several minutes; calc-staging showed 2 requests (pre-deploy value)
  immediately after the checks. Re-read before the production canary
  and record the settled number here.

## Production canary preconditions (all confirmed 2026-11-18)

1. Free-tier headroom: measurable via API (above); 26.9% used today.
2. 429 cause: identified with evidence (above; docs/phase-v1-findings.md).
3. Rollback: per-app procedure in docs/phase-v0-baseline.md (redeploy
   the same dist without --assets-first; the transform rule is deleted
   or disabled — both are single reversible operations).

Remaining production steps, in order: create the ONE zone Response
Header Transform Rule (5 invariant headers, Set static, filter = the
41 tools hostnames, live.yunedia.com excluded) → verify production
headers unchanged on a Worker-first app → deploy calc production with
--assets-first → header diff (HTML keeps CSP from Worker; assets get
exactly the 5 invariant headers from the rule, no duplicates) →
production smoke + audit → one-full-UTC-day soak watching the account
counter and calc's 504 share → then roll out app by app, complex apps
(share, ai, video, media) last.

## Production canary — EXECUTED 2026-11-18 (user approval, scoped)

The user approved the production canary on 2026-11-18 with the scope
tightened: the transform rule must match **calc.yunedia.com only**
(`http.host eq "calc.yunedia.com"`), not the 41-hostname filter from
the V-2 design. The rule is extended one hostname at a time as each
app migrates. Pre-change state was snapshotted first
(zone rulesets list: no http_response_headers_transform ruleset
existed; the 5 existing rulesets are Cloudflare managed defaults with
0 rules; production calc headers recorded).

Rule created: ruleset `d4c5fae6b01745efbd650f6778f4baf2`
(http_response_headers_transform, "Yunedia Tools invariant security
headers"), rule `2394d24868ac4ea2bcdc1196021c5d0b`, expression
`http.host eq "calc.yunedia.com"`, action rewrite, Set static for the
5 invariant headers with the exact values from deploy.py
security_headers(). Verified immediately on the still-Worker-first
production: calc HTML and asset responses carried each header exactly
once (Set overrides the Worker's identical values — no duplicates),
and clock.yunedia.com was unchanged.

Pre-deploy counter check (standing rule): account today 26,996
requests (27.0% of the daily free limit).

Deploy: `python3 infra/deploy.py --name yunedia-tools-calc --dist
apps/calc/dist --assets-first` → success, same dist as staging.

Post-deploy verification (production calc.yunedia.com):

- Smoke: /, /percentage/, /ja/percentage/, /ar/ — 4/4 PASS.
- Header matrix (each header counted): HTML / → 200, HSTS/nosniff/
  XFO/Referrer-Policy/Permissions-Policy ×1 each + CSP ×1 (Worker).
  Assets-first paths (/_astro/*.js, /favicon.svg, /robots.txt,
  /sitemap.xml) → 200, the 5 invariant headers ×1 each (from the
  rule), CSP 0 (correct — CSP is a document header). Worker-first
  paths (/sw.js, /manifest.webmanifest) → full set incl. CSP.
  /nonexistent-page/ → 404 with the full set. No duplicates, no
  missing headers anywhere.
- SEO: canonical https://calc.yunedia.com/ present; 25 hreflang
  occurrences on the home page; robots.txt unchanged
  (User-agent: * / Allow: /); sitemap.xml carries 120 <loc> entries.
- Per-PV invocation structure (home page): 1 HTML + 4 referenced
  paths (2 CSS, favicon, manifest) = 5 requests. Before: 5 Worker
  invocations per PV. After: 2 (HTML + manifest; CSS and favicon are
  assets-first). Tool pages reference JS islands as well, so their
  reduction is larger.
- Staging GraphQL reconciliation (settled): calc-staging today = 8
  requests = 2 pre-existing + exactly the 6 Worker-invoking requests
  of the staging verification (3 smoke HTML, sw.js, manifest, 404);
  the 4 assets-first requests did not invoke. This is the measured
  (not header-inferred) confirmation of the mechanism.
- Production E2E #16 (manual dispatch, main 03852c2, run
  https://github.com/atom2048/yunedia-tools/actions/runs/44233846852,
  7m25s): **Success — chromium 187/187, firefox 187/187, webkit 181
  passed + 6 skipped (offline suite, by design), 0 failed.** No HTTP
  errors. This is the fourth consecutive clean full run (#11, #12,
  #15, #16) for the Issue #5 closure branch.
- Production GraphQL (settled, read 13:12 JST): account today 47,253
  (26,996 before the canary work; the increase is E2E #16 across all
  apps plus verification traffic). calc production 3,220 → 4,278
  (+1,058), of which ≈12 are this canary's own post-deploy
  Worker-invoking verification requests (itemized in the work log);
  the remainder is E2E #16's calc page loads across 3 browsers plus
  organic traffic. No 429 or 5xx was observed on calc at any point.

Canary verdict: healthy, reduction mechanism measured on staging
(exact reconciliation) and structurally on production (5 → 2
invocations per home PV; more on tool pages). The staged rollout to
the remaining 16 apps proceeds one app at a time under the same
procedure: extend the transform-rule expression by the app's
hostname(s) → staging deploy --assets-first → smoke → production
deploy → header matrix + smoke → counter watch. Complex apps
(share, ai, video, media) go last.

Rollback (unchanged): redeploy the same dist without --assets-first;
the transform rule can be disabled/deleted independently — with the
Worker-first config it is a no-op because the values are identical.

## Staged rollout log

Procedure per app: staging deploy --assets-first → staging smoke →
extend the transform rule → production deploy --assets-first →
production header matrix + smoke. Complex apps last.

- **calc** — canary, above. DONE 2026-11-18.
- **finance** — DONE 2026-11-18, with one incident, handled per the
  rollback condition: the first attempt updated the rule via the
  per-rule PUT endpoint, which this token rejects (error 10405,
  "Method not allowed for this authentication scheme"), and the
  production deploy ran anyway because the failure was masked by a
  shell pipe. For roughly one minute, finance static assets were
  served assets-first WITHOUT the invariant headers (HTML was never
  affected — the Worker serves it with the full header set). Finance
  was immediately rolled back to Worker-first (verified: asset
  carried HSTS + CSP again), the rule was then extended with the
  whole-ruleset PUT (which works; the rule id became
  477cc0e02b7c40d2804ca8836520d4f9), and the production deploy was
  re-done. Final state verified: HTML full set ×1 each; assets the
  5 invariant headers ×1 each, CSP 0; smoke 2/2 PASS.
  **Procedure correction recorded**: rule updates use the
  whole-ruleset PUT only, and the production deploy is gated on the
  verified success of the rule update (checked via GET), never on a
  piped exit code.
- **study** — DONE 2026-11-18. Staging smoke initially 1/2
  (/flashcards/ transient failure, then 200 ×3 and PASS on re-run).
  Production: one HEAD probe of /flashcards/ returned a transient
  500 in the deploy window (with the 5 invariant headers — note the
  transform rule now adds them to ALL responses for the host, so the
  old "bare 500" signature presents differently), then 5/5 probes
  200 with CSP across multiple edges; smoke 2/2 PASS; sw.js kept the
  full Worker header set.
- **schedule** — DONE 2026-11-18. Clean: staging 2/2, production
  header matrix exact (HTML full set, asset 5-only, styled 404 full
  set), smoke 2/2.
- **map** — DONE 2026-11-18. Clean: staging 2/2, production matrix
  exact, smoke 2/2. (OSM tile reachability is an external-CDN matter,
  unchanged by this migration.)

Rule expression after map: calc, finance, study, schedule, map
(5 hostnames). Remaining: time, notes, qr-text, dev, visual, fun,
sensors, portal, media, video, ai, share.

## Rollout via the transactional migration tool (2026-11-18)

The remaining 12 apps were migrated with
`infra/migrate_assets_first.py`, built for step A2 of the
2026-11-18 GOAL UPDATE: snapshot → diff preview → pre-change save →
whole-ruleset PUT judged by the API envelope → GET re-verification
(expression, header values, rule count, ruleset-version concurrency
guard) → staging deploy + smoke → production deploy → production
header matrix + smoke → automatic rollback to Worker-first on
persistent verification failure → JSON run record in
`infra/migration-runs/`. Re-runs are idempotent no-ops. Two defects
were caught by testing before any production use: CRLF parsing in
the header counter (Python text mode translates CRLF, which made
Worker-first apps look assets-first) and, in operation, the
deploy-propagation transient below.

- **time** — DONE. All 4 hosts verified; sw.js + manifest stayed
  Worker-first.
- **notes** — DONE on the second attempt. First attempt: the first
  production HTML probe returned 500 seconds after the deploy; the
  tool rolled back automatically; the app was healthy Worker-first
  (200 ×3) and the re-run passed fully.
- **qr-text** — DONE. sw.js + manifest intact.
- **dev** — DONE (with --speed-upload preserved).
- **visual** — DONE. sw.js + manifest intact (paint IndexedDB
  restore was verified in UI-4 WS-4 and is unaffected: only the
  delivery of static files changed, HTML still runs the Worker).
- **fun** — DONE.
- **sensors** — DONE. All 8 hosts verified.
- **portal** — DONE. Staging smoke 3/3 (home, category page,
  /workspace), production 2/2.
- **media** — DONE. All 3 hosts verified.
- **video** — DONE on the second attempt. First attempt stopped at
  the STAGING smoke (bare 500 on /, no production change); staging
  was 200 ×3 a minute later and the re-run passed fully.
- **ai** — DONE on the third attempt. Attempt 1: staging smoke 500
  (stopped, no production change). Attempt 2: staging passed,
  production HTML probe 500 → automatic rollback. Attempt 3 (after
  the verification retry window below): passed with tries=1 on every
  probe. Staging with the identical dist was probed 21/21 200 in
  between, and the one asset that failed in attempt 2 is an
  ordinary 25 KB JS file — the failures were the propagation
  transient, not an ai or assets-first defect.
- **share** — DONE. All 4 hosts verified (the tools' pages are
  static; rooms/WebRTC run against the separate live Worker, which
  this migration does not touch).

**Verification retry window (tool change, 2026-11-18)**: after
three rollbacks that all proved to be the deploy-propagation
transient, step 11's 5xx probes retry up to 4 times over ~60 s and
the production smoke up to 3 times; only persistent failure rolls
back. Header mismatches are never retried. This distinguishes the
documented transient (Issue #5) from a real regression without
weakening the rollback condition.

Final state: **all 17 apps assets-first**; the transform rule
(ruleset d4c5fae6, rule 477cc0e0 after the first whole-ruleset PUT)
covers all 40 tool hostnames.
