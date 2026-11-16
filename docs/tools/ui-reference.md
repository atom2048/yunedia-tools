# HTML / CSS / React UI Reference

- Tool ID: `ui-reference`
- URL: https://dev.yunedia.com/reference (ja: /ja/reference)
- App: `apps/dev`, island: `src/components/UiReference.tsx`

## Purpose

A searchable quick reference of the HTML elements and CSS properties used
every day.

## Behavior

- Two datasets are bundled in the component: about 60 common HTML elements
  with one-line descriptions in English and Japanese, and about 60 common
  CSS properties with a syntax/values hint plus bilingual descriptions.
- Tabs switch between HTML and CSS. The search box filters instantly by
  name, syntax or description text in either language.
- Tables are rendered from the data (the `yt-table` styles); a result
  count and an explicit empty state are shown.
- The notes state honestly that this is a curated extract, not the full
  specification, and point to MDN Web Docs as the primary source. React
  specifics (for example `className`) are out of scope.

## Privacy

- 100% client-side and fully static; the data ships with the page and the
  search runs locally.

## Flow

```mermaid
flowchart TD
  A[Open page] --> B[Pick HTML or CSS tab]
  B --> C[Type search query]
  C --> D[Filter dataset by name, syntax or description]
  D --> E[Render matching rows]
```
