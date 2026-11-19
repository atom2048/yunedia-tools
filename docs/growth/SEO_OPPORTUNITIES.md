# SEO opportunities — Yunedia Tools 6.0, Phase G2 (2026-11-19)

Classification of the 140 published (DEPLOYED) tools into search
opportunity classes A–F, and the priority order that follows from
it. The structural audit behind this classification is
`docs/growth/INDEXING_AUDIT.md`.

## Honesty note — what this classification is and is not

**This is not Search Console data.** GSC and Bing Webmaster data
remain 未取得 (owner-account only; see `BASELINE.md` §2 and §6).
No figure in this document comes from GSC, and nothing here may
be quoted as measured search demand.

The classification is an **inference** from three observable
things:

1. The general structure of search demand for utility tools —
   which query classes exist at scale ("qr code generator",
   "merge pdf", "word counter", "bmi calculator", …), which are
   owned by search engines themselves or by entrenched incumbents
   (Google's own calculator, time.is, speedtest.net), and where a
   fast, no-sign-up, on-device tool in 12 languages can
   realistically compete (long-tail and non-English queries, and
   privacy-sensitive tasks people do not want to upload).
2. Each tool's nature: a one-shot utility people search for in
   the moment, versus a personal-data tool people return to
   directly and nobody searches for, versus a capability that
   needs a second person (sharing) and cannot be search-led.
3. The page's measured completeness from the indexing audit —
   every published tool page already carries how-to steps, notes
   and FAQ in 12 locales, so no class was demoted for thin
   content; the gaps the audit found were on the portal's
   directory surfaces, not on tool pages.

When GSC data becomes available, this classification must be
re-based on impressions and queries and this note replaced.

## Class definitions

| Class | Meaning |
|---|---|
| A | Very large generic query demand. Entrenched competition in English, but winnable long-tail / locale queries and a real differentiation (on-device, no sign-up). Work here first. |
| B | Large-to-moderate evergreen demand; steady queries, competition beatable on quality and locales. |
| C | Moderate niche demand — professional, student or hobbyist niches with real but smaller query volume. |
| D | Low demand, or demand that exists but is practically unwinnable (owned by platform giants) or one-off entertainment queries with weak intent. |
| E | Not search-led: personal-data or two-party tools people reach directly or by invitation. SEO is not the growth channel; retention and product quality are. |
| F | Near-zero standalone query demand, or a query class the page must not target. No SEO investment. |

## Classification (140 DEPLOYED tools)

### A — 20 tools

qr-generator, pdf-tools, image-tools, image-ocr,
background-remove, text-counter, timer, stopwatch,
timezone-converter, age-calculator, json-formatter, base64,
password-generator, bmi-calculator, percentage, unit-converter,
random-number, video-compress, video-convert, video-gif.

Basis: each maps to a canonical high-volume utility query class
with mass-market intent (create a QR code, merge/edit a PDF,
extract text from an image, remove a background, count
characters, run a timer, convert units, calculate a percentage,
compress/convert a video). Incumbents are strong in English head
terms; the opening is the 12-locale long tail plus tasks users
prefer not to upload (PDFs, images, Wi-Fi passwords).

### B — 47 tools

clock, pomodoro, date-difference, counter, qr-wifi, qr-scanner,
text-compare, color-picker, data-convert, url-encode, minify,
uuid, hash, jwt, regex-tester, cron-parser, markdown-preview,
speed-test, token-counter, ai-transcription,
audio-transcription, audio-recorder, text-to-speech, metronome,
health-calculators, gpa-calculator, flashcards, bibliography,
statistics, matrix, base-converter, probability, calculator,
scientific-calculator, discount, tax-calculator, split-bill,
compound-interest, mortgage, dice, coin-flip, roulette,
subtitle-editor, video-trim, video-join, video-extract-audio,
video-tools (the video hub page).

Basis: evergreen mid-volume query classes (developer utilities,
calculators, study tools, simple media operations) where a
complete, fast, localized page can rank without beating a
platform giant head-on. clock and calculator sit here rather
than A because their head queries are answered by the search
engines themselves; speed-test because fast.com / speedtest.net
own the head term.

### C — 38 tools

interval-timer, calendar, business-days, document-scan,
table-to-csv, bulk-rename, palette-generator,
gradient-generator, contrast-checker, json-schema,
html-entities, csv-workbench, unicode, mermaid-editor,
browser-info, seo-tools, api-cost, model-compare,
vram-calculator, summarize, text-similarity, audio-editor,
tone-generator, compass, measure, latex-editor, math-problems,
arithmetic-practice, circuit-calculator, truth-table,
set-operations, function-graph, fire-simulator, team-splitter,
file-share, video-stills, video-resize, video-rotate.

Basis: real but narrower demand — specialist converters and
editors, school subjects, hobbyist utilities. Worth having
complete pages (they do); not worth leading investment.

### D — 24 tools

memo, list, text-transform, translate, paint, excel-to-html,
http-check, ui-reference, prompt-diff, image-classification,
semantic-search, volume-meter, frequency-analyzer,
sound-effects, step-counter, scoreboard, doi-lookup,
lunch-picker, order-picker, math-game, memory-game,
puzzle-game, fortune, video-contact-sheet.

Basis: queries exist but are either owned by unbeatable
defaults (translate → Google Translate / DeepL), are
demonstration-grade utilities people try once
(image-classification, semantic-search), or are entertainment
with weak repeat intent (games, fortune).

### E — 9 tools

schedule, closet, credit-manager, asset-tracker, chat,
camera-share, location-share, map, workspace.

Basis: the value is in the user's own data or in a second
person's participation. Nobody searches for a personal
dashboard to adopt one; these grow by retention and by the
tools around them, and their pages exist for completeness and
internal navigation.

### F — 2 tools

vision-check, card-game.

Basis: vision-check is explicitly a reference-only check that
must not target diagnostic / eye-test queries; card-game is an
original game with no pre-existing query class. Neither should
receive SEO effort; both stay published for existing users.

Class totals: A 20 + B 47 + C 38 + D 24 + E 9 + F 2 = **140**.

## Priority order and what G2 actually changed

Priority: A first, then B, then C. D, E and F receive no
targeted work in G2.

The audit's measurable defects were not on A–C tool pages
(their content was already complete) but on the portal surfaces
that surround all of them — duplicated meta descriptions on
every directory page, directory pages unreachable by internal
links, and missing structured data on the informational pages.
Those defects taxed the A–C tools most, because the directory
is how crawlers and users discover them. G2 therefore fixed the
platform layer (details in INDEXING_AUDIT.md §4):

1. Every `/tools/<id>/` directory page now has its own title
   pattern and a directory-specific meta description in all 12
   locales (was: the tool page's description, duplicated across
   1,680 page pairs).
2. Every category page now links to every available tool's
   directory page (was: 84 of 144 directory pages per locale had
   no inbound content link at all).
3. The seven informational pages gained WebPage structured
   data; structured-data coverage is now 3,588 / 3,588 URLs.
4. The two tools that shared one Japanese name
   (ai-transcription / audio-transcription) now have distinct
   names, ending the last exact title collision.

Deferred deliberately, with reasons recorded in
INDEXING_AUDIT.md §5: FAQPage structured data (FAQ rich results
have been restricted to authoritative government and health
sites since 2023, so the expected value is low), and trimming
the longest registry descriptions (a display-length matter, not
a correctness defect; rewriting them means 12-locale edits per
tool and is queued behind GSC data showing which pages actually
earn impressions).
