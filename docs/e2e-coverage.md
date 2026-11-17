# E2E coverage reconciliation — 2026-11-16 (Phase M2)

> **Correction (2026-11-17):** the statement below that "this suite
> has never been executed anywhere" is no longer true. The suite has
> since run in GitHub Actions — runs 43840133597 and 43944487585,
> both failed — and every failure has been classified in
> `docs/e2e-failure-analysis.md`, with fixes deployed (Phase U2).
> The suite has still never been fully green; see
> `docs/quality-gates.md` §1 for the current gate state. The
> historical record below is unchanged.

> **Superseded numbers (Phase T note, 2026-11-17):** this reconciliation
> is a point-in-time record of the 126-tool registry. The registry has
> since grown to 144 tools (140 DEPLOYED, 4 BLOCKED); the smoke suite
> now generates 140 tests and the suite totals 177 tests per project
> (708 across 4 projects, per `playwright test --list`). The durable
> guard against the stale-index incident described below is now
> mechanical: `scripts/check-contract.mjs` compares the search index
> and the derived smoke set against the registry on every run. The
> historical analysis below is unchanged.

Reconciles four sets that had drifted apart: the Tool Registry, the
generated portal search index (the smoke suite's data source), the
DEPLOYED tool set, and the tools the specs actually exercise. Also
records the local execution attempt and why the suite still has never
run end to end.

## Count math

| Set | Count | Source |
|---|---|---|
| Registry tools | 126 | `packages/tool-registry` (`tools`) |
| — DEPLOYED | 122 | registry `status` |
| — BLOCKED | 4 | market-charts, real-estate-stats, live-directory, trend |
| Search-index entries | 126 | `apps/portal/public/search-index.json` |
| Smoke tests generated (before this fix) | 120 | index entries with `status === "DEPLOYED"` |
| Smoke tests generated (after this fix) | 122 | same, after index regeneration |
| Tools with at least one deep (non-smoke) test | 23 | functional + offline + state specs |
| Tests per browser project | 159 | smoke 122 + functional 20 + offline 6 + prefs 7 + state 4 |
| Tests listed, all 4 projects | 636 | `playwright test --list` |

## Gap found and fixed: stale generated search index

The registry flipped `document-scan` and `password-generator` to
DEPLOYED in the Phase K commit, and `docs/IMPLEMENTATION_STATUS.md`
was regenerated — but `apps/portal/public/search-index.json` was not.
The index still carried both tools as IMPLEMENTED, so the smoke
generator's `status === "DEPLOYED"` filter silently excluded them:
**the two newest tools had no E2E test at all**, and the suite total
(159/project after this fix) was understated by 2.

Fix applied: `node scripts/gen-search-index.mjs` re-run (the diff is
exactly the two status fields; ids, URLs and all other entries were
already identical to the registry — verified by a full set/status/URL
comparison, zero other mismatches). The smoke spec's header comment
now warns that a registry status change without index regeneration
silently shrinks the tested set. The durable guard is procedural:
AGENTS.md already requires re-running the generators after registry
changes; this incident is what happens when one is skipped.

No other reconciliation differences exist:

- Every DEPLOYED tool (122/122) now has at least the smoke test.
- Every absolute tool URL referenced by any spec resolves to a
  registry (subdomain, path) pair — no test points at a renamed or
  removed tool. (prefs.spec.ts additionally loads all 16 app home
  pages; those are app roots, not tool pages.)

## Deep coverage (23 tools)

Beyond smoke, these tools have interaction-level tests
(input → processing → expected output):

- functional.spec.ts (20 tests): calculator, unit-converter,
  json-formatter, qr-generator, timer, flashcards (pre-existing 6);
  text-counter, password-generator, document-scan, stopwatch,
  pomodoro, base64, url-encode, hash, uuid, contrast-checker,
  health-calculators (BMI), split-bill, markdown-preview,
  data-convert (14 added 2026-11-16).
- offline.spec.ts (6): clock, calculator, text-counter, memo,
  flashcards, paint — service-worker shell under `setOffline`.
- state.spec.ts (4): stopwatch, json-formatter, paint, memo —
  persistence across reload / language switch.
- prefs.spec.ts (7) is infrastructure coverage (language/theme
  cookie across subdomains, asset loading), not per-tool coverage.

Notes on scope choices:

- The password-generator test asserts properties (length, character
  classes present, lowercase-only after deselecting the other sets,
  entropy readouts 128 bits at defaults and 75 bits at 16 lowercase)
  — never a fixed generated value.
- The hash test pins the published SHA-256 digest of "abc".
- The data-convert test pins that CSV fields stay strings in JSON
  output (`"age": "36"`), matching `csvToJson`'s contract.
- document-scan's deep test is load + file-input readiness only, per
  the Phase M2 scoping; corner detection on a real photo remains a
  separate unverified item (synthetic-image verification only).
- There is no dedicated word-frequency tool in the registry
  (frequency-analyzer is an audio spectrum tool), so no
  word-frequency test exists; the character counter's Words stat is
  asserted instead.

## Execution attempt (local, 2026-11-16): blocked by the proxy tunnel

The suite was attempted against production from this VM:

```
pnpm exec playwright test tests/e2e/tools-smoke.spec.ts \
  --project=chromium --grep "calculator"
→ 20 tests matched, 20 failed, all with:
  page.goto: net::ERR_TUNNEL_CONNECTION_FAILED at https://<sub>.yunedia.com/
```

A single-test rerun (`calculator (Calculator)`, retries off) confirms
the failure is at navigation, before any assertion. Facts established:

- `playwright.config.ts` does read `HTTPS_PROXY` from the environment
  and passes it to Chromium with credentials as separate fields; the
  env vars are set in this VM.
- The same proxy serves plain HTTPS from the shell fine
  (`curl https://calc.yunedia.com/` → 200). The failure is specific
  to Chromium's CONNECT tunnel through this egress proxy — the known
  VM quirk already recorded in AGENTS.md ("Local Playwright cannot
  reach production").
- Local preview servers are not a substitute: the behaviors under
  test (cross-subdomain cookies, service workers, per-subdomain
  routing) only exist on the real domains.

What resolves this: GitHub Actions. CI runners have no proxy env
vars, connect directly, and `.github/workflows/e2e.yml` runs the full
suite on push. Until the workflow files reach GitHub (Phase M1,
blocked on the Muse GitHub App's repository selection), **this suite
has never been executed anywhere** — including the 14 functional
tests added today. They were written against the component sources
and pass listing, strict typecheck and lint (below), but they are
NOT passing tests yet and must not be reported as such. The first CI
run should expect possible selector/timing fixes, most plausibly in
the timing-sensitive tests (pomodoro countdown window, stopwatch lap
row, password-generator checkbox order, character-counter stat-card
label matching).

## Validation performed instead (2026-11-16)

- `playwright test --list`: 636 tests in 5 files (159 per project ×
  chromium/firefox/webkit/mobile). Per file per project: smoke 122,
  functional 20, offline 6, prefs 7, state 4.
- Strict `tsc --noEmit` (strict + noUncheckedIndexedAccess, matching
  tsconfig.base.json) over all five specs and playwright.config.ts:
  PASS. This surfaced 3 pre-existing errors in state.spec.ts (indexed
  access on ImageData bytes in the paint test); fixed with a
  behavior-identical `?? 0` read.
- `eslint tests`: PASS (one useless-escape in the new password test's
  symbol regex was caught and fixed).
