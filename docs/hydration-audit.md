# Hydration audit — Phase U final (2026-11-17)

Cross-cutting audit of every React island in all 17 apps for
SSR/first-render nondeterminism, the platform-level root fix, and the
regression net. Companion to `docs/e2e-failure-analysis.md` (the U2 /
U2b rounds); this document covers the residual class those rounds
left behind — restores that read storage during render — plus a full
re-sweep for anything of the same family.

## Method

- Pattern sweep over all 139 components in `apps/*/src/components`:
  `new Date()` / `Date.now()` / `Math.random()` /
  `crypto.randomUUID()` in render bodies or state initializers;
  localStorage / sessionStorage / IndexedDB / cookie reads in render
  or initializers; `Intl.*` formatting or `Intl.supportedValuesOf`
  during render; `window` / `navigator` / `matchMedia` / `document`
  reads during render.
- Targeted reads of every hit to classify whether the value can
  reach the first render.
- Empirical probes (local dists served by
  `scripts/local-dist-server.mjs`, headless Chromium, saved state
  seeded by driving the real UI, plus a +3-day clock-skew init
  script) for the cases static reading could not settle.

Severity legend:

- **Breaks today** — a first-time visitor's first render can
  mismatch the SSR HTML (React #418).
- **Breaks with saved state** — the first render matches only while
  storage is empty; a returning user with saved state gets #418.
- **Safe** — the nondeterministic input cannot reach the first
  render, with the reason recorded.

## The platform root fix: `usePersistentState`

**Pattern (breaks with saved state).** `packages/state`'s
`usePersistentState` evaluated `loadState(...)` inside its
`useState` initializer. SSR always renders the default; a returning
user's first client render adopted the stored value, so any tool
whose saved value reaches rendered output mismatched on every
reload. Probe-confirmed before the fix on the JSON formatter
(saved input → #418, args[]=text).

**Fix (`packages/state/src/react.ts`).** Same public API, same
storage envelope (`{v, t, data}` under `yt-state:<tool>:<name>`):

- The initializer now evaluates only the caller's default — storage
  is never read during render, so the first render is deterministic
  on both sides.
- A mount effect (declared before the write effect, and therefore
  before any caller effect) loads the stored value and adopts it.
  `loadState` returns the exact fallback reference for a missing
  entry, so "nothing saved" is detected by identity and no state
  update fires.
- The write path is gated on restore completion: the debounced
  write effect and the pagehide/visibility flush return early until
  the restore effect has run, so the default value can never be
  persisted over the saved entry in the pre-restore window — the
  destructive shape of the U2b Paint data-loss bug.

**Consumers.** 113 call sites in 29 component files — calc:
Calculator, CompoundInterest, Discount, FireSimulator, Mortgage,
Percentage, ScientificCalculator, SplitBill, TaxCalculator,
UnitConverter; dev: Base64Tool, CronParserTool, DataConvert,
HtmlEntities, JsonFormatter, JsonSchemaTool, MarkdownPreview,
MermaidEditor, MinifyTool, RegexTester, SeoTools, UnicodeTool,
UrlEncode; qr-text: QrGenerator, TextCompare, TextCounter,
TextTransform, Translator; video: SubtitleEditor. All are covered
by the hook fix alone; none needed an individual change.

**Destructive-save audit.** Every consumer was checked for the
Paint shape (a restored value feeding an auto-save that could write
the default over stored data before restore completes). No consumer
calls `removeState` / `clearToolState` / `idbPut` / `idbDelete`
outside the hook's own gated write path, and the hook's write path
is now gated as above. Handoff readers (DataConvert, JsonSchemaTool,
MarkdownPreview, TextCompare, TextCounter) call `readHandoff()`
inside their own mount effects; the hook's restore effect is
registered first, so it runs first and the documented precedence
("handed-off text wins over the saved draft") is preserved.

**Sibling helpers.** `packages/state/src/react.ts` holds no other
hook, and no other package under `packages/*` defines React hooks —
the pattern existed exactly once.

**Tests.** `packages/state/src/react.test.ts` (new) pins the
restore semantics structurally (no storage access in the
initializer; the restore `loadState` sits in an effect declared
before the write effect's `saveState`; the write gate and the
identity-based adoption line are present). Rationale, recorded in
the test file: this package's unit tests have no DOM renderer
(react-dom / Testing Library / jsdom are not in the tree, and adding
dependencies risks the VM's documented lockfile/registry failure),
so behavior is covered by the browser probes and the E2E reload
suite instead. One test was also added to `index.test.ts`:
`loadState` returns the exact fallback reference for a missing
entry — the identity the adoption check relies on.

## Findings: breaks with saved state — fixed in this change

All four were probe-confirmed before the fix (saved state seeded
through the real UI, then reload) and probe-clean after it, with the
restored values verified to actually come back, not merely to stop
throwing.

| Component | Pattern | Evidence (pre-fix) | Fix |
|---|---|---|---|
| `usePersistentState` (platform, 29 consumer files) | storage read in the state initializer | JSON formatter saved-input reload → #418 (text) | Root fix above |
| time › Pomodoro | `useState(boot)` initializer: `boot()` reads localStorage + `loadState("pomodoro","session")` + `Date.now()` during render | saved running session reload → #418 (text) | Boot deferred to a mount effect; fresh state is the first render; the settings write, session write, pagehide flush, and midnight-rollover paths are gated on `booted` — ungated, the pristine idle session write would have *deleted* the saved session via `removeState` |
| time › IntervalTimer | `useState(bootInterval)` initializer (same shape) | prepare-seconds change + reload → #418 (text); start → pause → reload → #418 (text). (Work-seconds alone did not reproduce: while idle the display renders the prepare duration) | Same pattern: fresh base first render, `bootInterval()` in a mount effect, write effect + pagehide flush gated on `booted` |
| time › MultiTimer | `useState(loadTimers)` initializer reads localStorage `yt-timers`; the save effect also wrote on first render | add-a-timer + reload → #418 (HTML) | List starts empty on both sides, mount effect adopts the saved timers, save effect gated on `loaded` so the empty list can never overwrite them |

## Findings: breaks today — fixed in U2 / U2b (re-verified in scope)

Recorded in full in `docs/e2e-failure-analysis.md`; listed here so
this audit is complete over the #418 family.

| Component(s) | Pattern | Fixed in |
|---|---|---|
| sensors › AudioRecorder, TextToSpeech, AudioTranscription, VolumeMeter, FrequencyAnalyzer, ToneGenerator, Metronome, SoundEffects, Compass, StepCounter; share › CameraShare, LocationShare | capability probe in a `useState` initializer (`typeof window !== "undefined" && …`): SSR renders the "unsupported" branch, the client renders the full UI | U2 — tri-state probe in a mount effect, render `null` until it lands |
| time › ClockTool | render-time `new Date()` in the displayed time | U2 — post-mount ticking state |
| time › TimeZoneConverter | build-machine time/zone as initial state (U2); `Intl.supportedValuesOf("timeZone")` list rendered from a render-time `useMemo` — Node returns 418 legacy-style names, Firefox 445 canonicalized names, so ~400 `<option>` texts mismatched SSR for every Firefox/Safari visitor (U2b) | U2 + U2b — fixed 4-zone fallback swapped for the runtime list in a mount effect |
| dev › CronParserTool | render-time next-run computation from `new Date()` (reproduced with a +3-day page-clock skew) | U2 — computed post-mount |
| notes › CounterApp | render-time storage load whose default state embeds a random UUID + timestamp | U2 — load deferred to a mount effect behind a `loaded` gate |
| time › Stopwatch | render-time session restore | U2 — effect restore |
| time › CalendarTool | first render anchored to `todayLocalISO()` evaluated during render; SSR happens at build time, so every visitor on any later day mismatched | U2b — today/cursor/selected start unanchored, adopted in a mount effect |
| visual › Paint | (not hydration — data loss) `persistNow` early-returned while the initial IndexedDB restore was unfinished and nothing re-armed the write, silently dropping the user's first strokes | U2b — persist re-arms until restore completes; restore never clobbers a drawing the user already started (`userDrewRef`) |
| dev › PasswordGeneratorTool test | (test-only) symbol regex closed its character class early and could never match | U2b — regex corrected to the generator's actual 21-symbol set |

No component in this audit remains in "breaks today" or "breaks
with saved state".

## Safe with reason (named)

| Component | Pattern found | Why it is safe |
|---|---|---|
| sensors › StepCounter | `loadToday()` (storage) read in a `useState` initializer | The component renders `null` until its capability probe lands (U2 tri-state), so the saved value never participates in hydration |
| time › DateDifference, BusinessDays, AgeCalculator | `useState(todayLocalISO)` initializers | The value feeds only `<input type="date">` values, which do not participate in hydration text matching. Empirically verified: 0 page errors under a +3-day clock skew, and the inputs followed the skewed clock (2026-11-20) |
| share › FileShare, ChatRoom, CameraShare, LocationShare | `codeFromUrl()` (`location.search` on the client, `""` on the server) read in a `useState` initializer | Empirically verified: 0 page errors with and without a `?code=` parameter; the code reaches rendered output only inside post-join branches driven by effects |
| fun › Fortune | fortune derived from the current date | The fortune is `null` until a mount effect computes it; the date never renders pre-mount |
| dev › BrowserInfo | `navigator` / `window` reads | Rows stay `null` until an effect collects them |
| schedule › EventView | `Intl…resolvedOptions().timeZone` in render | Renders only inside the post-fetch branch (the event is loaded in an effect) |
| dev › JwtTool | render-time `Date.now()/1000` | Only gates the expired / not-yet-valid notices, which render after a user-triggered decode (`decoded` is null on first render) |
| study › Flashcards | `Date.now()` in render (forecast) | Only inside the post-load decks branch; decks load in an effect behind a `loaded` gate |
| notes › MemoApp, ListApp; study › CreditManager; media › Closet; finance › AssetTracker; map › MapApp; portal › Workspace, WorkflowStudio | storage / IndexedDB loads | All land in mount effects behind `loaded` / `loading` gates; content renders after |
| calc › Calculator; portal › HomePersonal, CommandPalette | cookie / localStorage history reads | Inside mount effects |
| dev › UuidTool; dev › PasswordGeneratorTool | outputs involve randomness | Outputs start empty; generation happens in handlers/effects — random values are never server-rendered |
| study › ArithmeticPractice; fun › MathGame | problem generation uses randomness | Problem state starts `null`; problems are generated on start |
| fun › DiceRoller, CoinFlip | rolls use randomness | Values start empty/fixed; rolls happen in handlers |
| time › MultiTimer, Pomodoro, Stopwatch, ClockTool (wake lock) | `useScreenWakeLock` | Effect-based hook |

## No nondeterminism found

The remaining components were swept and read: every
`Date.now()` / `Math.random()` / `randomUUID()` use sits inside an
event handler or a post-interaction derived value; every `Intl.*` /
`toLocale*` use formats deterministic post-interaction inputs;
initial states are constants. Grouped by app:

- ai: AiTranscription, ApiCost, CopyButton, ImageClassification,
  ModelCompare, ModelEnvironment, PromptDiff, SemanticSearch,
  Summarize, TextSimilarity, TokenCounter, VramCalculator (model
  loading is effect-driven; outputs start empty)
- calc: (all ten are `usePersistentState` consumers — see the root
  fix; Calculator's history read is effect-based)
- dev: CodeArea, CopyButton, CsvWorkbench, ExcelToHtml, HashTool,
  HttpCheck, SpeedTest (plus the consumers and named components
  above)
- fun: CardGame, LunchPicker, MemoryGame, OrderPicker, PuzzleGame,
  RandomNumber, Roulette, TeamSplitter (plus Fortune, MathGame,
  DiceRoller, CoinFlip above)
- media: BackgroundRemove, BulkRename, DocumentScan, ImageOcr,
  ImageTools, PdfTools, TableToCsv (plus Closet above)
- portal: MyYunedia, PrivacyData, ToolSearch (plus CommandPalette,
  HomePersonal, Workspace, WorkflowStudio above)
- qr-text: CopyButton, QrScanner (plus the five consumers above)
- schedule: CreateEvent (plus EventView above)
- sensors: AudioEditor, BmiCalculator, HealthCalculators,
  MeasureTool, Scoreboard, VisionCheck, CopyButton (plus the probe
  components and StepCounter above)
- study: BaseConverter, Bibliography, CircuitCalculator, DoiLookup,
  FunctionGraph, GpaCalculator, LatexEditor, MathProblems,
  MatrixCalculator, ProbabilityCalculator, SetOperations,
  StatisticsCalculator, TruthTable (plus ArithmeticPractice,
  CreditManager, Flashcards above)
- video: ContactSheet, VideoProcessor, VideoStills (plus
  SubtitleEditor, a consumer, above)
- visual: ColorField, ColorPicker, ContrastChecker,
  GradientGenerator, PaletteGenerator (plus Paint above)

`suppressHydrationWarning` is used **nowhere** in the codebase
(verified by grep over `apps/` and `packages/`), and this change
adds none: every fix makes the first render deterministic instead
of masking the mismatch.

## Regression tests added

Unit:

- `packages/state/src/react.test.ts` (new, 4 tests) — the restore
  semantics of the root fix, pinned structurally (see the rationale
  above).
- `packages/state/src/index.test.ts` (+1 test) — `loadState`
  fallback identity.
- `packages/core-dev/src/index.test.ts` (+2 tests) — password
  randomness: (1) the default source is `crypto.getRandomValues`
  and `Math.random` is never called (both spied); (2) a
  distribution sanity check over 2,000 generated passwords of
  length 20 (40,000 characters): every character belongs to the
  enabled 83-char pool, every password carries every enabled class
  (the `requireEachSet` guarantee), aggregate class counts sit
  within bounds dozens of standard deviations wide (letters
  9,000–17,000 each, digits 3,000–8,000, symbols 6,500–14,000),
  and per-character spot counts for `a`/`z` sit within 250–750
  (expected ≈482). The bounds are aggregate coverage, not
  per-password frequencies, so the test cannot flake on a healthy
  CSPRNG.

E2E (`tests/e2e/`, production suite — written here, executed in CI;
per AGENTS.md the suite runs against production URLs and local
Playwright cannot reach production from this VM):

- `state.spec.ts` — page-error assertions retrofitted onto the
  existing stopwatch and JSON-formatter reload tests (a #418
  surfaces as a page error while the tool still "works", so the
  value assertions alone could not catch it); new reload tests for
  the counter (saved counts) and pomodoro (saved running session),
  each asserting restored values **and** an empty page-error list;
  a new paint test covering the full U2b shape: stroke A saved,
  reload, stroke B drawn the moment the island is interactive
  (restore still in flight), B's save polled in IndexedDB, reload,
  undo → redo → reload, asserting the post-redo canvas persists.
  All synchronization is on UI/storage state (polling /
  `expect.poll` / `gotoTool`); no fixed sleeps were added.
- `hydration.spec.ts` (new) — calendar under `page.clock.install`
  pinned to 2026-11-30T23:59 and 2026-12-01T00:01 (a date the SSR
  build cannot share, straddling a month boundary): the displayed
  month must match the clock's month with zero page errors;
  timezone converter: zero page errors, the zone dropdown holds
  >400 options after hydration, and 2026-01-15 12:00 Asia/Tokyo
  converts to `2026-01-15 03:00` in Europe/London — the
  UTC-equivalent leg (London is on GMT in January). A literal UTC
  target cannot be selected in every engine: Chromium's
  `Intl.supportedValuesOf("timeZone")` list (418 zones, measured
  locally) contains no "UTC" entry at all, while Firefox's
  (445 zones) does. Related pre-existing observation, recorded
  here but outside this change's scope: because
  `listTimeZones()` returns the raw engine list, the converter's
  dropdown in Chromium has no "UTC" option while the default
  `toZone` state is "UTC", so the select visually falls back to
  the first option while conversions still use UTC. Not a
  hydration issue (the swap is post-mount); fixing the list
  contents is a product decision.
- `functional.spec.ts` — the password-generator test now also
  generates a second password and asserts it differs from the
  first while still honoring the selected length and every enabled
  class (with the corrected 21-symbol regex); a stale pool-size
  comment was corrected (83 chars; the asserted 128-bit entropy is
  unchanged).

## Local verification (2026-11-17, this change)

- **Unit sweep**: `pnpm -r --no-bail test` — **632 passed, 0
  failed** (625 pre-existing + 5 state + 2 core-dev). One earlier
  bail-mode run lost a single engine PDF test
  (`pdf.pageNumbers`) under parallel load; the engine suite passes
  194/194 in isolation and the full no-bail run was clean. This is
  the documented F10 intermittent-timeout class (timeout
  deliberately not raised, operator decision); this change does
  not touch the engine package.
- **Typecheck**: `pnpm -r typecheck` — exit 0.
- **Lint**: `pnpm lint` — 0 errors; the only warning is the known
  pre-existing `core-dev` `no-control-regex` warning (documented
  exception in `docs/quality-gates.md`, review 2027-02-01).
- **Build**: `pnpm -r build` — all 17 apps built successfully.
- **E2E list**: `playwright test --list` — 732 tests in 6 files
  parse cleanly (708 in 5 files before; +6 new tests × 4
  projects). The suite itself executes against production in CI
  (AGENTS.md: local Playwright cannot reach production from this
  VM), so the new tests are written-and-parsed here and
  executed-and-verified there — not claimed as locally run.
- **Browser probes** (local dists via
  `scripts/local-dist-server.mjs`, headless Chromium **and**
  Firefox; the steps mirror the new E2E tests):
  - Calendar under `page.clock` at 2026-11-30T23:59 → label
    "November 2026", 0 page errors; at 2026-12-01T00:01 →
    "December 2026", 0 errors. This also validates that
    `page.clock.install` lands before the island scripts in this
    Playwright version, so the E2E calendar tests exercise the
    intended condition. Under a +3-day init-script clock skew:
    0 errors, both engines.
  - Timezone converter: 0 page errors; dropdown holds 418 options
    (Chromium) / 445 (Firefox) after hydration — the engine
    difference itself confirms the U2b finding; 2026-01-15 12:00
    Asia/Tokyo → `2026-01-15 03:00` Europe/London in both.
  - Paint full flow: stroke A saved → reload → stroke B drawn
    immediately after hydration saved → reload → B present →
    undo (B gone) → redo (B back) → save → reload → B present;
    0 page errors, both engines. (Probe geometry note: the canvas
    is taller than the default viewport, so the probe and the E2E
    test use a 1000px-tall viewport and scroll the canvas into
    view before drawing — off-viewport mouse coordinates never
    reach the canvas.)
  - Saved-state reloads: stopwatch (running session restored,
    still counting), counter (Total: 3 restored), JSON formatter
    (saved input restored) — 0 page errors, both engines. The
    pomodoro / interval-timer / multi-timer reloads were probed
    the same way earlier in this change (Chromium): 0 errors with
    values restored (pomodoro counting at 24:58 with Pause
    offered; interval prepare=12 restored in input and display;
    multi-timer row present).
- **WebKit**: cannot launch in this VM (missing system libraries)
  — CI-verified only, as in U2/U2b.
