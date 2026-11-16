# Internet Speed Test (speed.yunedia.com)

- Tool ID: `speed-test` / App: `apps/dev` / Island: `SpeedTest.tsx`
- Purpose: Measure the connection between the visitor's browser and this
  site — latency, jitter, download and upload — using only same-origin
  requests. Free, no account, no third-party measurement service.

## Processing

One "Run test" button runs three phases in order, timed with
`performance.now()`:

1. **Latency** — 5 sequential fetches of `/favicon.svg` with
   `cache: "no-store"` and a random query string; the response body is
   fully consumed so the timing covers the whole round trip. Reports the
   average of the 5 samples; jitter is the average absolute difference
   between successive samples.
2. **Download** — fetches `/speed-payload.bin` (a 5 MiB random-data asset
   shipped in `apps/dev/public/`, exactly 5,242,880 bytes) with
   `cache: "no-store"` and a random query string. The body is read with a
   `ReadableStream` reader, summing bytes and elapsed time; live progress
   (MB so far) is shown. Repeats for up to 4 rounds or about 10 seconds.
   Mbps = total bits ÷ total seconds.
3. **Upload** — POSTs 1 MiB Blob bodies (an `ArrayBuffer` filled with
   `crypto.getRandomValues`, filled in 64 KiB slices because of the API's
   per-call quota) to the same-origin endpoint `/__speed-upload`, which
   the platform provides; it discards the body and returns 204. Repeats
   for about 8 seconds; Mbps = acknowledged bits ÷ elapsed seconds.

Results are shown with the test date/time and an on-page note that they
measure the route between the visitor and Cloudflare and vary with
network conditions.

## Endpoint contract

`POST /__speed-upload` must accept an arbitrary binary body, discard it,
and return a success status (204). The island only counts bytes from
responses with an OK status. In an environment without this endpoint
(for example a plain static preview), the upload phase reports a clear
"upload test unavailable" message and the latency/download results are
still shown.

## Storage

None. Results live in page state only and are never sent anywhere.

## Privacy

The downloaded payload and the uploaded random bytes travel only between
the browser and this site's own origin. No measurement result is stored
on a server.

## Behaviour notes

- Failed phases are reported individually in the UI; numbers are never
  fabricated or carried over from a previous run (state is reset at the
  start of each run).
- A full run can transfer a few dozen megabytes. On slow uplinks a single
  1 MiB upload may take longer than the 8-second target window; the loop
  checks the deadline after each acknowledged chunk.
- The measurement uses a single connection per phase, so results can be
  lower than multi-connection speed services. This is expected.

## Flow

```mermaid
flowchart LR
  A[Run test] --> B[Latency: 5 x /favicon.svg]
  B --> C[Download: stream /speed-payload.bin]
  C --> D[Upload: POST 1 MiB chunks to /__speed-upload]
  D --> E[Results table + test time + route note]
  D -. endpoint error .-> F[Upload unavailable message]
```
