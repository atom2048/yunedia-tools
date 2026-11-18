# UI-6 audit tooling (archival)

The custom scripts written for the UI-6 12-language copy audit
(2026-11-18, see `docs/design/I18N_COPY_AUDIT.md`). They were developed
in `~/workspace/.tmp/ui6-i18n-audit/` and are preserved here so the
audit can be re-run; the large intermediate outputs (55k-line JSONL
string dump, layout raw geometry, findings JSON) are **not** in git —
regenerate them by running the pipeline below.

Pipeline:

1. `node extract-strings.mjs > strings.jsonl` — dump every string
   instance from every locale dictionary / overlay in the source.
2. `python3 analyze-leaks.py` — identity-compare each non-English
   value against English, apply the exclusion rules, and emit leak
   candidates for hand adjudication.
3. `python3 terminology.py` — per-locale variant tables for the core
   action terms (save / download / copy / delete / clear / start /
   stop / reset …). Canonical forms live in
   `docs/design/I18N_GLOSSARY.md`.
4. `python3 state-copy-check.py` / `python3 followup-check.py` —
   verify sampled state/UX strings exist in all 12 locales in source
   **and** ship in the owning app's built `dist`.
5. `node layout-measure.mjs` + `python3 layout-compare.py` — local
   headless-Chromium geometry pass over sampled pages (en control,
   de, pt-BR, ar × 390px/320px): page overflow, clipped text, wrap
   deltas, RTL alignment signals. Requires built dists and the repo's
   Playwright install; it measures **local dist builds only** and
   says nothing about production.

Notes:

- Paths to the repo root and the `.tmp` workdir are hardcoded in the
  scripts, as written during the audit; adjust them before re-running
  in a different checkout.
- The repo-standard checks remain `scripts/i18n-audit.mjs` (key
  completeness) and `scripts/i18n-dist-scan.mjs` (built-page sentence
  leakage). These custom scripts complement them; they do not replace
  them.
- One-off exploratory probes from the audit session were not
  preserved.
