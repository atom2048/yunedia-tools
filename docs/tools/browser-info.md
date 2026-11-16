# Browser Information

- Tool ID: `browser-info`
- URL: https://dev.yunedia.com/browser-info (ja: /ja/browser-info)
- App: `apps/dev`, island: `src/components/BrowserInfo.tsx`

## Purpose

Show, in one table, the environment information the visitor's own browser
exposes — the same details support teams always ask for.

## Behavior

- All values are read after mount in an effect (never during SSR), so the
  statically rendered page shows a "collecting" placeholder first.
- Values collected: user agent, platform, language and language list,
  cookie support, online state, hardwareConcurrency, deviceMemory (when
  the browser exposes it), touch support and max touch points, screen size
  and color depth, device pixel ratio, viewport size and the IANA time
  zone from `Intl`.
- A resize listener keeps the viewport size current.
- Unavailable values show "Not available" instead of guessing.
- Copy all exports the table as tab-separated lines.

## Privacy

- Values are read and displayed locally only. Nothing is sent to a server,
  stored, or fingerprinted. The FAQ notes that such value combinations can
  be used for fingerprinting by other sites, so users should paste with
  care.

## Flow

```mermaid
flowchart TD
  A[Page loads] --> B[Placeholder shown]
  B --> C[Effect reads navigator, screen, window, Intl]
  C --> D[Table of values]
  D --> E[Copy all as TSV]
```
