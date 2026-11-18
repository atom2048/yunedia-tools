# MOBILE_UX.md — Phase UI-5 Mobile Audit (measurement only)

Audit date: 2026-11-18. Scope: all 17 apps at the UI-4 generation,
measured against the **local dist builds** (verified current: no
`apps/*/src` or `packages/*/src` file is newer than the dists, and the
working tree matches the UI-4 commit). No code was changed for this
audit; this document is the UI-5 input, not a fix log.

Method, in brief (full detail in §8): each app's dist served on its own
local origin (the `scripts/capture-design-baseline.mjs` approach),
headless Chromium via Playwright, service workers blocked, reduced
motion emulated, clock frozen on time pages. Widths 320 / 360 / 390 /
768 with viewport heights 700 / 740 / 844 / 1024. 25 surfaces, 94
page loads, every load HTTP 200. Probe script and raw results:
`~/workspace/.tmp/ui5-mobile-audit/probe.mjs`,
`~/workspace/.tmp/ui5-mobile-audit/results.json` (plus
`verify-details.mjs` for the header-structure and paint breakdown
checks cited below).

Definitions used throughout:

- **Overflow** = `max(documentElement.scrollWidth, body.scrollWidth)
  − innerWidth`, in px. 0 means no horizontal page scroll.
- **Touch-target violation** = a visible interactive element
  (`a[href]`, `button`, `input`, `select`, `textarea`,
  `[role=button|tab|switch|checkbox|radio]`) whose width **or**
  height is < 44px. "Visible" is effective visibility: the
  opacity/display/visibility chain of all ancestors is checked
  (closed header menus sit at container `opacity: 0` with fully
  sized children and are correctly excluded), as is content of a
  closed `<details>` outside its `<summary>`.
- The `.yt-skip-link` (left: −9999px by design) appears in raw
  offender lists with a large *leftward* overshoot; it never extends
  `scrollWidth` in LTR and is excluded from the offender discussion.

---

## 1. Re-verification of UI-0 / UI-1 findings

The UI-0 baseline findings were re-measured, not assumed:

| UI-0 finding | Status now (measured) |
|---|---|
| F1 — PDF tools @390 overflow +298px | **Still fixed.** pdf-tools overflow = 0 at 320 / 360 / 390 / 768 (the UI-1 `.yt-segmented` internal scroll holds at every width). |
| F2 — RTL pages overflow ≈10,389px | **Still fixed.** portal-home-ar @390 overflow = 0; clock-ar @390 overflow = 0. (A different, new language-menu defect exists at 320 LTR — §5.) |
| Portal home height @390: 56,531px | **UI-3 improvement holds.** Measured 12,330px @390 — exactly the UI-3 post-redesign figure. No regression. |
| /workspace height @390: 32,916px | **Grew.** Measured 39,631px @390 (42,817px @320). The UI-4 JS diet did not shorten the page; Template H card markup made the tool list taller. Scroll-length observation only, not a layout defect. |
| Header wraps to 3 rows @320, 2 rows @390 | **Unchanged.** See §4 — this was never addressed by UI-1…UI-4. |

---

## 2. Horizontal overflow findings

Overflow is now rare: **7 surface×width findings across 4 surfaces**
(4 surfaces at 320, 2 at 360, 1 at 390, 0 at 768). Every other
surface — including pdf-tools, both editors, paint, flashcards, the
share entry form and both RTL surfaces — measures 0 at all widths.

| Surface | @320 | @360 | @390 | @768 | Offending element (measured rect) |
|---|---|---|---|---|---|
| schedule-home (`/`) | **66** | **36** | **6** | 0 | Slot-row "Remove" buttons (`button.ytui-btn--secondary`, 95px wide): right edge at 386 / 396 / 396 against viewports 320 / 360 / 390. The label + Remove row does not wrap or shrink. |
| audio-editor (`/audio/editor/`) | **48** | **8** | 0 | 0 | `input#yt-editor-files` — the file input is a fixed 312px wide starting at left 56, right edge 368. It does not shrink with the viewport. |
| color (`/color/`) | **22** | 0 | 0 | 0 | The HSL fieldset rows (`div.yt-row` inside `fieldset`, right edge 342): the row's number input (`input.yt-input`, 84px) is pushed past the edge at 320 only. |
| video-trim (`/trim/`) | **16** | 0 | 0 | 0 | `select#vp-trim-mode` — 297px wide, right edge 336 at 320. |

Notes:

- schedule-home is the only surface that overflows at **390** — the
  most common real device width — and it overflows at every mobile
  width. The Remove button is the primary destructive action of the
  slot editor and sits mostly off-screen at 320: it starts at
  left 291, so only 29 of its 95px are inside the 320 viewport.
- audio-editor's offender is the file-picker input itself, i.e. the
  first control of the tool.
- No offender is inside a horizontally scrollable container
  (`containedBy` was null for all) — each one genuinely scrolls the
  page.

---

## 3. Touch targets

665 violation instances summed over surface×width at mobile widths,
but they collapse into a small number of repeated patterns. The
platform's chrome is consistent, so most violations are the *same*
shared elements on every page.

### 3.1 Shared patterns (present on nearly every surface)

| Element | Measured size | Where |
|---|---|---|
| Header search link `a.yt-nav-search` ("Search tools") | **38 × 44** (width 6px short) | Every tool page (20 targets audited per page include it once) |
| Shared text inputs / selects (`.ytui-input`, `.ytui-select`) | height **43.6** (0.4px short) | memo search, flashcards deck name, schedule title/organizer, file-share room code, finance inputs, timer label/duration inputs, fun difficulty select, asset currency select (79 × 43.6) |
| Footer links "About" / "Status" | **40.8 × 44** / **42.2 × 44** (width short) | Every page |
| Skip link `a.yt-skip-link` | 144.8 × **41.6** | Every page. Keyboard-only by design (off-screen until focused); recorded for completeness, not treated as a touch defect. |
| Segmented buttons `.ytui-segmented-btn` | height **39.5** | clock (Digital/Analog/World, 74–82 wide), pdf-tools (Merge/Split/Rotate/Extract pages/PDF to images, 63–133 wide) |

### 3.2 Worst offenders (smallest measured targets)

| # | Element | Size | Surface |
|---|---|---|---|
| 1 | "Keep screen on" checkbox (`input[type=checkbox]`, native rendering) | **13 × 13** | clock (also clock-ar). Caveat: the input sits inside its `<label>`, so the label text is tappable too; the box itself measures 13×13. |
| 2 | Leaflet attribution links ("Leaflet", "OpenStreetMap") | 51 × **14**, 85 × **14** | map-home (third-party control defaults) |
| 3 | Range inputs — color H / S / L sliders (`input[type=range]`) | 129–138 × **16** | color, all widths |
| 4 | Range input — paint brush size (`input#yt-paint-size`) | 130–200 × **16** | paint, all widths |
| 5 | Text links 22px tall — portal category headings + "View all" (23–23.5), workspace tool list, video-home tool links | ×× **22–23.5** | portal-home (27 violations of 125 targets), portal-workspace (22 of 343), video-home (15 of 27) |
| 6 | Paint colour swatches (`button`, 12 of them) | **26 × 26** | paint |
| 7 | Video-trim mode select (`select#vp-trim-mode`) / start & end inputs | 297 × **24** / 231 × **25.6** | video-trim |
| 8 | Audio-editor file input (`input#yt-editor-files`) | 312 × **25.6** | audio-editor (also the §2 overflow offender) |
| 9 | Leaflet zoom in / out (`a.leaflet-control-zoom-in/out`) | **30 × 30** | map-home (third-party defaults) |
| 10 | Paint tool buttons (Pen / Eraser / Line / Rectangle / Ellipse) + colour input | 60–102 × **40**, 52 × **38** | paint |

Paint is the densest work surface audited: **23 of its 36 targets**
violate at every mobile width (12 swatches at 26×26, brush range at
16px tall, five tool buttons at 40px tall, the colour input at 38px,
plus the shared chrome items).

Per-surface counts for every width are in the appendix (§9).

---

## 4. Header

The header is one shared component (`.yt-header`) and measures
identically on all 25 surfaces:

| Width | Header height | Visual lines (verified structurally) |
|---|---|---|
| 320 | **151px** | 3 — brand line (44px) + nav wrapped to two lines (`.yt-nav` height 92px) |
| 360 | **151px** | 3 — same wrap as 320 |
| 390 | **103px** | 2 — brand line + one nav line (`.yt-nav` height 44px) |
| 768 | 57px | 1 |

Structure verified directly on portal-home and clock
(`header-inspect.mjs`, `verify-details.mjs` in the audit folder):
`.yt-header-inner` holds `.yt-brand` (top 6, height 44) and `.yt-nav`
(top 52); at ≤360 the nav itself wraps to two 44px lines.

Consequences, measured against the audit viewport heights: at 320
the header occupies 151 of 700px = **21.6%** of the screen before
any content; at 390 it is 103 of 844px = 12.2%. This is the UI-0
state, unchanged — UI-1…UI-4 tokenised the header's contents but
never addressed the wrap.

---

## 5. Dialogs and menus

### Command palette (`div.yt-palette`)

Tested on portal-home @320 and @390 and portal-workspace @390
(Ctrl+K):

- **Fits the viewport** at both widths: rect 304×684 at (8,8) in a
  320×700 viewport; 374×828 at (8,8) in a 390×844 viewport. It is a
  near-full-height sheet (viewport height − 16px).
- The dialog element itself reports `overflow-y: hidden` and is not
  the scroller; the results list inside scrolls (focus stepped
  through 12 options without the dialog moving).
- **Focus stays inside**: 12 Tab presses cycled through palette
  options, never escaping to the page. Escape closes it.
- After Escape, focus lands on `body`. The palette was opened from
  the keyboard with `body` focused, so this restores the pre-open
  state; focus *restoration to a clicked trigger* was not exercised
  (the header search control on the portal is the search field
  itself, not a palette button).
- **The palette does not exist on tool subdomains**: Ctrl+K on
  clock @390 and pdf-tools @390 opens nothing (no `[role=dialog]`
  appears). Search on tool pages remains the header's "Search
  tools" link to the portal — the UI-0 observation, still current.

### Language menu (`.yt-lang-menu`, header chrome on every app)

Opened via the header language button on portal-home:

- @390: rect 160×546 at (174, 102) — fits the viewport. Items
  measure 142×44 (exactly at the 44px floor).
- @320: **rect x = −41** — the menu opens 41px off the left edge of
  the viewport (`fitsViewport: false`). The menu is 160px wide, so
  ~26% of it, including the start of every language label in LTR,
  is clipped. The menu is not internally scrollable; its 546px
  height (12 items × 44px + chrome) ends at y = 696 in a 700px
  viewport — 4px of slack.
- Because the header is shared, this defect is platform-wide at
  320, not portal-specific. Only the portal instance was opened;
  the component and its positioning are the same everywhere.

### Other dialogs

No other surface in the audit set presents a dialog in its initial
state, and no surface-specific dialog (paint export, flashcard
deck management) was driven — see §7 for what was not exercised.

---

## 6. Surfaces that could not be fully exercised

Layout was measured on all 25 surfaces. The following states were
**not** exercised, for environment reasons — not skipped by choice:

- **map-home** — OpenStreetMap tiles are unreachable from this VM,
  so the map area renders without tiles. Leaflet controls
  (zoom, attribution) were measured in their rendered positions;
  tile-dependent pan/zoom behaviour was not exercised.
- **ai-image-classification** — the on-device model is fetched from
  the Hugging Face CDN, unreachable here. The page was measured in
  its pre-model state; the results list after a real classification
  was not exercised.
- **file-share** — the entry form was measured. Room creation talks
  to the production live worker, unreachable from the local
  browser; the connected / transferring state was not exercised
  (same boundary recorded in UI-4 WS-5).
- **audio-editor** — measured with no file loaded. The post-load
  waveform/editing state was not exercised.
- **video-trim** — measured in the idle state; an ffmpeg.wasm
  processing run was not repeated for this audit.
- **paint** — toolbar and canvas measured in the idle state; the
  canvas is a pointer surface (drawing is not a touch-target
  question), and no export dialog was opened.
- **study / ai "homepages"** — neither app has one by design; the
  entry surfaces audited are flashcards and image-classification.
- **Software-keyboard behaviour** — **unverifiable in this
  harness.** Headless Chromium does not emulate a mobile software
  keyboard, so viewport shrinkage / `visualViewport` resize on
  keyboard open, and whether fixed elements or the palette stay
  usable with the keyboard up, cannot be measured locally. This
  needs a real-device pass in UI-5.
- **Safe-area insets** — no notch / home-indicator emulation was
  applied; `env(safe-area-inset-*)` behaviour is unverified.

---

## 7. Prioritised fix list for UI-5

### P1 — blocks or breaks operation

1. **schedule-home slot rows overflow at every mobile width**
   (66px @320, 36px @360, 6px @390). The Remove button is pushed
   off the right edge; at 320 only ~29 of its 95px are on screen.
   The slot row needs to wrap or the button needs to move below
   the label on narrow widths. (§2)
2. **Language menu opens off-screen at 320** (x = −41, ~26%
   clipped, on the shared header → every app). The menu's anchor
   positioning must clamp to the viewport. (§5)

### P2 — hard to tap or hard to use

3. **audio-editor file input overflow** @320 (48px) / @360 (8px):
   `input#yt-editor-files` is a fixed 312px; make it width-fluid.
   Its 25.6px height is also far under the target floor. (§2, §3)
4. **color HSL rows overflow @320** (22px): the row + number input
   need to shrink/wrap below ~340px. (§2)
5. **video-trim mode select overflow @320** (16px) and the trim
   form's compact controls: select 24px tall, start/end inputs
   25.6px tall. (§2, §3)
6. **Header height at mobile widths**: 151px (3 lines) at 320/360
   and 103px (2 lines) at 390 — 21.6% of a 320×700 screen. The nav
   wrap is the single largest consumer of mobile vertical space
   platform-wide. (§4)
7. **Paint toolbar targets**: 12 swatches at 26×26, tool buttons
   at 40px tall, brush-size range at 16px tall, colour input at
   38px — on the most touch-centric surface in the platform.
   (§3.2)
8. **Range inputs are 16px tall** (color H/S/L, paint brush size):
   native range rendering with no enlarged hit area, on controls
   that need fine motor precision. (§3.2)
9. **Clock "Keep screen on" checkbox at 13×13** — enlarge the
   toggle (switch pattern or padded label target). (§3.2)
10. **Segmented buttons at 39.5px tall** (clock, pdf-tools) —
    the shared `.ytui-segmented-btn` needs a 44px mobile height.
    (§3.1)
11. **Shared form-control height 43.6px** (`.ytui-input` /
    `.ytui-select`) — 0.4px under the floor on every form in the
    platform; one token change fixes all of them. (§3.1)
12. **Header search link at 38px wide** (`a.yt-nav-search`) on
    every tool page. (§3.1)

### P3 — polish

13. **Dense 22–23.5px text links**: portal category headings and
    "View all" links, the workspace tool list, video-home tool
    links, footer About/Status (40.8 / 42.2px wide). Line-height
    padding on list-style links would fix the class. (§3)
14. **Leaflet defaults on map**: zoom buttons 30×30, attribution
    links 14px tall — third-party CSS, fixable with scoped
    overrides if UI-5 chooses to. (§3.2)
15. **No command palette on tool subdomains** (Ctrl+K inert on
    clock / pdf-tools): a consistency gap vs. the portal, where
    search is a link away instead. (§5)
16. **/workspace page length @390 grew** to 39,631px (UI-0:
    32,916px) despite the UI-4 JS reduction — worth a scannability
    look (section anchors / collapse) rather than a layout fix.
    (§1)
17. **Skip link height 41.6px** when focused — 2.4px under the
    floor for a keyboard-critical element. (§3.1)

---

## 8. Method detail

- **Builds**: local dists, verified current before measuring (no
  source file under `apps/*/src` or `packages/*/src` is newer than
  the dist markers; `apps/dev/public/speed-payload.bin` present at
  exactly 5,242,880 bytes). No rebuild was needed and none was run.
- **Serving**: one static server per app dist on 127.0.0.1,
  directory-index resolution, the same approach as
  `scripts/capture-design-baseline.mjs`. Multi-subdomain apps are
  measured at their in-dist paths (`/clock/`, `/pdf/`, …) on the
  app origin.
- **Contexts**: `colorScheme: light`, `reducedMotion: reduce`,
  `serviceWorkers: block`, locale en-US (ar-EG for the two RTL
  surfaces). Clock/timer pages measured with the page clock frozen
  at 2026-11-17T10:30:45+09:00 (the UI-0 baseline instant).
- **Settle**: navigation `load` + React-container detection (8s
  tolerance) + `document.fonts.ready` + 400ms before measuring.
  All 94 loads returned HTTP 200.
- **Measurements** (all in-page, `getBoundingClientRect` based):
  overflow as defined above; offender elements = visible elements
  whose rect extends past the viewport's left/right edge, with a
  check whether an ancestor scrolls horizontally (none did);
  touch targets per §3 definitions; header height from the
  `.yt-header` rect and line structure from its children.
- **Dialog tests**: Ctrl+K, 600ms settle, dialog rect/fit/scroll
  state, 12 Tab presses with active-element tracking, Escape,
  post-close focus. Language menu opened by clicking the header
  language button; item sizes recorded while open.
- **Known measurement limits**: the palette's internal list
  scrolling is inferred from focus movement (the dialog element
  itself is `overflow-y: hidden`); page heights are
  `documentElement.scrollHeight` in the local empty state (no
  saved decks, favourites or recents beyond defaults).

## 9. Appendix — per-surface × width matrix

Overflow px / touch-target violations of total targets, per surface:

| Surface | @320 | @360 | @390 | @768 |
|---|---|---|---|---|
| portal-home | 0 / 27 of 125 | 0 / 27 of 125 | 0 / 27 of 125 | 0 / 26 of 125 |
| portal-workspace | 0 / 22 of 343 | 0 / 22 of 343 | 0 / 22 of 343 | 0 / 21 of 343 |
| portal-home-ar | — | — | 0 / 27 of 125 | — |
| clock | 0 / 8 of 20 | 0 / 8 of 20 | 0 / 8 of 20 | 0 / 7 of 20 |
| clock-ar | — | — | 0 / 8 of 20 | — |
| timer | 0 / 8 of 28 | 0 / 8 of 28 | 0 / 8 of 28 | 0 / 7 of 28 |
| calc-home | 0 / 4 of 36 | 0 / 4 of 36 | 0 / 4 of 36 | 0 / 3 of 36 |
| finance-home | 0 / 9 of 20 | 0 / 9 of 20 | 0 / 9 of 20 | 0 / 8 of 20 |
| memo | 0 / 5 of 20 | 0 / 5 of 20 | 0 / 5 of 20 | 0 / 4 of 20 |
| text-tools | 0 / 4 of 25 | 0 / 4 of 25 | 0 / 4 of 25 | 0 / 3 of 25 |
| json-editor | 0 / 4 of 22 | 0 / 4 of 22 | 0 / 4 of 22 | 0 / 3 of 22 |
| markdown-editor | 0 / 5 of 16 | 0 / 5 of 16 | 0 / 5 of 16 | 0 / 4 of 16 |
| pdf-tools | 0 / 12 of 21 | 0 / 12 of 21 | 0 / 12 of 21 | 0 / 11 of 21 |
| image-tools | 0 / 4 of 12 | 0 / 4 of 12 | 0 / 4 of 12 | 0 / 3 of 12 |
| color | **22** / 15 of 31 | 0 / 15 of 31 | 0 / 15 of 31 | 0 / 14 of 31 |
| paint | 0 / 23 of 36 | 0 / 23 of 36 | 0 / 23 of 36 | 0 / 22 of 36 |
| flashcards | 0 / 5 of 14 | 0 / 5 of 14 | 0 / 5 of 14 | 0 / 4 of 14 |
| fun-games | 0 / 5 of 14 | 0 / 5 of 14 | 0 / 5 of 14 | 0 / 4 of 14 |
| audio-editor | **48** / 5 of 16 | **8** / 5 of 16 | 0 / 5 of 16 | 0 / 4 of 16 |
| ai-image-classification | 0 / 4 of 14 | 0 / 4 of 14 | 0 / 4 of 14 | 0 / 3 of 14 |
| schedule-home | **66** / 6 of 22 | **36** / 6 of 22 | **6** / 6 of 22 | 0 / 5 of 22 |
| file-share | 0 / 5 of 15 | 0 / 5 of 15 | 0 / 5 of 15 | 0 / 4 of 15 |
| map-home | 0 / 8 of 19 | 0 / 8 of 19 | 0 / 8 of 19 | 0 / 7 of 19 |
| video-home | 0 / 15 of 27 | 0 / 15 of 27 | 0 / 15 of 27 | 0 / 14 of 27 |
| video-trim | **16** / 7 of 20 | 0 / 7 of 20 | 0 / 7 of 20 | 0 / 6 of 20 |

Raw data: `~/workspace/.tmp/ui5-mobile-audit/results.json`.
Probe: `~/workspace/.tmp/ui5-mobile-audit/probe.mjs`.
