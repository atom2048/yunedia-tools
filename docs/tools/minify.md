# JavaScript / CSS Minifier

- Tool ID: `minify`
- URL: https://dev.yunedia.com/minify (ja: /ja/minify)
- App: `apps/dev`, island: `src/components/MinifyTool.tsx`

## Purpose

Minify JavaScript, CSS, HTML and JSON, and report the size saving.

## Behavior

- JavaScript is minified with Terser (loaded dynamically on first use),
  which parses the code and shortens identifiers.
- CSS uses `minifyCss` and HTML uses `minifyHtml` from `@yunedia/core-dev`.
  Both are conservative: they remove comments and collapse whitespace only,
  never rewrite values, so rendering semantics cannot change. The HTML
  minifier leaves `pre`, `textarea`, `script` and `style` contents alone.
- JSON uses `minifyJson`.
- Sizes are UTF-8 byte counts; original size, minified size and the saving
  percentage are shown.

## Privacy

- 100% client-side. Source code never leaves the browser.

## Flow

```mermaid
flowchart TD
  A[Source + language] --> B{Language}
  B -- JavaScript --> C[terser minify]
  B -- CSS --> D[minifyCss]
  B -- HTML --> E[minifyHtml]
  B -- JSON --> F[minifyJson]
  C & D & E & F --> G[Show output, sizes and saving %]
```
