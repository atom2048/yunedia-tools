# Design baseline — Yunedia Tools 5.0, Phase UI-0

Before-state screenshots for the 5.0 design program ("Precision
Utility"), captured before any 5.0 design change. Every later redesign
step compares against these files under the same conditions.

## Build and environment

- **Build commit:** `914ed2d47e80059b4e52bef415fe890488915be4`
  (local `main` HEAD at capture time: "Phase U complete (4.0)").
- **Capture date:** 2026-11-17 (JST).
- **Source:** each app's local `dist/` from `pnpm -r build` at that
  commit, served by a static file server on its own local origin
  (production URLs are unreachable from shell-launched browsers in
  this VM; multi-subdomain apps serve their `/<prefix>/` paths from
  the same dist, mirroring the production host routing).
- **Browser:** Chromium 159.0.8154.6 (Playwright, playwright-core
  1.65.1, local headless). One browser only — the baseline is a
  design reference, not a cross-browser verdict. Fonts are the
  platform system stack (no webfonts), so type renders as on Linux;
  other OSes will kern slightly differently.
- **Capture tool:** `scripts/capture-design-baseline.mjs`
  (re-runnable; `--only <substring>` re-captures a subset,
  `--browser` selects the engine).
- **Totals:** 100 screenshots, 17 pages, ≈59 MB. All 100 returned
  HTTP 200 and were pixel-checked to contain real content (no blank
  captures remain — see the RTL note below for the ones that
  initially came out blank and were re-captured).

## Method

- Reduced-motion emulation on every context; service workers
  blocked; screenshot taken after `load`, React hydration
  (a `__reactContainer` key present, 8 s tolerance), and
  `document.fonts.ready`, plus a 350 ms settle.
- **Full-page** screenshots: portal home, portal /my, portal
  /workspace at widths 390 and 1440 (20 files). **Viewport**
  screenshots everywhere else. Viewport heights: 320→700, 360→740,
  390→844, 768→1024, 1024→768, 1440→900.
- Widths: portal home at 320/360/390/768/1024/1440; every other page
  at 390 and 1440. Locales: en everywhere; ja and ar additionally
  for portal home, clock, and calculator (at 390 and 1440).

### Theme method — verified

Theme was set the way the app itself persists it: the
`yunedia-tools-prefs` cookie (`{v:1, theme:"light"|"dark"}`,
URL-encoded JSON) on each app origin, plus matching Playwright
`colorScheme` emulation (the apps' default mode is System, so the
two agree). After load, every capture was checked against
`document.documentElement.dataset.theme`: **100/100 matched the
requested theme; the UI fallback (clicking the theme menu) was never
needed.**

### Clock freeze

Clock and timer pages (16 captures) used `page.clock.install()` +
`pauseAt()` fixed at **2026-11-17T10:30:45+09:00** before navigation.
Verified visually: the clock renders 01:30:45 with seconds held at
:45 (the headless browser's zone is UTC, so 10:30:45 JST shows as
01:30:45 UTC) and the date line reads Tuesday, November 17, 2026 —
in Arabic on the ar page.

### RTL capture adjustment (disclosed)

On RTL (ar) pages, Chromium extends the scrollable area to cover
the off-screen skip link (`.yt-skip-link` at `left:-9999px`) and the
closed header menus, giving `scrollWidth` ≈ 10,389 px at any
viewport width. Playwright then captures from that empty off-screen
region — viewport screenshots come out blank and full-page canvases
come out ~11,000 px wide. For the 12 ar captures, the script
therefore injects `.yt-skip-link,.yt-lang-menu{display:none}` right
before the screenshot (flagged `offscreenHiddenForCapture` in the
capture log). Both elements are invisible in that state (off-screen
/ closed), so no visible pixel changes. The underlying product
issue — RTL pages exposing a ~10,000 px sideways-scroll region — is
audit finding F2 below, not something this baseline hides.

## Caveat — local build vs production

These are locally built dists of `main`, not screenshots of the live
site. They are equal to production for the 8 apps redeployed in
Phase U final (time, calc, dev, media, qr-text, sensors, video,
visual). The other apps' production builds are the 3.0-final
generation, so tiny production/local differences may exist outside
design-relevant areas. External content that needs the network
(e.g. OpenStreetMap tiles on the map page) cannot load in this VM
and appears blank in the captures; that is an environment limit,
not the production rendering.

## Audit evidence noticed while capturing

- **F1 — PDF tools: real horizontal overflow at 390 px.** The
  `.yt-segmented` tab bar is 649 px wide inside a 390 px viewport
  (overflow +298 px, both themes): the "PDF to images" tab is cut
  off mid-word and the page scrolls sideways. Later tabs are
  effectively unreachable without horizontal scrolling.
  (`pdf-tools-w390-*.png`)
- **F2 — RTL pages expose a ~10,000 px sideways-scroll region.**
  `scrollWidth` ≈ 10,389 px on every ar page at every width, caused
  by `.yt-skip-link` positioned at `left:-9999px` (plus the closed
  `.yt-lang-menu` at negative inline offsets). In LTR the same
  elements cause no overflow. This also breaks naive
  overflow measurement and full-page capture tooling.
- **F3 — Portal home is extremely long.** Full-page height at
  390 px: 56,531 px (en), 52,872 px (ja), 51,937 px (ar); at
  1440 px: 20,209 px (en). The undifferentiated all-tools list
  dominates the page — direct evidence for the 5.0 portal redesign
  (search-first, curated sections).
- **F4 — Workspace page is also very long:** 32,916 px full-page
  at 390 px (dashboard widgets followed by the full tool list; the
  Workflow Studio lives on this page below the dashboard sections).
- **F5 — Header wraps awkwardly on small screens.** At 320 px the
  header takes three rows (the theme toggle drops onto its own
  line); at 390 px it takes two rows. Header height competes with
  content on exactly the screens 5.0 Phase UI-5 targets.
  (`portal-home-w320-light-en.png`)
- **F6 — Map page tiles blank in this environment** (OSM
  unreachable from the VM). Layout, search, and controls render
  intact; not a product defect. (`map-w390-light-en.png`)
- **F7 — Video trim form label spacing is tight at 390 px:** the
  "Start time" label and its input sit on one line with minimal
  separation ("Start time0"). Minor. (`video-trim-w390-light-en.png`)
- No other horizontal overflow was measured: apart from F1 and the
  F2 RTL artifact, `scrollWidth − innerWidth` was 0 for all 100
  captures, and all pages rendered their expected content in both
  themes.

## File list

Naming: `<page>-w<width>-<light|dark>-<locale>.png`.

### portal-home — app `portal`, path `/`, full-page at w390/w1440

- `portal-home-w320-light-en.png`
- `portal-home-w360-light-en.png`
- `portal-home-w390-light-en.png`
- `portal-home-w768-light-en.png`
- `portal-home-w1024-light-en.png`
- `portal-home-w1440-light-en.png`
- `portal-home-w390-light-ja.png`
- `portal-home-w1440-light-ja.png`
- `portal-home-w390-light-ar.png`
- `portal-home-w1440-light-ar.png`
- `portal-home-w320-dark-en.png`
- `portal-home-w360-dark-en.png`
- `portal-home-w390-dark-en.png`
- `portal-home-w768-dark-en.png`
- `portal-home-w1024-dark-en.png`
- `portal-home-w1440-dark-en.png`
- `portal-home-w390-dark-ja.png`
- `portal-home-w1440-dark-ja.png`
- `portal-home-w390-dark-ar.png`
- `portal-home-w1440-dark-ar.png`

### portal-my — app `portal`, path `/my/`, full-page at w390/w1440

- `portal-my-w390-light-en.png`
- `portal-my-w1440-light-en.png`
- `portal-my-w390-dark-en.png`
- `portal-my-w1440-dark-en.png`

### portal-workspace — app `portal`, path `/workspace/`, full-page at w390/w1440

- `portal-workspace-w390-light-en.png`
- `portal-workspace-w1440-light-en.png`
- `portal-workspace-w390-dark-en.png`
- `portal-workspace-w1440-dark-en.png`

### clock — app `time`, path `/clock/`, clock frozen, viewport

- `clock-w390-light-en.png`
- `clock-w1440-light-en.png`
- `clock-w390-light-ja.png`
- `clock-w1440-light-ja.png`
- `clock-w390-light-ar.png`
- `clock-w1440-light-ar.png`
- `clock-w390-dark-en.png`
- `clock-w1440-dark-en.png`
- `clock-w390-dark-ja.png`
- `clock-w1440-dark-ja.png`
- `clock-w390-dark-ar.png`
- `clock-w1440-dark-ar.png`

### timer — app `time`, path `/timer/`, clock frozen, viewport

- `timer-w390-light-en.png`
- `timer-w1440-light-en.png`
- `timer-w390-dark-en.png`
- `timer-w1440-dark-en.png`

### calculator — app `calc`, path `/`, viewport

- `calculator-w390-light-en.png`
- `calculator-w1440-light-en.png`
- `calculator-w390-light-ja.png`
- `calculator-w1440-light-ja.png`
- `calculator-w390-light-ar.png`
- `calculator-w1440-light-ar.png`
- `calculator-w390-dark-en.png`
- `calculator-w1440-dark-en.png`
- `calculator-w390-dark-ja.png`
- `calculator-w1440-dark-ja.png`
- `calculator-w390-dark-ar.png`
- `calculator-w1440-dark-ar.png`

### unit-converter — app `calc`, path `/unit-converter/`, viewport

- `unit-converter-w390-light-en.png`
- `unit-converter-w1440-light-en.png`
- `unit-converter-w390-dark-en.png`
- `unit-converter-w1440-dark-en.png`

### text-counter — app `qr-text`, path `/text/`, viewport

- `text-counter-w390-light-en.png`
- `text-counter-w1440-light-en.png`
- `text-counter-w390-dark-en.png`
- `text-counter-w1440-dark-en.png`

### json-formatter — app `dev`, path `/json/`, viewport

- `json-formatter-w390-light-en.png`
- `json-formatter-w1440-light-en.png`
- `json-formatter-w390-dark-en.png`
- `json-formatter-w1440-dark-en.png`

### pdf-tools — app `media`, path `/pdf/`, viewport

- `pdf-tools-w390-light-en.png`
- `pdf-tools-w1440-light-en.png`
- `pdf-tools-w390-dark-en.png`
- `pdf-tools-w1440-dark-en.png`

### image-tools — app `media`, path `/image/`, viewport

- `image-tools-w390-light-en.png`
- `image-tools-w1440-light-en.png`
- `image-tools-w390-dark-en.png`
- `image-tools-w1440-dark-en.png`

### video-trim — app `video`, path `/trim/`, viewport

- `video-trim-w390-light-en.png`
- `video-trim-w1440-light-en.png`
- `video-trim-w390-dark-en.png`
- `video-trim-w1440-dark-en.png`

### audio-editor — app `sensors`, path `/audio/editor/`, viewport

- `audio-editor-w390-light-en.png`
- `audio-editor-w1440-light-en.png`
- `audio-editor-w390-dark-en.png`
- `audio-editor-w1440-dark-en.png`

### ai-image-classification — app `ai`, path `/image-classification/`, viewport

- `ai-image-classification-w390-light-en.png`
- `ai-image-classification-w1440-light-en.png`
- `ai-image-classification-w390-dark-en.png`
- `ai-image-classification-w1440-dark-en.png`

### flashcards — app `study`, path `/flashcards/`, viewport

- `flashcards-w390-light-en.png`
- `flashcards-w1440-light-en.png`
- `flashcards-w390-dark-en.png`
- `flashcards-w1440-dark-en.png`

### map — app `map`, path `/`, viewport

- `map-w390-light-en.png`
- `map-w1440-light-en.png`
- `map-w390-dark-en.png`
- `map-w1440-dark-en.png`

### file-share — app `share`, path `/file/`, viewport

- `file-share-w390-light-en.png`
- `file-share-w1440-light-en.png`
- `file-share-w390-dark-en.png`
- `file-share-w1440-dark-en.png`

