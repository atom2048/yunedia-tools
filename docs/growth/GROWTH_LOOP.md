# Growth loop operations — Yunedia Tools 6.0, Phase G9 (2026-11-19)

How the experiment programme in
`docs/growth/EXPERIMENT_BACKLOG.md` is operated: who looks at
what, on what cadence, and what each cadence is allowed to
change. The design principle is that **detection, decision and
deployment are three separate jobs** and no single mechanism
does two of them.

## The three mechanisms

| Mechanism | Cadence | Job | May change |
|---|---|---|---|
| Weekly improvement check (existing cron `yunedia-tools-improvement-check`, Mondays ~09:09 JST) | Weekly | **Detection** — platform health and regression | Nothing. It is report-only by its own definition |
| Growth review (a working session, this document's procedure) | Weekly | **Decision** — backlog state, experiment windows, evidence | `EXPERIMENT_BACKLOG.md` only |
| Deploys | Per change | **Delivery** — anything that touches production | Code/content, only through `docs/quality-gates.md` |

### 1. The existing weekly cron — detection only, unchanged

The cron `yunedia-tools-improvement-check` already exists
(weekly, Mondays, owned by the 3.0 platform goal) and runs
`scripts/improvement-check.mjs` in the main repository
checkout: unit tests, typecheck, lint, i18n audit, contract
drift, perf budget, production audit and the search-quality
measurement, written to `docs/improvement-reports/<date>.md`.
It stays silent when all checks pass and reports only
failures or material regressions. **G9 creates no new cron**,
and this loop does not repurpose that one:

- Its job is "is the platform still healthy and unregressed"
  — including the search-quality suite that E-06's lab watch
  depends on. A red cron report is an input to the growth
  review, not an experiment result.
- It never deploys, never edits source, and never touches
  measurement configuration. Turning it into a growth
  mechanism would blur exactly the line this document exists
  to keep.
- One known artifact, recorded so nobody chases it: the
  check's search-quality FAIL flag is a **delta against its
  2026-11-17 curated-set baseline**. Since G6 the suite is
  640 cases (390 curated + 250 generated) with Top-1 98.6% /
  Top-3 100% — the shipped, documented state
  (`docs/search-quality.md`). A FAIL flag that cites the
  expanded set at 98.6% Top-1 is the baseline artifact, not a
  regression; a drop *below* that state is a real regression.

Division of labour in one line: **the cron notices that
something broke; the growth review decides what to try next;
the quality gates decide what may ship.**

### 2. The weekly growth review — decision

A short working session, held after the Monday cron's report
exists. Standing agenda:

1. **Health input**: read the week's improvement-check
   report. Any FAIL is handled as a defect first (through the
   quality gates), never as an experiment finding.
2. **Measurement state**: is collection live yet? Until the
   §8 owner package (`ANALYTICS_PRIVACY.md`) is approved and
   enabled, this is the only agenda item with content, and
   the review's whole output is the current state of the
   prerequisites — Day 0 (`EXPERIMENT_BACKLOG.md`) has not
   occurred, so no experiment window can open.
3. **Windows** (once Day 0 has occurred): for each open
   experiment window, check elapsed complete weeks against
   the pre-registered window; close and judge windows that
   have completed (kept / reverted / superseded), recording
   the judgement and the figures — rate, numerator,
   denominator, window — in the backlog's change log.
4. **Promotion**: at most **one** entry per week may move
   from QUEUED-BEHIND-MEASUREMENT to an open window, and
   only when its stated prerequisite is verifiably met. One
   at a time is deliberate: at this traffic level, parallel
   windows on overlapping surfaces cannot be told apart.
5. **Nothing else ships from this meeting.** Any change the
   review agrees on goes through the normal path (gates →
   staging → production, per `docs/quality-gates.md` §3) as
   its own change, with its own deploy-log row.

### 3. Monthly review — re-scoring and sustainability

Once a month, in the same session as the month's last weekly
review:

- **Re-score the backlog.** Confidence may rise only on new
  evidence (a closed window, an audit, a first GSC read);
  Impact/Effort/Risk/Cost are re-estimated against what the
  month actually cost. Re-scores are appended to the
  backlog's change log with their reasons — scores are never
  silently edited.
- **Sustainability check (E-12).** Read the month's daily
  `workersInvocationsAdaptive` totals: peak day, number of
  days ≥ 85,000, and the cause split (verification traffic vs
  everything else) for any such day. Operating cost must
  remain ¥0/month; a Paid-plan conversation is an owner
  decision and is never opened by this loop.
- **External inputs.** If Search Console or Bing figures have
  become readable (owner action, BASELINE §6), record the
  first read in the relevant backlog entries (E-05, E-11)
  with its date — a dated first read is a baseline, not a
  trend.

### 4. Quarterly review — the 30/60/90 checkpoints

The quarterly session discharges the Day-30 / Day-60 / Day-90
checkpoints defined in `EXPERIMENT_BACKLOG.md` (which are
anchored to Day 0, the activation day — not to calendar
quarters; the quarterly session is simply where overdue
checkpoints are called out). It also re-reads the North Star
definition (`METRICS_DEFINITIONS.md`) against what the
collection actually produces, and records any definition
change through that document's change control (§7) — never
by editing a figure.

## Guardrails (apply to every cadence)

- **No figure before its first complete week.** Partial-week
  aggregates are not reported, internally or externally.
- **Rates travel with counts** (backlog judging rule 3).
- **Zero-denominator and small-sample prohibitions** (backlog
  judging rules 1–2) bind reporting, not just judging: a
  number that may not decide an experiment may not headline a
  report either.
- **未取得 stays 未取得.** A metric that could not be read is
  recorded as not obtained, with the reason — never as 0,
  never as an estimate (the BASELINE reading rule).
- **Privacy is not an experiment variable.** No window may
  widen collection, add an identifier, or relax the
  `ANALYTICS_PRIVACY.md` minimisation rules. Widening the
  event set (E-03, E-07, E-09) is an owner decision taken
  outside this loop.
- **Owner-gated items stay gated.** The loop tracks the §8
  package, the external-posting task (E-10) and the AdSense
  position (`MONETIZATION.md`) as prerequisites with owners;
  it does not nudge them into existence by repetition. (The
  standing rule from the programme: the same un-answered
  proactive topic is raised at most twice.)

## Current state of the loop (2026-11-19)

- Detection: **live** — the Monday cron runs and reports by
  exception.
- Decision: **stood up, idle by design** — the weekly review
  procedure exists; its only current content is the
  measurement-prerequisite watch, because Day 0 has not
  occurred.
- Delivery: unchanged — `docs/quality-gates.md` as before.
- First scheduled artefact: the next monthly review re-scores
  the backlog (December 2026), or the first weekly review
  after Day 0, whichever comes first.

## Change log

- 2026-11-19 (Phase G9): loop designed and recorded. No new
  cron created; the existing `yunedia-tools-improvement-check`
  relationship documented in §1.
