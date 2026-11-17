# Design Principles — Precision Utility

Yunedia Tools' design doctrine, adopted with 5.0 (2026-11-17).
This document states durable principles and the reasoning behind
them. It is not a task list and not a style catalogue — tokens
and components live in `docs/design/DESIGN_SYSTEM.md` and the
component catalog; the measured state these principles respond
to is in `docs/design/UX_AUDIT.md`. When a future change argues
with this document, the change must say why, in the open.

## The idea in one line

A tool is finished when a first-time visitor understands it
without being taught, completes the task in the fewest honest
steps, and trusts every state the interface shows them.

The character is **quiet, refined, fast, precise, and untiring**:
an interface a person can use for the fiftieth time with the
same ease as the first. Yunedia Tools is a workshop, not a
billboard. Nothing on a work screen exists to impress; everything
exists to shorten the distance between intention and result.

## 1. Neutral surfaces, clear hierarchy

Work happens on neutral ground. Backgrounds, surfaces and
borders stay in a quiet neutral family in both themes; colour
is information, not wallpaper. Hierarchy is built from type
size, weight, spacing and position — in that order — before it
is ever built from colour or decoration. If a screen's structure
cannot be understood in grayscale, its hierarchy is wrong.

Text is the interface. Most tools are read more than they are
looked at, so the type hierarchy (display, headings, body,
caption, code) is fixed, small, and used without improvisation.
Numbers that change — timers, counters, prices — always use
tabular figures so the interface never jitters under its own
data.

## 2. The accent is a scarce resource

The indigo→violet gradient is the brand signature, and it stays
— as a signature, not as a coating. It is reserved for exactly
three things:

- **Primary actions**: the one action per view that completes
  the task.
- **Selected states**: the current mode, the chosen item, the
  active filter — where "this is where you are" must be
  unmistakable.
- **Brand moments**: the logo mark, the portal's showcase
  surfaces, celebration-free but recognisable brand points.

Everything else is neutral. A screen where every button is
gradient has no primary action; a card grid where every hover
glows indigo has no hierarchy. Scarcity is what makes the
accent mean "this one". Where white text sits on the gradient,
the darker, contrast-verified variant is used — decoration
never outranks legibility.

## 3. Two modes, one system

Decoration is rationed by mode, and both modes spend from the
same token set, so the brand never splits in two.

- **Utility Mode** — clocks, calculators, editors, PDF and
  media workbenches, sensors, paint: decoration is suppressed
  to near zero. No entrance animations, no glass, no ornamental
  colour. Density is allowed to rise; clarity must rise with
  it. These screens are judged on time-to-result and error
  recovery, nothing else.
- **Showcase Mode** — the portal hero, category entrances,
  Workspace demonstrations: a measured amount of presentation
  is permitted here, because this is where a visitor decides
  whether the workshop is worth entering. Even here, the first
  screenful must answer "what can I do, find my tool, start
  working" — in that order — and no showcase element may delay
  or displace the search.

A tool page is always Utility Mode. The portal home is the
only Showcase surface, and only above the fold of intent.

## 4. One way to do everything

If two tools solve the same interaction differently, at least
one of them is wrong. Mode switching, copying, downloading,
file dropping, progress, errors, empty states and result
presentation each have exactly one shared implementation, and
tools compose them instead of reinventing them. This is not
visual tidiness for its own sake: a visitor who learned one
tool has learned the platform, and every repeated pattern is
one less thing to teach, translate, test and fix.

Consistency yields to task truth, not to taste. A canvas
editor and a unit converter legitimately differ in layout —
through shared *templates* per task family (time displays,
calculators, editors, media workbenches, canvases, AI tools,
study, studio, sharing), never through per-tool improvisation.
When a tool seems to need a bespoke pattern, the burden of
proof is on the exception, and an approved exception is
documented as one.

## 5. Motion explains; it never decorates

Animation is a sentence about a state change: this opened,
this was copied, this is now running, this finished, this
failed. If a motion cannot be captioned with the change it
explains, it does not ship. Concretely:

- Durations are short and scaled to the size of the change:
  presses and selections ~100–160ms, buttons and icons
  ~120–200ms, tabs and menus ~160–240ms, dialogs and drawers
  ~200–300ms, major in-page transitions ~200–350ms.
- Animate `opacity` and `transform`; do not animate layout.
  Never make a result wait for its animation.
- Feedback pairs the motion with the meaning: copy becomes a
  check, save becomes a saved state, a refresh spins only
  while it is actually refreshing. Motion is never the only
  channel — icon, text or shape carries the same fact for
  anyone who cannot see or has disabled the movement.
- `prefers-reduced-motion` removes everything non-essential,
  everywhere, without exception. High-frequency surfaces
  (clocks, meters, counters) do not animate incidentally at
  all: a display that updates every second must be still.

## 6. Feedback is a promise

Every action answers immediately, truthfully, and in place.
The vocabulary of states is fixed — idle, input-ready,
processing, success, error, empty, saved, unsaved, restoring,
offline, unsupported — and each has one visual treatment
platform-wide. Three rules keep the promises honest:

- **Say only what is true.** "Saved" appears only after the
  save completed. A progress bar shows only measured progress;
  an indeterminate state looks indeterminate. A cancel control
  exists only where cancellation actually works.
- **Errors carry cause and remedy.** "Something went wrong"
  is not an error message. The user learns what failed, why
  if we know, and what to do next — and the interface keeps
  their work intact so the remedy is cheap.
- **Nothing the user made is ever lost silently.** Restore
  races, reloads, navigation and failures are designed so
  that work survives them, and where survival is impossible
  the user is warned before, not after.

## 7. Honesty as a visual property

The interface does not fabricate: no invented user counts, no
fake popularity rankings, no placeholder content dressed as
features, no dark patterns steering toward ads or sign-ups.
Where the product does not know something — an unmeasured
metric, an unverifiable claim — the interface says nothing
rather than performing confidence. Trust is the retention
strategy: a free tool that never lies about its states is one
people return to.

Ads, when they exist, are guests: separated from primary
actions, sized so they cannot shift layout, and absent from
sensitive surfaces. Monetisation never borrows the accent,
the primary button's shape, or the user's attention mid-task.

## 8. Performance and accessibility are design properties

A slow tool is a badly designed tool, whatever it looks like.
Initial weight, interaction latency and layout stability are
reviewed with the same seriousness as spacing: no page ships
a heavy library for a light job, no animation runs off the
main thread's budget, no content pops in and shoves the task
down the page. The design budgets live with the performance
budgets and are enforced by the same gates.

Likewise, an interface that cannot be operated by keyboard,
read by a screen reader, used at 200% zoom, or read in the
dark theme and in RTL is not a finished interface. Targets
are 44px, focus is always visible, state is never carried by
colour alone, and contrast is verified numerically — including
on gradients and translucency, where automated tools are
blind. These are acceptance criteria, not aspirations.

## 9. What we refuse

Recorded so future changes can recognise drift:

- Gradient on everything; tinted or layered decorative
  shadows; glassmorphism on work surfaces.
- Emoji or text glyphs standing in for an icon system.
- Entrance animations and hover tricks on utility screens.
- Per-tool bespoke controls where a shared one exists.
- Technical identifiers (hostnames, internal ids) presented
  as user-facing information.
- Skeleton screens and spinners where the wait is shorter
  than their own animation.
- Copy that apologises, celebrates, or sells instead of
  informing.
- Any pattern copied from a reference product's surface
  rather than learned from its reasoning. Apple, Linear,
  Raycast and the creative tools are studied for *why* their
  interactions work; Yunedia's answers must be its own.

## 10. How this document changes

Principles change rarely and deliberately: a dated amendment,
the evidence that motivated it, and the operator's approval.
Measurements that contradict a principle are brought to the
principle, not quietly routed around — that is how the
doctrine stays true instead of becoming decoration itself,
which would be the one failure this document exists to
prevent.
