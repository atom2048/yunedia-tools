# Sharing design — Yunedia Tools 6.0, Phase G5 (2026-11-19)

How a user shares a tool — or a tool set up the way they need it —
with another person, under the platform's privacy rules. This phase
implements the mechanisms below and nothing else: no public posting,
no server-side share records, no social-graph features.

## The two mechanisms

### 1. Plain tool link

A button that copies the tool's own canonical URL (current locale
path, no query, no fragment). This is the referral baseline: before
this phase, no tool page offered any way to share the tool except
the browser's address bar. The link carries **nothing** but the
page address.

### 2. Share-state link (`#s=`)

A button that copies the page URL plus a fragment carrying the
tool's **non-sensitive configuration**: unit selections and a
numeric value (unit-converter), six numeric inputs (percentage),
timer durations (timer). The fragment format is the same family as
the cross-tool handoff (`#h=`, `packages/ui/src/handoff.ts`):
base64url of UTF-8 JSON, implemented in
`packages/ui/src/share-state.ts` with a 1,000-character JSON cap.

Why a fragment, never a query string: fragments are not sent in
HTTP requests, do not appear in server logs, and are not forwarded
by referrers. The receiving tool reads the fragment once on mount
and strips it with `history.replaceState`, exactly like the
handoff, so the state does not linger in the address bar or get
re-shared by accident.

## Safety rules (all enforced in code, not just documented)

- **Configuration only.** State fields are identifiers from fixed
  tables (unit ids) and numbers (values, durations). No tool shares
  text it processed, file names or contents, or any free-form user
  input. Timer labels — user text — are never shared; received
  timers get the default label.
- **Never secrets.** Nothing about passwords or credentials is
  shareable: the password generator gets no share control at all,
  and the QR tool's share button is not rendered on the Wi-Fi page
  or while the Wi-Fi tab is active, so no affordance next to a
  password field can look like it shares the Wi-Fi configuration.
  (The Wi-Fi QR *payload* was already excluded from persistence for
  the same reason; see AGENTS.md.)
- **Receiver-side validation.** Every consuming tool validates the
  decoded object against its own allowlist before applying
  anything: unit ids must exist in the unit tables, numeric fields
  must be short finite-number strings, timer durations must be
  integers between 5 seconds and 24 hours, at most 10 of them.
  A malformed or hostile link degrades to "no state", never to an
  error or unexpected behaviour.
- **Explicit action only.** A share link exists only after the
  user clicks the button and copies it; the site never sends,
  posts or shortens anything. Sharing onward is the user's own act
  in their own channels — which is also why no consent dialog or
  publish/revoke machinery applies: nothing is published anywhere,
  and "revoking" a copied link is the recipient deleting timers or
  ignoring the link. Received timers arrive **idle** (not started)
  and are deleted like any other timer.
- **Passive for measurement.** Applying shared state on load is a
  restore, not a task: it fires no analytics started/completed
  signals (METRICS_DEFINITIONS §3.4), and no share event was added
  to the closed G1 event set — a `share_action` hook belongs to
  the same owner-approval package as collection itself
  (ANALYTICS_PRIVACY.md §8), so this phase adds no event rather
  than widening the set on its own.
- **No dark patterns.** No forced watermark on any output, no
  share-or-else prompts, no pre-written promotional text injected
  into the clipboard: the clipboard receives the link, only the
  link. Result-copy buttons that already existed keep copying the
  result text exactly as before.
- **No dead ends.** The timer's share button renders only when at
  least one timer exists (there would be nothing to share), and
  the button never claims a copy that did not happen (the
  CopyButton interaction contract).

## Where the controls are (priority set first)

| Tool | Mechanism | State shared |
|---|---|---|
| unit-converter | `#s=` link, in the result panel next to Copy result | category, from-unit, to-unit, value |
| percentage | `#s=` link, below the three calculators | the six numeric inputs |
| timer | `#s=` link, under the preset row (only when timers exist) | timer durations in seconds, no labels |
| qr-generator | plain link, in the download row | — (never the QR content; hidden on the Wi-Fi tab/page) |
| text-counter | plain link, in the copy/clear row | — (never the counted text) |
| stopwatch | plain link, in the action row | — (laps stay in the existing CSV/copy exports) |

Shared implementation: `ShareLinkButton`
(`packages/ui/src/react/ShareLinkButton.tsx`) with labels from the
shared dictionary (`share.link` / `share.toolLink` / `share.copied`
in `packages/i18n`, all 12 locales). Unit tests:
`packages/ui/src/share-state.test.ts` (14 tests: round-trip, limit,
non-object rejection, fragment stripping, `#h=` non-interference).

## Deliberately not shared, per priority tool

- **pdf-tools, image-tools, image-ocr, background-remove**: the
  work product is the user's files; the existing downloads are the
  sharing channel. A link carrying anything about them is
  impossible by design (files never leave the device).
- **json-formatter, base64, data-convert, csv-workbench**: the
  content is arbitrary user text. Same-device continuation already
  exists as the `#h=` handoff chain (G3/G4); person-to-person text
  links would put pasted content — which is exactly what these
  tools are pasted with, including keys and payloads — into a
  bearer URL. Not built.
- **password-generator**: generated passwords must never travel in
  a link. No control.
- **workspace**: a personal dashboard over the user's own data;
  its URL alone identifies nothing shareable. No control.
- **qr-wifi**: see the secrets rule above. No control.

## Verification

Local real-operation harness (production build served locally,
Chromium, 390×844): for each state tool — set a non-default
configuration, copy the share link, open it in a fresh page,
assert the configuration is applied, the fragment is stripped,
and no analytics signal fires on load; for each plain-link tool —
assert the copied URL is the bare canonical URL; for qr-wifi —
assert no share control renders. Clipboard contents are read back
in the harness (clipboard permission granted to the local origin).
Results are recorded in the phase deploy log; as with G1/G3, this
verifies the production bundle's behaviour, not a live external
share (there is no server side to share through).
