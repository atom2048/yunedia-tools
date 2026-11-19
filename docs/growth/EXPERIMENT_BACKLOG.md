# Experiment backlog — Yunedia Tools 6.0, Phase G9 (2026-11-19)

The growth-experiment backlog: hypotheses drawn from what
G2–G8 actually found and shipped, each scored on Impact /
Confidence / Effort / Risk / Cost, each naming the metric that
would judge it (from `docs/growth/METRICS_DEFINITIONS.md`) and
the measurement prerequisite that must be true before judging
is possible at all.

**The standing fact this backlog is built around: almost
nothing in it can be judged today.** First-party collection is
implemented but not enabled (owner approval package,
`docs/growth/ANALYTICS_PRIVACY.md` §8), and Search Console data
is 未取得 (owner account, `docs/growth/BASELINE.md` §6). Every
entry below is therefore in one of two states:

- **QUEUED-BEHIND-MEASUREMENT** — the change has shipped; the
  hypothesis is well-formed; the instrument to judge it does
  not yet exist in production.
- **READY (lab)** — judgeable today, but only by a lab proxy
  (the local search-quality suite, the local real-operation
  harness), never by a field figure.

No entry is "running", because running an experiment whose
outcome cannot be observed is theatre. The weekly loop that
operates this backlog is `docs/growth/GROWTH_LOOP.md`.

## Scoring model

Each axis is scored 1–5 by the reviewer, with these anchors:

| Axis | 1 | 5 |
|---|---|---|
| Impact | One tool, marginal behaviour | North Star or a whole acquisition channel |
| Confidence | Speculation | The mechanism was observed in a real-operation audit |
| Effort | A config change / one small edit | Multi-app build + rollout + verification |
| Risk | Cosmetic, instantly reversible | Touches privacy, saved data, or published URLs |
| Cost | ¥0 and no quota interaction | Consumes a scarce budget (Workers allowance, owner time) |

**Priority = (Impact × Confidence) ÷ (Effort + Risk + Cost)**,
computed on the raw 1–5 scores. The number orders the
backlog; it does not decide alone — an entry whose measurement
prerequisite is unmet cannot be promoted past
QUEUED-BEHIND-MEASUREMENT whatever its score, and a Risk-5
entry needs an explicit owner decision regardless of score.

Scores are re-assessed at the monthly review
(`GROWTH_LOOP.md`); a Confidence score may only rise on new
evidence (a measurement, an audit), never on optimism.

## Judging rules (binding on every entry)

Inherited from `METRICS_DEFINITIONS.md` §2 and §5, restated
because they are the rules most easily broken in practice:

1. **No zero-denominator growth rates.** A percentage change
   is never quoted when the baseline period's absolute count
   is small enough that the rate is noise; §5 of the
   definitions names the current traffic level as exactly that
   regime. Report absolute counts and weekly aggregates.
2. **No small-sample CTR verdicts.** A title/description
   experiment is judged on the engine's own reported figures
   over a full measurement window (≥ 4 complete weeks), with
   impressions quoted alongside any CTR. A CTR computed from a
   handful of impressions is not a result.
3. **Rates travel with their counts.** Every rate in a review
   is written as `rate (numerator / denominator, window)`.
4. **Pre-registration.** The metric, window and decision rule
   for an experiment are written into its entry *before* the
   window opens. Moving the goalposts afterwards is recorded
   as a new entry, not an edit.
5. **Contamination is stated.** GitHub Actions E2E completes a
   bounded number of real operations against production
   (`METRICS_DEFINITIONS.md` §4 rule 3); any figure quoted
   from the first-party events carries that note until the
   suite is excluded by construction or by filter.

## The backlog

### E-01 — JSON error position: does showing line/column convert failures into completions?

- **Source**: G3/G4 audit problem 1 (`TASK_COMPLETION_AUDIT.md`).
  The fix is verified in the lab (the failure probe asserts the
  line/column text); the production effect is untested.
- **Hypothesis**: users who hit a JSON syntax error and are
  shown *where* it is will fix and complete, instead of
  abandoning. 
- **Metric**: json-formatter Failure Rate and Tool Completion
  Rate (`METRICS_DEFINITIONS.md` §2), weekly aggregates.
- **Prerequisite**: G1 collection live (§8 items 2–4) for
  ≥ 4 complete weeks. There is no pre-fix baseline — collection
  was off before the fix too — so this is a **level check**,
  not a lift measurement: the question is whether
  json-formatter's failed→completed pattern sits in line with
  the other instrumented dev tools, not whether it "improved
  by X%".
- **Scores**: Impact 3 · Confidence 4 · Effort 1 · Risk 1 ·
  Cost 1 → **priority 4.0**. State: QUEUED-BEHIND-MEASUREMENT.

### E-02 — Handed-off CSV detection in data-convert

- **Source**: G3/G4 audit problem 5. The handoff format
  detection is verified end-to-end in the harness.
- **Hypothesis**: arrivals carrying CSV text now open in a
  CSV-configured converter and complete, instead of producing
  a JSON-shaped non-result.
- **Metric**: data-convert Tool Completion Rate and Failure
  Rate, weekly aggregates.
- **Measurement limit (stated, not worked around)**: the
  closed G1 event set carries no "arrived via handoff" flag,
  so handed-off episodes cannot be separated from direct
  ones. The entry is judged on data-convert's overall rates
  only; if that proves too coarse, separating the two is a
  future instrumentation decision for the owner package, not
  something to improvise.
- **Prerequisite**: as E-01.
- **Scores**: Impact 2 · Confidence 4 · Effort 1 · Risk 1 ·
  Cost 1 → **priority 2.7**. State: QUEUED-BEHIND-MEASUREMENT.

### E-03 — Share-state links: are they used, and do recipients complete?

- **Source**: G5 (`SHARING_DESIGN.md`). State links shipped
  for unit-converter, percentage and timer; plain links for
  qr-generator, text-counter, stopwatch.
- **Hypothesis**: a received `#s=` link reproduces the
  sender's configuration and the recipient reaches a
  completion with fewer steps than a cold arrival.
- **Metric**: none exists yet — by design. `share_action` was
  deliberately kept out of the closed G1 event set
  (`ANALYTICS_PRIVACY.md` §2/§11), and a shared load fires no
  distinguishing event (verified in the G5 harness: a shared
  load emits no beacon beyond the ordinary episode events).
- **Decision this entry actually holds**: whether to add
  `share_action` (and a shared-arrival marker on
  `tool_started`) to the event set as part of the §8 owner
  package. That is an owner decision because it widens the
  collection contract. Until then, share usage is
  **unmeasured by design**, and no share figure may be quoted
  from any other source.
- **Scores**: Impact 3 · Confidence 2 · Effort 2 · Risk 2 ·
  Cost 1 → **priority 1.2**. State: QUEUED-BEHIND-MEASUREMENT
  (and behind an owner decision).

### E-04 — Guides → tool arrival

- **Source**: G7 (`OUTREACH.md`). Three guides + index live in
  12 locales, footer-linked from every app; each guide links
  to the tools it walks through.
- **Hypothesis**: guide readers follow the worked chain into
  the tools (merge → OCR → CSV → convert) at a rate that
  justifies writing further guides only when a topic has the
  same measured substance.
- **Metric**: guide page views and the share of guide sessions
  that reach a linked tool page — both are Web Analytics
  figures (page views, referrers/paths), **not** G1 events.
- **Prerequisite**: §8 item 1 (Web Analytics enabled) for
  ≥ 4 complete weeks.
- **Scores**: Impact 3 · Confidence 3 · Effort 1 · Risk 1 ·
  Cost 1 → **priority 3.0**. State: QUEUED-BEHIND-MEASUREMENT.

### E-05 — Directory pages as search landings

- **Source**: G2 (`INDEXING_AUDIT.md`). Directory
  `/tools/<id>/` pages received dedicated titles/descriptions
  (1,680 duplicate pairs eliminated) and were de-orphaned
  (1,008 → 0).
- **Hypothesis**: directory pages begin earning impressions
  and clicks as distinct landings instead of shadowing the
  tool pages.
- **Metric**: GSC impressions / clicks / CTR for directory
  URLs vs tool URLs, quoted with absolute impressions
  (judging rule 2).
- **Prerequisite**: owner reads or grants Search Console
  (BASELINE §6). No other source can judge this entry.
- **Scores**: Impact 4 · Confidence 3 · Effort 1 · Risk 1 ·
  Cost 2 → **priority 3.0**. State: QUEUED-BEHIND-MEASUREMENT.

### E-06 — Non-en/ja portal search, after the keyword overlay

- **Source**: G6 (`LOCALIZATION_AUDIT.md`). Keywords existed
  only in en/ja; the overlay added ten locales for 25 tools;
  an Arabic folding defect was found and fixed by the new
  cases.
- **Hypothesis**: portal search in the ten added locales now
  surfaces the intended tool for native-language queries.
- **Metric (lab, available today)**: the search-quality
  suite — 640 cases, Top-1 98.6% / Top-3 100% at ship time
  (`docs/search-quality.md` records the composition: the
  sub-100% Top-1 is entirely the generated keyword-case
  class). The standing experiment is regression-watching:
  any drop in the suite is a defect, per the quality gate.
- **Metric (field)**: GSC queries by language, once readable
  (same prerequisite as E-05).
- **Scores**: Impact 3 · Confidence 5 · Effort 1 · Risk 1 ·
  Cost 1 → **priority 5.0**. State: **READY (lab)** for the
  regression watch; field part QUEUED-BEHIND-MEASUREMENT.

### E-07 — Recents on direct landing: does recording the main arrival path change return behaviour?

- **Source**: G4 (`TASK_COMPLETION_AUDIT.md` problem 3).
  Recents now record direct landings, not only internal
  clicks — verified both ways in the harness.
- **Hypothesis**: a Recently-used rail that actually contains
  the tools a returning visitor used makes the second visit
  faster.
- **Metric**: Returning Usage (`METRICS_DEFINITIONS.md` §6)
  — whose definition is explicitly **provisional**: the
  shipped G1 privacy design counts episodes with per-view
  ephemeral keys and stores no persistent identifier, so
  returning usage **cannot be computed from the shipped
  design at all**.
- **Decision this entry actually holds**: whether a
  privacy-preserving returning-usage mechanism is worth
  designing, as an owner decision. Until then the honest
  status of this hypothesis is **untestable**, and the entry
  exists so that nobody quietly substitutes a persistent-ID
  metric for it later.
- **Scores**: Impact 3 · Confidence 2 · Effort 4 · Risk 5 ·
  Cost 2 → **priority 0.55**. State: QUEUED-BEHIND-MEASUREMENT
  (blocked on a privacy decision, not just on collection).

### E-08 — Workspace Studio placement

- **Source**: G3/G4 audit problem 2. The studio moved from
  ~4,000 px down the page to the first control; verified in
  the harness and in production HTML.
- **Hypothesis**: workspace episodes now reach a run (the
  `tool_started` → `tool_completed` path) instead of ending
  at the dashboard.
- **Metric**: workspace Tool Completion Rate, weekly
  aggregates. As E-01, no pre-change baseline exists, so this
  is a level check against the other priority tools, never a
  lift claim.
- **Prerequisite**: as E-01.
- **Scores**: Impact 2 · Confidence 4 · Effort 1 · Risk 1 ·
  Cost 1 → **priority 2.7**. State: QUEUED-BEHIND-MEASUREMENT.

### E-09 — Related-tool links on the four empty tools

- **Source**: G4 (problem 4). pdf-tools, image-tools,
  background-remove and json-formatter gained `related`
  entries; the PDF→OCR path now exists.
- **Hypothesis**: sessions on these tools continue into the
  related tool instead of ending at the download.
- **Metric**: `internal_tool_navigation` — defined in
  `METRICS_DEFINITIONS.md` §1.3 as a later-phase event and,
  like `share_action`, **not in the closed G1 set**. Same
  owner-decision class as E-03; the two belong in one
  instrumentation-widening proposal, not two.
- **Scores**: Impact 2 · Confidence 3 · Effort 2 · Risk 2 ·
  Cost 1 → **priority 1.2**. State: QUEUED-BEHIND-MEASUREMENT
  (and behind an owner decision).

### E-10 — External articles: referral arrival

- **Source**: G7 (`OUTREACH.md`). Two drafts are ready
  (`docs/growth/outreach/`); posting is an owner task — no
  authenticated publishing path exists.
- **Hypothesis**: the Zenn/Qiita and dev.to articles send
  readers who arrive at the linked guides/tools.
- **Metric**: referral sessions by referrer domain (Web
  Analytics), quoted as absolute counts per week.
- **Prerequisite**: owner posts the drafts **and** §8 item 1
  is enabled. Both halves are outside Muse's control; the
  entry records the dependency instead of estimating an
  effect in advance.
- **Scores**: Impact 3 · Confidence 2 · Effort 1 (once posted)
  · Risk 1 · Cost 2 (owner time) → **priority 1.5**.
  State: QUEUED-BEHIND-MEASUREMENT (and behind an owner task).

### E-11 — Re-classify the SEO opportunity classes with real data

- **Source**: G2 (`SEO_OPPORTUNITIES.md`). Classes A–F
  (20/47/38/24/9/2 tools) are explicitly **structural
  inference**, because GSC was unreadable; the document says
  so in its honesty note.
- **Hypothesis**: the structural classes will misrank a
  material share of tools against real impressions/CTR data;
  the class-A set (structurally "high-impression, low-CTR
  candidates") is where title/description experiments belong
  once real data exists.
- **Metric**: GSC per-page impressions/CTR/position; any
  follow-on title experiment follows judging rule 2
  (≥ 4 complete weeks, impressions quoted).
- **Prerequisite**: GSC readable (as E-05).
- **Scores**: Impact 4 · Confidence 4 · Effort 2 · Risk 1 ·
  Cost 2 → **priority 3.2**. State: QUEUED-BEHIND-MEASUREMENT.

### E-12 — Sustainability watch: Workers usage vs the free allowance

- **Source**: BASELINE §4 and every phase's deploy log. The
  account has already exceeded 100,000 invocations on a
  verification-heavy day (2026-11-18: 104,462) — the overage
  produced 429s, not charges, because no Paid plan exists.
- **Hypothesis** (operational, not behavioural): organic
  growth, if it comes, shows up in the daily invocation
  counter long before it threatens the allowance; the
  binding risk remains self-inflicted verification traffic,
  not users.
- **Metric**: `workersInvocationsAdaptive` daily total
  (exact source named in `METRICS_DEFINITIONS.md` §6),
  reviewed monthly; any day ≥ 85,000 triggers a cause
  breakdown before any new rollout is scheduled (the standing
  8,000-remaining hold rule for rollouts is separate and
  unchanged).
- **Scores**: Impact 4 · Confidence 5 · Effort 1 · Risk 1 ·
  Cost 1 → **priority 6.7**. State: **READY** — this one runs
  today, inside the monthly review (`GROWTH_LOOP.md`).

## 30 / 60 / 90-day framework — anchored to measurement, not to the calendar

Numeric growth targets for 30/60/90 days **cannot be set
today without fabricating them**: there is no measured
baseline for the North Star, for search, or for referrals
(BASELINE §6 lists every missing figure and its unblock).
What can be set — and is set here — is what must be true and
readable at each horizon **counted from Day 0, the day the
measurement prerequisites are met** (G1 collection live in
production per §8 items 2–4, and Web Analytics enabled per
§8 item 1). As of this document (2026-11-19), **Day 0 has not
occurred**, because activation is an owner decision that is
still pending. Calendar-dated targets written before Day 0
would be fiction and are deliberately absent.

- **By Day 30** — the first four complete weekly aggregates
  of Successful Tool Sessions and per-tool Completion /
  Failure Rates exist, with the E2E contamination note
  attached; E-01, E-02 and E-08 have their first level
  checks; the backlog's Confidence scores are re-scored on
  that evidence at the monthly review.
- **By Day 60** — at least two backlog entries have completed
  a full pre-registered measurement window and been judged
  (kept / reverted / superseded, with the judgement recorded
  in this file's change log); if Search Console has become
  readable, E-11's re-classification has replaced the
  structural classes with data-based ones.
- **By Day 90** — the first quarterly review
  (`GROWTH_LOOP.md`) compares the North Star's weekly level
  against the Day-30 baseline weeks — as absolute weekly
  counts with their windows named, not as a growth
  percentage — and decides whether the experiment programme
  continues as-is, narrows to the channels that show real
  arrival (search, referral, direct return), or pauses.

If Day 0 never occurs, the framework never starts, and the
correct report at any future date remains the one BASELINE
gave: growth is **unmeasured, not zero**.

## Change log

- 2026-11-19 (Phase G9): backlog created with 12 entries
  (E-01…E-12), the scoring model, the judging rules and the
  Day-0-anchored 30/60/90 framework. No entry is running;
  two are READY in the limited senses stated (E-06 lab watch,
  E-12 operational watch).
