# Phase V-4 — capacity plan (measured)

Written 2026-11-18 after the Phase V-3 rollout. All figures are
from the account billing counter (GraphQL
`workersInvocationsAdaptive`, proven in V-3 to match the dashboard
counter) unless marked as a model. The first fully clean
post-migration day is 2026-11-19 (UTC); its actuals are appended
when readable (2026-11-20) and supersede the scenario column where
they differ.

## Measured history (account-wide Worker invocations, UTC days)

| Day | Invocations | Note |
|---|---|---|
| 2026-11-15 | ~12,800 (zone-measured) | quiet organic day, all apps Worker-first |
| 2026-11-16 | 114,194 | over the 100k limit (3.0 ship + verification bursts) |
| 2026-11-17 | 189,690 | 429 outage day (UI-4 ship burst); 14,027 HTTP 429s |
| 2026-11-18 | 57,143 at 07:16 UTC | migration day: UI-4 rollout audits + E2E #16 + E2E #17 + 17 migrations + two full audits. Work-dominated, NOT an organic sample. Scenario projection if all work traffic stopped at 07:16: ~66,000 by reset. Linear projection (~188k) is meaningless for a front-loaded work day and is not used. |

## What a page view costs now (measured structure)

- Pre-migration, every referenced file invoked the Worker. Calc
  home measured 5 invocations/PV (HTML + 2 CSS + favicon +
  manifest).
- Post-migration, only Worker-first paths invoke: HTML (1), plus
  `sw.js` / `manifest.webmanifest` on the 6 Service-Worker apps
  (browser-cached after first fetch, so amortised well below 1/PV),
  plus genuinely dynamic routes. Calc home measured 2/PV at the
  canary (HTML + manifest), tool pages less than their old 5+.
- Static asset requests no longer invoke at all: on 2026-11-17 the
  account served 238,826 static-asset requests; that class is now
  ~free (Static Assets requests are unmetered on the free plan).
- Edge caching further reduces HTML invocations for popular pages
  (cf-cache-status HIT observed on production HTML in the Run #8
  follow-up); the exact hit ratio is the plan's main unknown and is
  why the scenarios below are bounds, not points.

## Scenarios (monthly page views, whole platform)

Planning figure: 1.5 invocations/PV worst case (no edge-cache
benefit, SW apps included), ~0.5/PV if edge caching behaves as
observed on popular pages. Live-worker (schedule/rooms) usage is
independent of PV and small (Guard caps: 2,000 schedule + 5,000
room creations/day maximum by design).

| Monthly PV | Daily PV | Invocations/day (worst 1.5/PV) | (cached ~0.5/PV) | Verdict on free tier (100k/day) |
|---|---|---|---|---|
| 100,000 | ~3,300 | ~5,000 | ~1,700 | ~5% of limit. Comfortable. |
| 1,000,000 | ~33,000 | ~50,000 | ~17,000 | Feasible worst-case at ~50%; verification traffic (audits, E2E) must be budgeted, not bursty. |
| 5,000,000 | ~167,000 | ~250,000 | ~83,000 | Worst case exceeds the free limit on HTML alone; cached case is borderline. Not supportable as a guarantee on the free tier. |

## Non-Worker limits (Tools)

- D1: the Tools apps use no D1. (Connect/Yunedia Network have
  their own databases on the same account — outside this plan.)
- R2: not used by Tools.
- Durable Objects: only `yunedia-tools-live` (schedule events,
  rooms, Guard rate limiting). Free DO allowance (100k
  requests/day) is part of the same account pool of scripts but a
  separate quota class; current usage is a small fraction.
- Static Assets: unmetered requests; 25 MiB/file and asset-count
  limits are build-time concerns, already handled (ffmpeg split).

## Degradation order (if the daily counter climbs)

1. Stop discretionary verification traffic (audits, extra E2E
   runs) — the 2026-11-17 lesson: our own bursts are the proven
   way to hit the limit.
2. Raise edge-cache TTLs for HTML on the most popular apps.
3. Extend Assets-first thinking to HTML for purely static apps —
   requires per-app CSP via transform rules; a redesign, not a
   toggle; do not improvise it during an incident.
4. Workers Paid — only with the owner's explicit approval, with
   costed necessity (per the 4.0 rules). Never automatic.

## Validation appointment

On 2026-11-20, read the full-day 2026-11-19 counters (account +
per-script) and the zone request totals, compute the realised
invocations/PV on a clean organic day, and append the result here.
The weekly improvement-check cron runs
`scripts/check-worker-usage.py` thereafter (WARN ≥60k, CRITICAL
≥85k, concentration >40% in one script).
