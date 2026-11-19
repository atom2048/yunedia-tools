# Growth baseline — Yunedia Tools 6.0, Phase G0 (2026-11-19)

The pre-6.0 baseline: what the production state is after the final
5.0-era change (the decorative-accent rollout), and which growth
numbers actually exist today. Measured 2026-11-19 (JST) from the
sources named next to each figure.

Reading rule used throughout: a metric that could not be obtained is
recorded as **未取得 (not obtained)** with the reason and the owner
action that unblocks it. 未取得 is never written as 0, and a dated
historical reading is never presented as a current value.

## 1. Precondition — decorative-accent rollout, confirmed

The accent-removal production rollout was executed by the scheduled
job `yunedia-tools-accent-rollout` (runonce, fired 2026-11-19 09:05
JST, run `94b4ee46`). Confirmed from the deploy log
(`docs/quality-gates.md` §3, accents-worktree commits `5f7f20b` /
`0ef6a88`, synced to GitHub; GitHub main read as `7482e80` during
this check) and from independent fetches in this session:

- **Deploys**: all 17 apps rolled out 2026-11-19 00:08–00:12 UTC,
  staging-first, `--assets-first` on all 17 (dev also
  `--speed-upload`). Staging smoke re-run before the rollout 38/38
  PASS; production smoke after it 38/38 PASS, first pass, no
  bare-500 transient this time. No rollback.
- **Purple line gone from production**: independent fetch in this
  session (2026-11-19 ~09:42 JST) — `https://tools.yunedia.com/`
  HTML (HTTP 200) contains **0** occurrences of `yt-hero-accent`;
  the served stylesheet (`/_astro/about.B-_zaNAY.css`, HTTP 200)
  contains **0**; `https://clock.yunedia.com/` HTML contains **0**.
  The deploy log's own control check agrees: production served 1
  occurrence before the rollout, 0 after (HTML and served CSS).
- **Post-rollout production audit** (run by the rollout job,
  recorded in the deploy log): sampled audit **539 pages,
  0 problems**; `check-all-urls.py` **3,588 / 3,588** direct 200;
  performance budgets all PASS (portal home HTML 113,786 B of the
  150,000 B budget); `check-delivery-config.mjs` **17/17** apps
  match the Assets-first design.
- **Security headers** (independent fetch, this session):
  Content-Security-Policy, Strict-Transport-Security,
  Referrer-Policy and X-Frame-Options all present on
  `tools.yunedia.com`.
- **Production E2E**:
  - Run **#21** — push-triggered by `b7dc0578`
    (https://github.com/atom2048/yunedia-tools/actions/runs/44353291955,
    2026-11-19 01:58 JST) — tested the **pre-rollout** production
    and passed: chromium 187/187, firefox 187/187, webkit 180
    passed + 1 flaky (`random-number loads cleanly`, first attempt
    "Connection reset by peer" on `random.yunedia.com`, passed on
    retry) + 6 skipped (offline specs, WebKit by design),
    0 failures.
  - The **post-rollout** run (manual `workflow_dispatch` on the
    final main) is **未確認**: at the last check (2026-11-19
    09:47 JST) the rollout job was still in its execute phase and
    its deploy-log row records this run as pending. It is not
    treated as complete here; the result belongs in the deploy log
    when the job records it. (The GitHub connector advertises no
    workflow-run listing tool, so run identification rests on the
    job's own record.)
- **Workers usage, 2026-11-19 UTC**: 14,931 invocations (15% of
  the 100,000/day free allowance) at 00:25 UTC after the rollout
  audits (deploy log); **19,591 (20%)** at 00:41 UTC by this
  session's GraphQL read (`workersInvocationsAdaptive`, via
  `scripts/check-worker-usage.py`). Inside the free allowance;
  the growth between the two reads is the still-running
  verification traffic.

## 2. Search presence — Google Search Console / Bing

Both properties exist in the **owner's** accounts. No Search
Console or Bing connector / API credential is available to Muse,
so no current figure could be pulled in this session.

Last confirmed reading (2026-11-17 ~02:43 JST, recorded in
`docs/seo-r.md` §R1): the GSC domain property `yunedia.com` was
created 2026-11-16; the Performance report rendered with literal
zeros — **0 clicks, 0 impressions, CTR 0%, position 0**, no query
or page data; the Pages (indexing) report was still processing;
sitemaps **18/18 accepted** in GSC. Bing Webmaster Tools held the
16 pre-video sitemaps (**16/16 success, ~2.9K URLs, 0 errors**);
the video sitemap submission to Bing was dispatched separately.

| Metric | Value | Status |
|---|---|---|
| Search clicks (Google) | 未取得 — 2026-11-17 reading was 0 | Owner-only property; see below |
| Search impressions (Google) | 未取得 — 2026-11-17 reading was 0 | same |
| CTR (Google) | 未取得 | same |
| Average position (Google) | 未取得 | same |
| Indexed URLs (Google) | 未取得 — Pages report was still processing on 2026-11-17 | same |
| Index-exclusion reasons | 未取得 | same |
| Search clicks / impressions (Bing) | 未取得 | Owner-only property |
| Sitemap-submitted URLs | **3,588 unique URLs** across the 17 production sitemaps (measured 2026-11-19 by fetching every sitemap, the same list `check-all-urls.py` uses; portal sitemap alone holds 1,920) | Measured |

Submitted ≠ indexed: 3,588 is the number of URLs offered to the
engines, not the number indexed. The indexed count exists only in
the GSC Pages report.

**Owner action to unblock**: open Search Console → `yunedia.com`
property → Performance (clicks, impressions, CTR, position;
queries, pages, countries, devices) and Pages (indexed count,
exclusion reasons); same in Bing Webmaster Tools. Alternatively
grant API access to the property. Until then, every search metric
above stays 未取得 — the honest summary of search presence today
is "zero as of 2026-11-17, unmeasured since".

## 3. Traffic — Cloudflare (zone `yunedia.com`)

Sources: GraphQL Analytics, read 2026-11-19 00:43–00:45 UTC.
Window: **2026-10-22 → 2026-11-18 UTC** (28 complete days).
Datasets: `httpRequests1dGroups` (exact daily aggregates) for
totals; `httpRequestsAdaptiveGroups` (sampled estimates) for
breakdowns only. The zone also serves non-Tools hosts
(`yunedia.com` / `www` = Yunedia Network, `live.yunedia.com`,
`staging.yunedia.com`); §3.3 separates them by hostname.

### 3.1 Totals and shape (exact, 1d groups)

Window totals: **573,925 requests**, **158,829 page views**.

| Period | Requests/day | Page views/day | Uniques/day |
|---|---|---|---|
| 2026-10-22 → 2026-11-14 (24 days) | 201 – 2,013 | 61 – 1,065 | 60 – 131 |
| 2026-11-15 | 30,418 | 13,065 | 2,087 |
| 2026-11-16 | 132,706 | 47,217 | 11,770 |
| 2026-11-17 | 206,952 | 44,783 | 5,437 |
| 2026-11-18 | 183,589 | 44,728 | 8,825 |

96.5% of the window's requests fall on the last four days — the
3.0/5.0 development, launch-verification and rollout period.

### 3.2 What this traffic is — and is not

These totals are dominated by **internal verification and bots,
not end users**: production audits repeatedly fetching all 3,588
URLs, GitHub Actions E2E runs, staging smokes, plus internet
scanners (the data contains port-probe host artifacts such as
`:8443` / `:8880` variants). Corroborating evidence: GSC
impressions were 0 on 2026-11-17; the device split is 96.3%
desktop; the top country is the US with 86.8% of sampled requests
(CI / datacenter egress geography). Zone-level aggregates cannot
separate internal from external traffic — that separation is a
Phase G1 deliverable. **No growth conclusion may be drawn from
these totals.** The pre-2026-11-15 pattern (hundreds of requests
per day, ~100 uniques/day, itself a mix of owner, development and
bot traffic) is the closest thing to an organic baseline that
exists, and even it is not a user metric.

### 3.3 Breakdowns (sampled, adaptive groups)

Per-host requests, plain hostnames (top 10 of 45): study 166,040;
calc 73,450; **tools (portal) 65,000**; dev 31,810; clock 29,300;
timer 25,430; calendar 21,200; color 19,950; stopwatch 16,470;
text 15,580. The 40 tool hostnames sum to ≈617,560 of 654,460
plain-host requests (94.4%); the remainder is `yunedia.com`
25,050, `www.yunedia.com` 3,850, `live.yunedia.com` 1,180,
`staging.yunedia.com` 6,820 (not Tools traffic).

Devices: desktop 96.3%, mobile 3.6%, tablet 0.1% — the internal
traffic's shape, not the user population's.

Countries (top): US 570,800 (86.8%), NL 20,610, BE 15,290,
JP 7,330 (1.1%), DE 5,980, PL 5,980, SG 4,230, CH 3,190, GB 2,780.

HTTP status (sampled, window aggregate): 200 62.4%; 304 9.3%;
404 7.3% (48,000); **504 12.5% (82,420)**; 429 2.1% (13,770);
403 1.5%; 500 0.03% (170); 5xx total 12.6%. This is **not** a
steady-state error rate: the window contains the pre-Assets-first
overload days (2026-11-16/17, when account invocations exceeded
the free daily limit and origins timed out — see §4) and scanner
404s. The current post-rollout state is §1 (539 pages, 0 problems;
3,588/3,588 direct 200).

### 3.4 Not obtainable from Cloudflare

- **Tools-only page views**: 未取得 — the exact (1d) dataset has
  no per-host page-view split and the adaptive dataset has no
  pageViews field.
- **Language split of traffic**: 未取得 — GraphQL exposes no
  language dimension; locale-path counting over sampled data was
  judged too error-prone for a baseline. GSC countries/queries
  are the intended source.
- **Referrer split**: 未取得 — the `clientRefererHost` field is
  not accessible on this zone's plan (GraphQL authorization
  error, 2026-11-19).
- **Returning usage**: 未取得 — nothing measures return visits
  today (no beacon, no accounts on Tools).
- **Field Core Web Vitals**: 未取得 — no RUM is collected (§4)
  and there is no CrUX presence at this traffic level. Every
  vitals figure in the 5.0 records is a lab value.

## 4. Workers usage and cost

- 2026-11-18 UTC, final account counter (GraphQL
  `workersInvocationsAdaptive`, read 2026-11-19 via
  `scripts/check-worker-usage.py`): **104,462 invocations —
  104% of the 100,000/day free allowance**. The overage produced
  429 responses, not charges: no Workers Paid subscription
  exists, so the cost stayed ¥0. Largest scripts that day:
  `yunedia-tools-study` 26,390; `connect-social-standalone`
  15,639 (Yunedia Network, not Tools); `yunedia-tools-time`
  15,167; `yunedia-tools-calc` 10,311; `yunedia-tools-portal`
  9,851.
- 2026-11-19 UTC: 19,591 at 00:41 UTC (20%) — see §1.
- Operating cost remains **¥0/month** structurally.

## 5. Measurement infrastructure — current state

- **Cloudflare Web Analytics: not enabled.** No beacon
  (`static.cloudflareinsights.com`) is present in the production
  portal HTML (checked 2026-11-19) and no RUM dataset exists.
  Enabling it is an owner action (dashboard toggle or API token
  scope) and a Phase G1 decision.
- **Custom product events: none.** No first-party event
  collection exists; `tool_completed`-class events are not fired
  anywhere. **Successful Tool Sessions are therefore not
  measured** — see `docs/growth/METRICS_DEFINITIONS.md` for the
  definition and the honest status.
- **GSC / Bing properties: exist** (owner accounts, §2) but are
  not connected to any Muse-readable API.

## 6. 未取得 summary — what is missing, why, and the unblock

| Metric | Reason | Unblock (owner action) |
|---|---|---|
| GSC clicks / impressions / CTR / position | Property is in the owner's Google account; no connector or API grant | Read the Performance report, or grant Search Console API access |
| GSC indexed URLs + exclusion reasons | Same; Pages report was still processing on 2026-11-17 | Read the Pages report |
| Bing clicks / impressions | Owner-account property; no connector | Read Bing Webmaster Tools |
| Referrer split | `clientRefererHost` not accessible on the zone's plan (authz error) | Enable Cloudflare Web Analytics (owner), or accept GSC landing data later |
| Language split | No language dimension in Cloudflare GraphQL | GSC data once accessible |
| Tools-only page views | Dataset field limits (§3.4) | Web Analytics per-hostname views once enabled |
| Returning usage | No measurement exists | G1 analytics design (privacy-preserving) |
| Field Core Web Vitals | No RUM; no CrUX presence | Web Analytics / RUM once enabled (G1 decision) |
| Successful Tool Sessions | No event pipeline exists | Phase G1 implementation |

Baseline verdict: the platform's production quality is verified
(§1), its sitemap offering is complete (3,588 URLs), and its
**growth is currently unmeasured rather than zero** — search data
was literally zero on 2026-11-17 and has not been readable since,
and the traffic counters mostly measure our own verification
work. Establishing real measurement is the first 6.0 task (G1),
and every later growth claim must trace back to a figure in this
document or a successor measurement recorded the same way.
