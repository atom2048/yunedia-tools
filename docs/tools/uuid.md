# UUID Generator

- Tool ID: `uuid`
- URL: https://dev.yunedia.com/uuid (ja: /ja/uuid)
- App: `apps/dev`, island: `src/components/UuidTool.tsx`

## Purpose

Generate UUID v4 and v7 values in bulk, and validate existing UUIDs.

## Behavior

- Generation calls `generateUuidV4` / `generateUuidV7` from
  `@yunedia/core-dev`, fed with `crypto.getRandomValues` bytes. v7 uses the
  current time in milliseconds, so values sort in creation order.
- Count is clamped to 1–100. Uppercase display is a pure presentation
  toggle.
- The hyphens toggle removes hyphens for display; because that is no longer
  the standard UUID text format, the page shows an explicit note whenever
  hyphens are off.
- The validator uses `isValidUuid` and `parseUuid` to report validity, the
  version number and the variant (NCS / RFC 4122 / Microsoft / reserved).

## Privacy

- UUIDs are generated locally and never sent to a server.

## Flow

```mermaid
flowchart TD
  A[Version + count + options] --> B[crypto.getRandomValues]
  B --> C[generateUuidV4 or generateUuidV7]
  C --> D[Apply case and hyphen display options]
  D --> E[List output]
  F[Pasted UUID] --> G[isValidUuid + parseUuid]
  G --> H[Show version and variant]
```
