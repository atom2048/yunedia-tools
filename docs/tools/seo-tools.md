# SEO Tools (seo.yunedia.com)

- Tool ID: `seo-tools` / App: `apps/dev` / Island: `SeoTools.tsx`
- Purpose: Run a mechanical on-page SEO checklist over a page's HTML —
  title, description, headings, Open Graph, links and keyword density —
  with a Google-style search-result preview. Free, no account.

## Processing

Input modes: (a) paste HTML into a textarea, or (b) fetch a URL with the
browser's `fetch`. The HTML is parsed with `DOMParser` (scripts are never
executed) and 14 checks are produced, each pass / check / fail with the
actual measured value:

- Title present; length flagged under 30 or over 60 characters
- Meta description present; length flagged under 70 or over 160
- Exactly one `<h1>`; count of `<h2>`
- Images total vs. missing `alt` attributes (an empty `alt=""` counts as
  present — it is the correct markup for decorative images)
- Canonical link, meta robots, viewport meta, `lang` attribute
- Open Graph `og:title` / `og:description` / `og:image` presence
- Twitter card, JSON-LD block count
- Body word count (text of `<body>` with `script`, `style`, `noscript`
  and `template` content removed)
- Internal/external link counts — relative links are resolved against
  the page URL the user enters; without a base URL only absolute links
  are counted as external and the rest are reported as unresolved.
  Fragment, `mailto:`, `tel:` and `javascript:` links are skipped.

A SERP preview mock renders the parsed title, URL and description in a
Google-like layout. If a keyword is entered, its case-insensitive
occurrence count in the body text and its density
(occurrences ÷ word count) are shown.

The summary is labeled a **checklist** ("x of y checks passed"). It is
not an official score and not a ranking guarantee: the length thresholds
follow common practice, not any search engine's published criteria, and
the page says so.

## Storage

None. The HTML, URL and results stay in page state.

## Privacy

Analysis runs entirely in the browser; pasted HTML is never uploaded.
In fetch mode the browser requests the target URL directly — that
request is visible to the target site like any visit, and no data passes
through a Yunedia server.

## Behaviour notes

- Most sites do not send CORS headers, so fetch mode usually fails for
  third-party pages. The error message says this plainly and points to
  the paste mode instead of pretending the fetch can be forced.
- Word counting splits the extracted text on whitespace, which is only
  an approximation for languages such as Japanese or Chinese that do not
  separate words with spaces.
- The SERP preview is a static mock with light-theme colors; real search
  results vary by device, location and search engine updates.

## Flow

```mermaid
flowchart LR
  A[Paste HTML] --> C[DOMParser]
  B[Fetch URL] -->|CORS permitting| C
  B -. CORS blocked .-> E[Honest error: use paste mode]
  C --> D[14 checks + SERP preview + keyword density]
```
