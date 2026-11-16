# HTTP Request Checker

- Tool ID: `http-check`
- URL: https://dev.yunedia.com/http (ja: /ja/http)
- App: `apps/dev`, island: `src/components/HttpCheck.tsx`

## Purpose

Send a GET or HEAD request from the visitor's browser and inspect the
readable parts of the response.

## Behavior

- The request is a plain `fetch` from the page, timed with
  `performance.now()` and aborted after 20 seconds. A missing scheme is
  filled in as `https://`.
- On success it shows the status and status text, `response.url` (the final
  URL after redirects), elapsed milliseconds, `response.type`, and every
  header readable through `response.headers`.
- On failure it does not guess: an explanation card states the realistic
  causes — CORS (no `Access-Control-Allow-Origin`, so the browser blocks
  reading), network/DNS errors, and mixed-content blocking — and states
  plainly that this browser-only tool cannot bypass CORS and that curl or
  a server-side tool is the right instrument for arbitrary servers.
- Opaque responses (status hidden by CORS) are called out explicitly, as
  is the limited cross-origin header exposure.
- Registry: `ads: false`. No proxy and no server component exist.

## Privacy

- The request goes directly from the visitor's browser to the URL they
  entered. Yunedia runs no intermediary and logs nothing.

## Flow

```mermaid
flowchart TD
  A[URL + method] --> B[fetch with 20s abort]
  B -- Response --> C[Show status, final URL, timing, headers]
  B -- TypeError or abort --> D[Show CORS and network explanation]
```
