# Motion System — Yunedia Tools

The platform's motion contract, adopted with 5.0 Phase UI-2
(2026-11-17). Doctrine is `DESIGN_PRINCIPLES.md` §5 (why);
tokens are `DESIGN_SYSTEM.md` §1.5 (the values); this document
is the inventory and the rules every animation on the platform
answers to (what moves, what must never move, and how each
motion behaves under reduced motion). Where this document and
the code disagree, the code wins and this document is fixed in
the same change.

## 1. The rules

1. **Motion explains a state change; it never decorates.** If
   a motion cannot be captioned with the change it explains
   ("this opened", "this was copied", "this is now selected"),
   it does not ship.
2. **Animate `opacity` and `transform` only.** No layout
   properties, no width/height/top/left animation.
3. **Nothing waits for an animation.** Content is usable
   during an enter transition; a result is never gated on its
   feedback motion; an exit is a visual tail that starts only
   after the action (close, dismiss) has already taken effect.
4. **Meaning is never carried by motion alone.** Every
   animated state change is simultaneously carried by icon,
   text, or shape (the copy → check glyph swap also swaps the
   label text; a toast pairs icon + text; a spinner is a
   `role="status"` region with a label).
5. **`prefers-reduced-motion` removes everything
   non-essential, everywhere** — see §7 for the three gating
   mechanisms and why there are three.
6. **High-frequency surfaces do not animate incidentally.**
   Anything redrawn on a timer or per keystroke — clock and
   stopwatch digits, counters, meters, live previews — gets no
   transition or animation on its values. A display that
   updates every second must be still.

## 2. Durations and easing

One scale, three tokens (`global.css` :root). Every duration
below is a token; a literal duration in shared CSS is a defect
of the same kind as a literal colour.

| Interaction class | Band (brief) | Token | Value | Easing |
|---|---|---|---|---|
| Press, selection, small toggle | 100–160ms | `--yt-motion-fast` | 120ms | `--yt-ease-out` |
| Buttons, icons | 120–200ms | `--yt-motion-fast` / `--yt-motion-base` | 120 / 200ms | `--yt-ease-out` |
| Tabs, menus, popovers | 160–240ms | `--yt-motion-base` | 200ms | `--yt-ease-out` |
| Dialog, drawer — enter | 200–300ms | `--yt-motion-slow` | 300ms | `--yt-ease-out` |
| Dialog, drawer, toast — exit | 200–300ms | `--yt-motion-base` | 200ms | `--yt-ease-in-out` / ease |
| Major in-page transition | 200–350ms | `--yt-motion-slow` | 300ms | `--yt-ease-out` |
| Cross-document root transition | (in-page band) | `--yt-motion-base` | 200ms | `--yt-ease-out` |

Exits run one step faster than enters: leaving is the user
moving on, and the tail must not feel like a toll. Easing
tokens: `--yt-ease-out` `cubic-bezier(0.22, 1, 0.36, 1)`
(things arriving — the default), `--yt-ease-in-out`
`cubic-bezier(0.4, 0, 0.2, 1)` (things that leave and return,
symmetric moves, the indeterminate progress slide).
`--yt-ease` is the historical alias of `--yt-ease-out`.

## 3. Component inventory

Everything that moves in the shared layers, and why. App-local
animation follows the same table; a new entry appears here in
the change that introduces it.

| Surface | What moves | Why (the state it explains) | Duration | Reduced motion |
|---|---|---|---|---|
| `.yt-btn`, `.ytui-btn` | scale 0.97 on `:active`; hover lift/border | "this press registered" | fast | stilled by global shutdown |
| `.yt-icon-btn`, `.ytui-icon-btn` | scale 0.94 on `:active` | same | fast | stilled |
| `.yt-card` | hover lift −3px, `:active` settle | "this card is the target" (portal grids) | 180ms literals (pre-token, recorded §9) | stilled |
| CopyButton icon | copy glyph → check glyph, scale/opacity swap (`ytui-icon-swap`) | "the copy happened" — also carried by label text + success colour | fast | stilled; state swap is instant |
| Segmented (`.yt-segmented`, `.ytui-segmented`) | selected button's background/shadow/weight crossfade | "this mode is now selected" — also `aria-selected` | base | stilled; selection is instant |
| Language menu, command palette | fade + scale from the anchor (`yt-pop`) | "this menu opened from here" | base | stilled |
| Dialog | backdrop fade-in; panel fade + rise/scale (`ytui-pop-in`) | "a modal layer is now on top" | slow (backdrop base) | stilled |
| Drawer | panel slides from its inline edge | "this panel came from that edge" (spatial origin) | slow | stilled |
| Dialog / Drawer exit | fade (+ slide back for drawers) via `data-state="closing"` | "this layer is leaving" — after close already took effect | base | no exit at all: unmount is immediate |
| Toast enter | fade + rise (`ytui-toast-in`) | "a new message arrived" | base | stilled |
| Toast exit | fade via `data-state="leaving"` | "this message was dismissed" | base | removal is immediate |
| Progress (measured) | fill width transition | "the measured value changed" | base | stilled; value still shown |
| Progress (indeterminate) | fill slides across the track | "work is running, amount unknown" — never a fake percentage | 1.2s loop | stilled; the region's text/`aria-busy` carries the state |
| Skeleton | opacity pulse | "content is loading in this shape" | 1.4s loop | stilled (a static placeholder remains) |
| Spinner | rotation, only while mounted | "work is running" — see §5 | 0.7s linear loop | stilled; its `role="status"` label carries the state |
| Showcase entrance (`yt-rise`) | main column fade + rise | brand presentation on opted-in Showcase surfaces only | slow | stilled |
| Cross-document navigation | root cross-fade + 4px rise on the incoming page | "you moved to a sibling page" (same-origin only, §6) | base | disabled entirely (§7) |
| Theme change | background/border colour fade on body/header/panels | "the theme you picked is applying" | 250ms literal (pre-token, recorded §9) | stilled |

## 4. The exit contract (Dialog, Drawer, Toast)

Before UI-2 these components unmounted the instant they
closed: no exit motion was possible. UI-2 adds exit presence
(`useExitPresence` in `packages/ui/src/react/Dialog.tsx`;
a `leaving` set in `Toast.tsx`) under a strict contract:

- **Close intent is effective immediately.** The focus trap
  releases, body scroll unlocks, and focus returns to the
  opener synchronously when `open` flips false — the focus
  hook keys off `open`, never off the visual mounted state.
- **The closing subtree is `inert` and the overlay takes no
  pointer input.** For its ≤200ms tail the leaving layer can
  be seen and nothing else: it cannot be tabbed into,
  clicked, or announced as a live dialog.
- **The tail is short and single-purpose.** One
  `--yt-motion-base` interval (200ms), fade (and slide-back
  for drawers), then removal. No staged sequences.
- **Reopening during the tail cancels it** — the component
  returns to the open state with no flicker of removal.
- **Reduced motion removes the tail entirely** (checked in
  JS via `matchMedia`, because the node must not be kept
  mounted for a fade the user has opted out of).

## 5. Spinner rule

**A spinner spins only while the work it represents is
actually running.** The shared `Spinner` component rotates
only while mounted, and it is mounted only by genuinely
pending states (e.g. `Button loading`, which also sets
`aria-busy` and disables the button). Concretely forbidden:

- a spinner rendered in a static, idle, or completed layout;
- a spinner left mounted after its request settled;
- a decorative rotating brand mark or loading glyph on a
  page that is not loading anything.

Where the wait is shorter than the animation would be, show
nothing (DESIGN_PRINCIPLES §9). Where progress is measurable,
use measured progress (`.yt-progress`), not a spinner.

## 6. Page transitions and the same-origin limit

`global.css` enables cross-document view transitions
(`@view-transition { navigation: auto; }`) with a restrained
root treatment: the old page fades out, the new page fades in
with a 4px rise, at `--yt-motion-base`. There are no
shared-element transitions and no per-element choreography.

**Scope limit, by specification:** view transitions apply to
same-origin navigations only. Yunedia's apps live on
different subdomains — different origins — so a navigation
from the portal to a tool (or between tools) **never**
transitions, and no surface may be designed as if it did.
What transitions is same-origin movement inside one app
(portal page → portal page, one tool locale → another).
Form input, unsaved edits, running timers and media playback
are unaffected either way: a cross-document transition is a
visual treatment of a navigation that proceeds exactly as
before, and browsers skip it for navigations where it would
be inappropriate. Browsers without support navigate plainly.

**Declaration placement (learned 2026-12-08):** the opt-in is
declared twice — once in `global.css` (with the keyframes and
pseudo-element treatment) and once as an inline `<style>` in
`BaseLayout.astro`'s `<head>`, inside the same
`no-preference` gate. Chromium reads the *incoming* document's
opt-in from its resolved styles at reveal time; when the only
copy lives in an external stylesheet, style resolution can lag
the reveal decision, the transition is skipped, and the
skipped transition's rejected promise surfaces in the new page
as an uncaught `InvalidStateError` ("ViewTransition opt-in
disabled"). That is how the production E2E state suite failed
on the stopwatch language switch after the Astro 7 migration
changed the timing balance (the rule itself was byte-identical
in both builds; the race was always there). The inline copy is
parsed with the HTML and cannot lose the race. Do not remove
either declaration as a "duplicate": the inline one carries
only the opt-in, the stylesheet one carries the treatment.

## 7. Reduced motion: three gates, on purpose

`prefers-reduced-motion: reduce` is enforced by three
mechanisms, because no single one reaches everything:

1. **The global shutdown** (`global.css`): every element's
   animations/transitions collapse to ~0. This reaches all
   ordinary element animation in `global.css` and
   `components.css` — every entry in §3 marked "stilled".
2. **The `no-preference` media gate**: the
   `::view-transition` pseudo-elements are not matched by
   `*`, so the shutdown cannot reach them; the entire
   view-transition block is therefore declared inside
   `@media (prefers-reduced-motion: no-preference)` and
   simply does not exist for reduced-motion users. The
   inline opt-in copy in `BaseLayout.astro` (§6) sits inside
   the same gate, so it does not exist for them either.
3. **JS `matchMedia` checks**: exit presence (§4) must not
   keep a node mounted for a fade the user opted out of, so
   Dialog/Drawer/Toast check the preference and unmount
   immediately.

A new animation is not done until its author can name which
gate stills it.

## 8. Forbidden

- Decorative loops: ambient floating, pulsing, glowing or
  rotating ornaments on any surface, Showcase included
  (Showcase permits entrance motion and presentation, not
  perpetual motion).
- Entrance animation on Utility screens (`yt-rise` is
  Showcase-scoped since UI-2; a tool page loads still).
- Animation-gated content: anything whose visibility,
  availability, or result waits for an animation to finish.
- Spinner-when-idle (§5), and skeleton/spinner theatre for
  waits shorter than the animation itself.
- Animating per-second or per-keystroke readouts: clock
  digits, counters, meters, live results (§1 rule 6).
- Hover-only feedback: every motion that means something
  must also fire for touch, click, and keyboard focus
  arrivals — or the state must be fully carried without it.
- Layout animation (width/height/top/left/margin), and any
  animation that shifts content the user is reading or
  operating (CLS by choreography).
- Parallax, scroll-jacking and smooth-scroll hijacking
  (Lenis verdict, `THIRD_PARTY_LICENSES.md` §5).

## 9. Recorded exceptions and pre-token literals

Honest residue, kept visible rather than silently grandfathered:

- **Brand-mark hover rotation** (`.yt-brand:hover::before`,
  `global.css`): a decorative rotation on the header logo,
  flagged for removal in UX_AUDIT F10. It lives in the chrome
  layer, which a parallel UI-2 workstream owns; it is
  recorded here so the debt is not lost, and it is the only
  known decorative motion left in the shared CSS.
- **Pre-token literal durations**: `.yt-card` (180ms),
  theme-change fade (250ms), assorted 120–150ms literals in
  `global.css` chrome rules predate the token scale or sit
  between steps. UI-2 tokenised the values on the surfaces it
  touched (buttons, segmented, menus, palette). The rest
  migrate opportunistically under DESIGN_SYSTEM §6 rule 2 —
  they are inside their brief's bands and none may grow.

## 10. Decision records

- **GSAP — adoption deferred to UI-3/UI-4.** The license
  verdict is ADOPT, narrowly scoped (`THIRD_PARTY_LICENSES.md`
  §3), and its two approved consumers are the portal Showcase
  surfaces (UI-3) and Workflow Studio (UI-4). Neither is
  rebuilt yet, so installing GSAP in UI-2 would add a
  dependency nothing imports — which the design system
  forbids (a value the system does not use is not added to
  the system). UI-2's motion is entirely CSS, which covers
  every state transition in §3. When UI-3/UI-4 land, GSAP is
  installed then, lazy-loaded on those surfaces only, driven
  through a wrapper that gates timelines behind
  `gsap.matchMedia()` `(prefers-reduced-motion:
  no-preference)`, and measured against the perf budget in
  the adopting change.
- **Icon morphing — pattern only, original implementation.**
  The Its Hover verdict is PATTERN-ONLY
  (`THIRD_PARTY_LICENSES.md` §2): no icons and no Motion
  runtime are imported. The idea it demonstrates — an icon
  morphing to confirm a state change — is implemented as
  Yunedia's own CSS: the CopyButton glyph swap (§3), the
  Segmented selection crossfade, and state-coloured icon +
  text pairs elsewhere. Triggers are state changes, click and
  focus — never hover alone.
- **React Bits — rejected** (Commons Clause redistribution
  ban covers ports; `THIRD_PARTY_LICENSES.md` §1). Nothing in
  this system derives from it.
