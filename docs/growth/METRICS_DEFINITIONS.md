# Metrics definitions — Yunedia Tools 6.0

Definitions for the 6.0 growth programme. The North Star is
defined first; supporting metrics follow. Every definition states
what counts, what does not, and how the number can be wrong.

**Status (2026-11-19, Phase G0): the North Star is NOT measured.**
No event pipeline exists today — no analytics beacon is enabled
and no first-party completion events are fired anywhere in the
17 apps. The definitions below are the contract the Phase G1
instrumentation must implement; until it ships and is verified,
any Successful Tool Sessions figure would be fabrication, and
none is quoted in `docs/growth/BASELINE.md`.

## 1. North Star — Successful Tool Sessions

**Definition.** A Successful Tool Session is a tool-use episode
in which the processing the user intended **completed
successfully**. One episode = one visit to one tool, from the
tool becoming usable to the user leaving or the completion
firing. A session is successful if it contains **at least one**
successful completion (see §3 for how completions are also
counted separately).

### 1.1 What counts as a completion, by category

A completion is the tool's own success signal — the moment the
user's intended output exists and is usable:

| Category | Completion = |
|---|---|
| Calculators / converters | A valid result computed from the user's input and displayed (not the empty/invalid state) |
| PDF tools | The processing run finishes and the output file is generated (download offered or completed) |
| Image tools | The edit/conversion finishes and the resulting image is rendered/exportable |
| QR generator | A QR code is successfully generated from the user's content |
| QR reader | A code is successfully decoded |
| Timers / stopwatch / pomodoro | The measurement runs and, for countdowns, fires its completion normally; for stopwatch, a measurement is taken and stopped by the user with a recorded result |
| Text / dev tools (JSON, Markdown, Base64, diff, regex…) | The transform/validation runs on the user's input and produces its output (formatted text, decoded output, match results, a definitive valid/invalid verdict) |
| File tools (convert/compress) | The output file is produced successfully |
| Workflow Studio | A workflow run finishes with all required steps successful |
| Generators (password, random…) | A value is generated and presented (generation is the intent) |

The per-tool completion signal must be named in the tool's
instrumentation change; "the user clicked something" is never a
completion signal.

**Reactive tools (amendment, 2026-11-19, Phase G3).** Some tools
have no Run button: counters and converters recompute on every
keystroke (text counter, unit converter, percentage calculator).
For these, a completion is the **first time in the session that
a valid result is computed from input the user entered in this
session** — typed, pasted, explicitly handed off from another
tool, or set by changing a control. One completion per episode
is counted for such a tool (later edits are the same operation
continuing, not new operations). A result displayed on load
from default or restored values is passive and counts nothing
(§3.4). This resolves the ambiguity G1 §7 reserved for a
definitions decision; the instrumentation that relies on it is
recorded in `docs/growth/ANALYTICS_PRIVACY.md` §11.

### 1.2 What never counts

- A page view, a tool page load (`tool_open` alone).
- A button press, an input focus, a tab switch.
- A started operation that errors (`tool_failed`) or is still
  running when the user leaves.
- An empty-input "success" (e.g. formatting an untouched empty
  editor, converting with no file loaded).
- Anything performed by bots, CI or internal audits (see §4).

### 1.3 Supporting events (the minimum set)

`tool_started` (first meaningful input/action), `tool_completed`
(the §1.1 signal), `tool_failed` (an error state shown to the
user), `tool_cancelled` (user-initiated abort). Result actions
(`result_copied`, `result_downloaded`) and product events
(`favorite_added`, `workflow_completed`, `share_action`,
`internal_tool_navigation`) are defined for later phases and are
not part of the North Star. Events carry only: tool ID, event
type, app, locale, coarse device class, and a timestamp bucket.
**Never** input text, file names or contents, QR contents,
passwords, JWTs, health data, or any persistent identifier (per
`AGENTS.md` persistence rules and the 6.0 privacy conditions).

**Amendment (2026-11-19, Phase G1 — see
`docs/growth/ANALYTICS_PRIVACY.md` §2.2):** the wire payload
additionally carries an **ephemeral episode key**: a random
128-bit value generated in memory at page load, never written
to any client-side storage, and transmitted only to the
first-party collector. It exists because the North Star's unit
is the *episode* (one page view), and raw event counts cannot
distinguish "three completions in one episode" from "three
episodes with one completion each" — without it, Successful
Tool Sessions is not computable from daily aggregates. The
collector stores only a SHA-256 hash of (UTC day ‖ episode
key) in a transient table purged within 48 hours, solely to
count distinct episodes and successful episodes per day; the
key itself is never stored, never leaves the collector's
request handling, and cannot identify a person, a device or a
browser — a new page view always generates a new key. This is
an episode identifier, not a persistent identifier, and the
prohibition above stands unchanged.

## 2. Derived rates

- **Tool Completion Rate** = successful completions ÷
  `tool_started`, per tool and overall. The denominator excludes
  `tool_cancelled` (§3.3).
- **Failure Rate** = `tool_failed` ÷ (`tool_started` −
  `tool_cancelled`).
- **Successful Tool Sessions** (the North Star) counts sessions
  with ≥1 completion; **Completions per Successful Session** is
  a diagnostic, never the headline.

## 3. Edge cases

### 3.1 Multiple operations in one session
Each distinct completed operation fires its own `tool_completed`
and counts toward completions; the session still counts **once**
toward Successful Tool Sessions. Repeating the identical
operation (e.g. re-generating with unchanged input) counts as a
completion each time it is explicitly run — the intent was
re-executed — but instrumentation must not fire on passive
re-renders or state restores.

### 3.2 Long-running operations
Completion is judged by the operation's own success signal, not
by a time cap. A timer set for 60 minutes that fires normally is
a success even if the tab was backgrounded; a video conversion
that finishes after several minutes is a success when its output
exists. An operation still running at tab close is neither
success nor failure — it is unobserved, and §5 accounts for it.

### 3.3 Intentional interruption
A user cancelling an operation (cancel button, clearing input,
navigating away mid-run on purpose) fires `tool_cancelled` and
is **excluded from both the success and failure counts** — the
user changed their mind; the tool did not fail. Only errors the
tool surfaces (invalid output, exceptions, failed processing)
count as `tool_failed`.

### 3.4 Restored state
A tool that restores yesterday's input from `@yunedia/state`
has not completed anything. Completion requires a fresh
execution in this session. A restored *result* is a view, not a
completion.

## 4. Separating real users from bots, CI and internal audits

Policy, in order of strength:

1. **By construction**: audits and smoke checks fetch pages and
   assert rendering; they do not perform completions, so they
   cannot create `tool_completed` events. Events fire only on
   the real completion interaction path.
2. **Known automation**: events are not fired when the browser
   is automation-controlled (`navigator.webdriver`) or when the
   user agent matches the project's own check scripts
   (`yunedia-tools-link-check`, Playwright defaults). This is a
   filter on our own traffic, not a fingerprint of users.
3. **Residual contamination is acknowledged, not hidden**:
   GitHub Actions functional E2E does complete a small number of
   real operations against production. That volume is bounded
   (the E2E suite's functional specs) and is reported alongside
   the metric whenever it is quoted, until/unless the suite is
   excluded by rule 2.
4. Zone-level Cloudflare aggregates (requests, page views) are
   **never** used as a user metric: `BASELINE.md` §3.2 shows
   they are dominated by internal and bot traffic.

No IP addresses or persistent identifiers are stored for this
separation; if a separation question cannot be answered without
them, it stays unanswered.

## 5. Aggregation error — how the number can be wrong

- **Event loss**: a completion immediately followed by tab close
  can lose its event (sendBeacon mitigates, does not eliminate).
  The bias is downward and grows for fast-exit tools.
- **Client-only processing**: most Tools run entirely on-device;
  a completion is known only if the client reports it. Offline
  (service-worker) usage may report late or never.
- **Duplicate risk**: retries and double-submits can double-fire;
  instrumentation must debounce per operation instance.
- **Denominator fuzziness**: `tool_started` depends on each
  tool's "meaningful input" definition; cross-tool comparisons
  of Completion Rate are indicative, not exact.
- **Sampling**: any figure sourced from Cloudflare adaptive
  datasets is a sampled estimate; figures from exact datasets
  (1d groups, Workers invocations) are counts. The source
  dataset is named wherever a figure is quoted.
- **Small numbers**: at current traffic levels, daily rates are
  noise. Report weekly aggregates and absolute counts alongside
  any rate; never a growth percentage on a near-zero denominator.

## 6. Other 6.0 metrics (definitions, sources)

| Metric | Definition | Source | G0 status |
|---|---|---|---|
| Organic Search Clicks / Impressions / CTR / Position | As reported by the engines | GSC, Bing Webmaster | 未取得 (`BASELINE.md` §2) |
| Indexed Valuable Pages | URLs indexed **and** serving a real tool or guide (excludes utility/duplicate URLs) | GSC Pages report | 未取得 |
| Returning Usage | Share of usage episodes from a device that used any tool in a prior 7-day window, measured without persistent IDs (privacy design is a G1 decision) | G1 analytics | 未取得 — definition provisional until the privacy design lands |
| Referral Traffic | Sessions arriving from an external referrer | G1 analytics (Web Analytics referrers) | 未取得 |
| Core Web Vitals (field) | p75 LCP/INP/CLS from real visits | RUM / Web Analytics | 未取得 — lab values only today |
| Error Rate (product) | `tool_failed` share (§2) | G1 events | 未取得 |
| Error Rate (delivery) | 5xx share of responses | Cloudflare GraphQL | Measured as window aggregate (`BASELINE.md` §3.3), dominated by the launch period |
| Worker Resource Usage | `workersInvocationsAdaptive`, account/day vs the 100,000 free allowance | Cloudflare GraphQL | Measured (`BASELINE.md` §4) |
| Revenue | AdSense-reported, only after approval and enablement | AdSense | Not applicable — ads disabled, no Publisher ID |

## 7. Change control

A definition changes only by editing this file in the same
change that alters the instrumentation, with the reason recorded.
Historical figures are never restated under a new definition
without naming both definitions and the switch date.

Change log:

- 2026-11-19 (Phase G1): §1.3 amended to add the ephemeral
  episode key to the wire payload, with the reason recorded in
  §1.3 itself. No metric definition changed; the key is the
  mechanism that makes the existing North Star unit (the
  episode) countable. Instrumentation:
  `docs/growth/ANALYTICS_PRIVACY.md`.
- 2026-11-19 (Phase G3): §1.1 amended with the reactive-tools
  rule above (first valid result from the user's own in-session
  input; one completion per episode), so the run-button-less
  counters and converters can be instrumented without
  improvising a signal per tool. Instrumentation:
  `docs/growth/ANALYTICS_PRIVACY.md` §11.
