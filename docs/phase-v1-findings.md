# Phase V-1 Findings — 2026-11-17 429 Outage Root Cause

Investigation date: 2026-11-18 (JST). Read-only: no Cloudflare config
changed, nothing deployed, nothing pushed. Raw query files:
`~/workspace/.tmp/v1/` (`q*.graphql`, `q*.json`, `gql.py`).

Method: Cloudflare GraphQL Analytics API via
`~/workspace/custom-connectors/custom.cloudflare/bin/cf.py`
(`POST /graphql`), account `bcfe08aa0c948734fe28c1b99e977b43`,
zone `yunedia.com` (`96015ab5e625d07d8f2c9c5c88b737e9`). All times UTC
unless marked JST. Datasets used:
`workersZoneInvocationsAdaptiveGroups` (zone Worker invocations),
`httpRequestsAdaptiveGroups` (zone HTTP requests by edge status),
`workersAssetsRequestsAdaptiveGroups` (account-level, under `viewer.accounts`).
Background docs read: `docs/delivery-audit-v.md`,
`docs/e2e-failure-analysis.md`, `docs/quality-gates.md` §3,
`infra/deploy.py`, `docs/operations-cost.md`,
`~/workspace/custom-connectors/custom.cloudflare/CONNECTOR.md`.

## 1. Confirmed root cause

On 2026-11-17 the account hit the Cloudflare Workers Free-plan daily
limit of 100,000 requests/day (account-wide, resetting 00:00 UTC) and
every Worker-first route began returning HTTP 429 / Error 1027. The
trigger was self-inflicted burst traffic during the UI-4 ship
operation: repeated full-site production audits, full-sitemap crawls,
staging smokes, production deploys and three parallel-browser E2E runs
in a single UTC hour. Every request to the 17 tools Workers invoked
the Worker (`run_worker_first: true` in `infra/deploy.py`, unconditional
— the generated module exists only to attach six security headers,
rewrite multi-subdomain prefixes, and (dev only) sink the speed-test
upload), so there was no free Static Assets path for any request, and
once the limit was hit the whole platform went dark at once instead of
degrading. The account has no Workers Paid subscription (re-verified
2026-11-18 01:49 UTC: subscriptions are only `r2_paid` and
`calls_paid`), so the overage produced errors, never a charge.

Evidence for the mechanism, all measured in this investigation:

- First 429s appear in the 2026-11-17 09:00 UTC hour (18:00–19:00 JST),
  103 of them — inside the UI-4 ship window (17:26–19:28 JST).
  Before that hour, zero 429s all day (q7b).
- From the 10:00 UTC hour onward the site is effectively down for
  Worker routes: 200s per hour fall to 14, 43, 12, 4, 196, 3, 18, 2,
  23, 9, 7, 8, 12, 6, while 429s continue every hour (385, 442, 429,
  216, 667, 223, 242, 9,516, 650, 586, 205, 74, 117, 172) through
  23:00 UTC — 14,027 in total (q7b). The 429s are spread evenly over
  all 47 zone hosts (300–600 each; q19), i.e. a platform-wide limit,
  not a per-app or per-URL failure.
- The outage clears exactly at the UTC reset: still 429 at 23:58 UTC
  2026-11-17 (08:58 JST 11-18, operator check), 200 at 00:01 UTC
  2026-11-18 (09:01 JST; quality-gates.md §3 UI-4 row). No 429s at all
  in the 2026-11-18 partial day (28,360 requests to ~01:56 UTC; q12),
  and live curl checks at 02:12 UTC 2026-11-18 return 200 for
  tools.yunedia.com (1.27 s) and clock.yunedia.com (0.57 s).
- Error 1027 is the documented free-plan daily-limit error (Cloudflare
  Workers limits doc, via secondary sources quoting it, consulted
  2026-11-18): "When a Worker exceeds this limit, Cloudflare returns
  Error 1027", and for `run_worker_first` paths the request gets a 429
  "instead of falling back to static asset serving" (Static Assets
  billing doc). The observed behaviour matches exactly.

## 2. Per-day request totals (measured, UTC dates)

### Zone Worker invocations — `workersZoneInvocationsAdaptiveGroups` (q1)

| Date | Requests |
|---|---|
| 2026-11-15 | 12,800 |
| 2026-11-16 | 103,357 |
| 2026-11-17 | 185,613 |
| 2026-11-18 (partial, to 01:49 UTC) | 23,826 |

### Zone HTTP requests by edge status — `httpRequestsAdaptiveGroups` (q6b, q10, q12, q18)

| Date | Total | 200 | 304 | 429 | 404 | 403 | 504 | 500 | Other |
|---|---|---|---|---|---|---|---|---|---|
| 2026-11-15 | 32,535 | 14,934 | 37 | 0 | 5,140 | 719 | 1,344 | 31 | 10,330 |
| 2026-11-16 | 146,675 | 90,719 | 3,601 | 0 | 24,779 | 3,919 | 12,020 | 87 | 11,550 |
| 2026-11-17 | 245,206 | 150,467 | 28,710 | 14,027 | 9,914 | 2,101 | 38,318 | 67 | 1,602 |
| 2026-11-18 (partial, to ~01:56 UTC) | 28,360 | 19,836 | 3,448 | 0 | 857 | 10 | 4,045 | 2 | 162 |

"Other" 11-17 = 499: 709; 307: 460; 301: 379; 204: 22; 302: 17;
308: 10; 401: 3; 405: 2. "Other" 11-16 is dominated by 307: 7,295
and 301: 2,827. "Other" 11-15 is dominated by 307: 5,509 and
301: 3,785.

### Static-asset requests — `workersAssetsRequestsAdaptiveGroups`, account level (q31)

Note: this dataset lives under `viewer.accounts`, not `viewer.zones`
(the zone-level name returns "unknown field"). Phase S's
`docs/operations-cost.md` cites the same dataset name without the
parent; the numbers below are the current re-query.

| Date | Requests |
|---|---|
| 2026-11-15 | 25,703 |
| 2026-11-16 | 155,070 |
| 2026-11-17 | 238,826 |
| 2026-11-18 (partial, to ~02:10 UTC) | 31,044 |

### Hourly shape, 2026-11-17 (q2, q7b)

Zone invocations by hour (UTC; JST = UTC+9): 00:00 18,783; 01:00
20,510; 02:00 21,168; 03:00 996; 04:00 21,772; 05:00 40,845; 06:00
839; 07:00 230; 08:00 501; 09:00 59,969; 10:00–23:00 no rows (zero).
429s by hour: 09:00 103 (first); 10:00 385; 11:00 442; 12:00 429;
13:00 216; 14:00 667; 15:00 223; 16:00 242; 17:00 9,516; 18:00 650;
19:00 586; 20:00 205; 21:00 74; 22:00 117; 23:00 172. Split check:
AM (00:00–11:59) 429s = 930, PM = 13,097 (q29/q30); zone invocations
AM = 185,613, PM = 0 (q27/q28) — the invocation dataset stops
recording once the limit is hit, consistent with it counting
successful invocations only.

Busy-hour context (JST): 00:00–02:00 UTC is 09:00–11:00 JST (UI-1/UI-2
era E2E runs and audits); 04:00–05:00 UTC is 13:00–15:00 JST (UI-3
rollout, E2E #10, audits); 09:00 UTC is 18:00–19:00 JST (UI-4 ship
operation). Quiet hours (03:00, 06:00–08:00 UTC) drop to a few
hundred invocations.

### 2026-11-16 hourly (q3, q11)

Total invocations 103,357; peak hours 09:00 UTC 12,819 and 20:00 UTC
26,454. **Zero 429s all day** despite the zone-invocation estimate
exceeding 100,000 — see §4. 200s 90,719; 504s 12,020; 404s 24,779.

## 3. Per-Worker breakdown — NOT AVAILABLE (blocker)

Per-script invocation attribution could not be obtained with this
token, confirming Phase S (`docs/operations-cost.md`, "Not verified"):

- `workersInvocationsByOwnerAndScriptGroups` (account level) returns
  an empty array for 2026-11-17, with any dimension tried
  (`dimensions{date}` returns `[]`; `scriptName` and `scriptTag` are
  rejected as unknown fields) — q8b/q8c.
- `workersInvocationsAdaptiveGroups` and `workersInvocationsGroups`
  under `viewer.accounts` are rejected as "unknown field" — q4/q26.
- REST `GET /accounts/<id>/workers/usage` returns 404 "No route for
  that URI".

What is known instead is the inventory sharing the pool (REST
`GET /accounts/<id>/workers/scripts`, 2026-11-18): **40 scripts** —
the 17 tools production Workers, their 17 `-staging` twins, plus
`yunedia-tools-live`, `connect-social-standalone` (+ staging),
`yunedia-network` (+ staging), `yunedia-www-redirect`. All 40 draw
from the same account-wide 100,000/day pool. Production tools
scripts were last modified 2026-11-18T00:10–00:14Z (the UI-4
rollout); staging twins 2026-11-17T10:17–10:20Z. No per-script share
can be stated; the delivery audit's assumption that canary deltas be
read from quiet-window zone aggregates (§10) is therefore the only
available method, and it stands.

## 4. The billing counter is NOT the zone invocation total (correction)

The delivery audit (`docs/delivery-audit-v.md` §8) treated zone
Worker invocations as the billed quantity. That assumption is
disproven by the 2026-11-16 evidence: the zone dataset reports
103,357 invocations that day and the HTTP dataset reports **zero
429s** with normal 200s continuing into the late hours (21:00–23:00
UTC: 234, 199, 192 200s). If the billing counter equalled the zone
invocation count, the limit would have been crossed during the 21:00
UTC hour and 429s would have appeared. It did not. Therefore the
billing counter stayed below 100,000 on 11-16 while the zone estimate
read 103,357 — the zone dataset over-counts (or counts a different
set) relative to billing by at least 3.4%.

On 11-17 the same dataset reads 185,613 successful invocations
(hourly rows stop at 09:00 UTC, i.e. it counts successful invocations
only) — 85% above a 100,000 cap that demonstrably bit that day. The
two datasets (invocations vs HTTP status) also fail to reconcile
exactly: zone HTTP total 245,206 vs invocations 185,613 (gap 59,593);
served responses (200+304+404+504+500+204+401+405 = 227,503) exceed
invocations by 41,890. Both datasets are `AdaptiveGroups` (adaptively
sampled estimates, not exact counters), and their values shift between
reads: Phase S recorded 59,616 zone invocations for 11-16 (a
partial-day read — cumulative through the 17:00 UTC hour is 55,740,
through 18:00 is 62,495, so 59,616 fits a ~17:30 UTC read) and 189,661
for 11-17, where this investigation re-reads 103,357 and 185,613
respectively. The 189,661 figure cannot be reproduced now; it was
most plausibly an account-wide (dashboard) reading vs this
investigation's zone-only reading, the 4,048 difference being
non-zone Worker traffic (workers.dev staging, live API,
Connect/Network) — inference, not verified.

Consequence: **no PV/day ceiling can be computed from token-readable
data.** The billing counter itself is exposed only on the Cloudflare
dashboard (operator-only). See §6 for the revised ceiling statement.

## 5. Secondary findings (measured, separate from the 429 cause)

### 5a. HTTP 504s — chronic, load-proportional, unexplained mechanism

504 (gateway timeout) counts: 11-15: 1,344 (4.1% of zone HTTP);
11-16: 12,020 (8.2%); 11-17: 38,318 (15.6%); 11-18 partial: 4,045
(14.3%). In busy hours the 504 rate is ~17% (00:00 UTC 3,965/23,242;
05:00 UTC 8,393/50,147; 09:00 UTC 12,908/74,575) and ~0.5–5% in
quiet hours — it scales with load, not with any URL. By host on
11-17 (q13): study 13,566 (35%), calc 7,379, clock 2,423, timer 2,157,
calendar 1,912, stopwatch 1,476, color 1,343, qr 1,204, text 1,091,
paint 971, dev 873, tools 419, memo 413, ai 367, video 342 (45 hosts).
By path (q15/q16/q22): uniform per-tool counts, ~700–990 per tool page
(e.g. study /flashcards/ 883, /gpa/ 874, /matrix/ 820; time /interval/
984, /age/ 982, /timezone-converter/ 977) — every tool on an app 504s
at roughly the same rate, which rules out a per-page defect. The
504s are HTML page requests, not asset subrequests. This is a
different phenomenon from the E2E transient 500s (Issue #5): only 67
HTTP 500s occurred on 11-17 (33 in the 02:00 UTC hour, 27 in the
05:00 hour). The 504 mechanism is unproven — candidates are edge /
Worker queueing timeouts under burst concurrency, or Static Assets
fetch latency under cold-cache bursts — and it persists after the
UI-4 rollout (14.3% on 11-18 partial). V-2 must measure whether the
run_worker_first change reduces it; it must not be assumed fixed by
the 429 fix.

### 5b. HTTP 404s — scanner probes plus a wrong-host tool-path cluster

404 counts: 11-15: 5,140; 11-16: 24,779; 11-17: 9,914; 11-18 partial:
857. The bulk is a long tail of scanner probes (`/.env*`, `/config.php`,
`phpinfo`, `.git/HEAD`, `wp-*`, 1–22 each; q14/q17b). On top of that,
a real cluster on 11-17: requests for tool paths on a sibling
subdomain of the same app — clock.yunedia.com /interval/ 334,
calendar.yunedia.com /interval/ 311, qr.yunedia.com /compare/ 260,
stopwatch.yunedia.com /age/ 203 (q17b) — which the prefix rewrite
correctly cannot resolve (the tool lives on another subdomain). The
requester is unproven (no user-agent evidence ties it to our
tooling; the pattern is consistent with automated subdomain×path
enumeration). It is not a product defect, but it consumes Worker
invocations (thousands per day), which is why it matters to V-2.

### 5c. HTTP 403s and the 17:00 UTC 429 burst

403 counts: 11-15: 719; 11-16: 3,919 (staging.yunedia.com 1,748,
study 708, calc 348; q20); 11-17: 2,101. Mechanism unexplained — the
tools Workers never return 403. The single largest 429 hour on 11-17
is 17:00 UTC (02:00 JST 11-18): 9,516 429s spread over all 47 hosts.
By user agent (q24b, top 30 of a long tail covering only 349 of
9,516): diverse desktop browser UAs (top Chrome/131: 167,
Chrome/78: 40, Chrome/128: 36; Firefox/Edge/Safari variants behind),
no single search-engine crawler UA, no CI/Python/Playwright UA —
i.e. not our tooling, and not identifiable as one crawler. Most
plausibly a distributed bot/scanner sweep hitting the already-exhausted
limit; the client identity is unproven and does not change the root
cause (the limit was already hit hours earlier).

### 5d. Ray IDs and error logs for 2026-11-17 — NOT retrievable

No GraphQL dataset available to this token exposes a Ray ID or a
per-request error log: `httpRequestsAdaptiveGroups` has no ray
dimension (`clientRequestUserAgent` is unknown; `userAgent` works but
carries no ray); `workersZoneInvocationsAdaptiveGroups` rejects
`errors` in `sum{}`; there is no Logpush/Workers Observability access
on this token. **No Ray ID for the 2026-11-17 429s or the transient
500s (Issue #5) can be recovered from Cloudflare-side data now.**
Mitigation already in place: `tests/e2e/tools-smoke.spec.ts` prints
`cf-ray` / `cf-cache-status` / `server` on any non-200 (added
2026-11-17), so the *next* occurrence will carry a Ray ID. Issue #5's
closure condition (a captured Ray ID checked against Cloudflare data,
or several consecutive clean full runs) is therefore still unmet on
the Ray-ID branch; the E2E #15 green run (main `03852c2`) counts
toward the clean-runs branch.

## 6. PV-ceiling recalculation (revised)

The delivery audit's ceilings (§8) were:

- Today: ≈5,000 PV/day (≈150k PV/month) at S-bound 20 req/PV;
  ≈12,500/day (≈375k/month) at the dist-model 8 req/PV.
- B + C: ≈90,000 PV/day (≈2.7M PV/month) at ≈1.1 req/PV.

Both rest on "zone invocations = billed requests". §4 disproves that
identity, so **both ceilings are withdrawn as billing statements**.
What can be said from measured data:

- Requests per page view cannot be measured from traffic: organic
  traffic is ~0 (Search Console showed 0 impressions on 2026-11-17),
  so there is no organic PV denominator. The dist-derived model
  (≈8 requests per cold page view, ≈1.1 after B + C) stands as an
  estimate only, unchanged by this investigation.
- The platform absorbed a 146,675-HTTP-request day (11-16) with zero
  429s and failed on a 245,206-request day (11-17). The billing
  threshold lies between those two traffic profiles — a loose bound,
  not a PV ceiling, because the profiles differ in composition
  (11-17 carried far more retries and 504s).
- The B + C ≈85% invocation cut (delivery audit §7) is a dist-model
  estimate, also unchanged; its validation requires the V-2 canary to
  be measured against the **dashboard Workers usage counter**
  (operator-only), since no token-readable dataset supplies the
  billing counter. Until that measurement exists, do not publish a
  new PV/day ceiling.

## 7. What V-2 must change (from these findings)

1. Ship Option B + C as designed (delivery audit §5–§6): the
   `run_worker_first` pattern array (Worker-first for HTML/document
   paths only; `/_astro/*`, `/ffmpeg/*`, favicon/og/robots/sitemap/
   search-index/speed-payload bypassed) plus one zone Response Header
   Transform Rule for the five static headers on the 41 tools
   hostnames. The 429 mechanism is confirmed to be "every request
   invokes the Worker", so this is the correct structural fix; the
   per-app CSP stays in the Worker (Option G remains rejected).
2. Take the V-2 baseline from the **dashboard Workers usage counter**,
   not from GraphQL zone invocations. Record the counter before the
   canary and after each app, at comparable traffic; the token-readable
   datasets cannot supply the billing number (see §3).
3. Measure the 504 rate as a canary metric alongside invocation
   counts. If B + C does not reduce the ~15% busy-hour 504 rate, the
   504s have a separate cause (edge/queue behaviour under bursts)
   that needs its own investigation; do not close V-2 on invocation
   counts alone.
4. Keep the rollout/E2E sequencing rule and the pre-verification
   quota check: the 429s were triggered by our own burst traffic
   (E2E × 3 browsers + full-site audits + deploys inside one hour),
   not by organic load. Any future full-site verification must check
   the dashboard counter first.
5. Note for V-2 scope: scanner/probe traffic is material (404s
   10–25k/day, 403s 2–4k/day, plus the 02:00 JST distributed 429
   burst). It consumes invocation budget on Worker-first routes.
   Handling it (edge rules, bot handling) is outside V-2's
   run_worker_first change but should be recorded as a follow-up,
   not silently absorbed.
6. Per-script attribution stays unavailable; canary deltas must be
   read from quiet-window zone aggregates, as delivery-audit §10
   already plans. Do not claim per-app invocation reductions that
   the data cannot support.

## 8. Confirmed vs inferred

Confirmed (measured in this investigation, source query cited):

- No Workers Paid subscription; subscriptions are `r2_paid` +
  `calls_paid` only (REST `/accounts/<id>/subscriptions`).
- 40 Workers scripts share the account pool; production tools scripts
  re-deployed 2026-11-18T00:10–00:14Z (REST scripts list).
- Zone invocations per day (§2, q1); HTTP status totals per day
  (§2, q6b/q10/q12/q18); asset requests per day (§2, q31).
- First 429s in the 09:00 UTC hour 11-17; sustained 429s until the
  00:00 UTC reset; zero 429s on 11-16 and on 11-18 partial (q7b/q11/q12).
- Per-script invocation data unavailable via this token (q4/q8b/q8c/q26,
  REST 404).
- Ray IDs not retrievable from any token-readable dataset (§5d).
- Production healthy at 2026-11-18 02:12 UTC (curl 200, tools + clock).
- 504s chronic and load-proportional (§5a); 404 scanner + wrong-host
  cluster (§5b); 403s unexplained (§5c).

Inferred (best explanation, flagged as such — do not cite as fact):

- Phase S's 59,616 for 11-16 was a partial-day read (~17:30 UTC);
  the 189,661 figure for 11-17 was most plausibly account-wide vs
  this investigation's zone-only 185,613 (difference 4,048 = non-zone
  Worker traffic).
- The zone invocation dataset over-counts relative to the billing
  counter (proven to over-count by ≥3.4% on 11-16; the 11-17 gap is
  larger and its exact size is unmeasurable from token data).
  Adaptive sampling is the likely mechanism; not proven.
- The 17:00 UTC 429 burst (9,516) was most plausibly a distributed
  bot/scanner sweep; client identity unproven.
- The wrong-host 404 cluster is consistent with automated
  subdomain×path enumeration; mechanism unproven.
- The 504 mechanism (edge/Worker queueing under burst concurrency)
  is a hypothesis; unproven.

## 9. Query log

All queries via `cf.py POST /graphql`; raw files in
`~/workspace/.tmp/v1/`.

| ID | Dataset / purpose | Result |
|---|---|---|
| q1 | `workersZoneInvocationsAdaptiveGroups`, zone, per day 11-15→11-18 | §2 table |
| q2/q3 | same, per hour 11-17 / 11-16 | §2 hourly |
| q4 | `workersInvocationsAdaptiveGroups`, account | unknown field |
| q5 | `workersAssetsRequestsAdaptiveGroups`, zone | unknown field |
| q6b/q7b | `httpRequestsAdaptiveGroups`, 11-17 by status / by status×hour | §2, §5 |
| q8b | `workersInvocationsByOwnerAndScriptGroups`, account, by date | `[]` |
| q8c | same, by `scriptTag` | unknown field `scriptTag` |
| q9 | `workersInvocationsAdaptive`, zone | unknown field |
| q10/q11 | HTTP by status / status×hour, 11-16 | §2 |
| q12 | HTTP by status, 11-18 partial | §2 |
| q13 | 504s by host, 11-17 | §5a |
| q14 | 404s by path, 11-17 | §5b |
| q15/q16 | 504s by path / on study host, 11-17 | §5a |
| q17b | 404s by host+path (limit 500), 11-17 | §5b |
| q18 | HTTP by status, 11-15 | §2 |
| q19 | 429s by host, 11-17 | §1 |
| q20 | 403s by host, 11-16 | §5c |
| q21 | 200s on tools host by path, 11-17 | sampling sanity check |
| q22 | 504s on study /flashcards/ by hour, 11-17 | §5a |
| q23 | 307s by path, 11-15 | not pursued (redirect mix) |
| q24b | 429s at 17:00 UTC by `userAgent`, 11-17 | §5c |
| q26 | `workersInvocationsGroups`, account | unknown field |
| q27/q28 | zone invocations, 11-17 AM / PM split | §2 (AM 185,613; PM none) |
| q29/q30 | HTTP by status, 11-17 AM / PM split | §2 (AM 429s 930; PM 13,097) |
| q31 | `workersAssetsRequestsAdaptiveGroups`, account, per day | §2 table |
| REST | `/accounts/<id>/subscriptions` | `r2_paid`, `calls_paid` only |
| REST | `/accounts/<id>/workers/scripts` | 40 scripts (§3) |
| REST | `/accounts/<id>/workers/usage` | 404, no such route |
