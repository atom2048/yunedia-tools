# Phase V — Final Audit (2026-11-18)

Phase V (Worker invocation optimisation) is **complete**. This
document is the closure record: what was verified, with what
evidence, and the two dated residuals that remain as follow-ups
rather than blockers.

## Completion conditions and evidence

| Condition | Result | Evidence |
|---|---|---|
| Latest main CI green | ✅ CI run #46, success (verify + lint), on `465ac56` | GitHub Actions run 44250916698, 2026-11-18 15:22 JST |
| Latest main Production E2E green | ✅ E2E run #17, success: chromium 187/187, firefox 187/187, webkit 181 passed + 6 skipped (by design, offline specs) | Run 44250963235, on `465ac56` |
| main ≙ local ≙ production consistency | ✅ GitHub blob SHA of `infra/migrate_assets_first.py` identical to local (`abda9c52…`); all 17 production apps run the migrated configuration (below) | 2026-11-18 checks |
| All 17 apps Assets-first, verified per app | ✅ 17/17 migrated with the transactional tool; each app has a run record in `infra/migration-runs/` (staging → production, header + functional checks, idempotent re-runs for notes/video/ai after deploy-window transient 500s) | `docs/phase-v3-canary.md` rollout matrix |
| All 40 hostnames: transform rule applied correctly | ✅ Full-census audit 2026-11-18: 40/40 hosts — HTML carries the full header set (CSP + 5 invariant) exactly once; sampled asset per host carries the invariant 5 exactly once and no CSP; **0 fails** | `scripts/check-delivery-config.mjs` (17/17 primary hosts) + full-census run of the same checks across all 40 hosts |
| Production audit coverage | ✅ 539 published pages audited post-migration, 0 problems (status, headers, canonical, hreflang, sitemap membership); published URL count 3,588 | `scripts/audit-production.py`, 2026-11-18 |
| Worker reduction measured | ✅ Structural + canary-measured: calc home 5 → 2 invocations/PV; static-asset request class (238,826 requests on 2026-11-17) no longer invokes Workers at all. Account total on migration day: 57,143 at 07:16 UTC (work-dominated); scenario projection ~66k by reset if work traffic stops — vs 189,690 on 2026-11-17 | GraphQL `workersInvocationsAdaptive`; `docs/phase-v4-capacity.md` |
| Capacity plan | ✅ Written with measured history, per-PV model, 100k/1M/5M PV scenarios, non-Worker limits, and a degradation order | `docs/phase-v4-capacity.md` |
| Recurrence monitoring | ✅ Two gates implemented and run green locally (delivery-config drift 17/17; worker-usage regression reproduces 2026-11-17 as CRITICAL); weekly cron runs the checks | `docs/phase-v5-gates.md` |
| Rollback | ✅ Per-app rollback executed and proven during the rollout (automatic rollbacks fired and recovered for notes/video/ai; finance recovered manually in ~1 minute); `--rollback-only` mode exists | `infra/migration-runs/` records |
| Incident prevention (A4) | ✅ The 10405/pipe-masking failure mode is engineered out: whole-ruleset PUT only, success/errors checked, GET re-verification, diff guard for other hosts, abort-on-failure, idempotency, dry-run | `infra/migrate_assets_first.py` (12-step flow) |
| Dynamic dependencies unbroken | ✅ Live API (`live.yunedia.com/api/region`) responds; speed-test payload serves 200; Range probes: Worker-first `/ffmpeg/*` and static `/_astro/*` both answer 200 with full content — identical before/after behaviour (neither path ever implemented 206; ffmpeg.wasm loads via fetch and works, as E2E #17 confirms) | 2026-11-18 probes |

## Residuals (dated follow-ups, not blockers)

1. **V-4 clean-day actuals** — the first full post-migration
   organic day is 2026-11-19 (UTC). Read its counters on
   2026-11-20 and append the realised invocations/PV to
   `docs/phase-v4-capacity.md`. Until then, reduction figures are
   structural/canary measurements plus a work-dominated migration
   day — stated as such wherever they are used.
2. **audit.yml wiring of the V-5 gates** — the two gate scripts
   are committed and green; adding them to
   `.github/workflows/audit.yml` requires the owner's web-UI edit
   (the GitHub App cannot write workflow files). Snippet ready in
   `docs/phase-v5-gates.md`. Until wired, the weekly cron runs the
   same checks.
3. **Issue #5 closure comment** — resolved 2026-11-18: the
   assessment was posted (comment 6973397813) after re-reading the
   thread confirmed the interrupted earlier attempt had never
   landed, and Issue #5 was closed on the clean-runs branch.
   Issues #6/#7 were closed the same day with the selector-mismatch
   explanation and the #15/#17 evidence. Open issues: none.

## What Phase V changed, in one paragraph

Every Yunedia Tools app now serves its static files through
Workers Static Assets (Assets-first) with the five invariant
security headers supplied by one zone-level Response Header
Transform Rule scoped to the 40 tool hostnames, while HTML,
Service Workers, manifests and dynamic routes still run the
per-app Worker that owns CSP, routing and app logic. The class of
requests that caused the 2026-11-17 outage — static assets
invoking Workers — no longer consumes the free-tier daily
invocation budget at all.
