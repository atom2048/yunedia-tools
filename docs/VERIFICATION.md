# Verification log (Yunedia Tools 2.0, Phase F3 onwards)

Evidence for runtime verification, newest first. "Verified" here means the
behavior was actually exercised, not just code-read. Anything not listed is
unverified.

## 2026-11-16 - Two-client chat (production, cloud browser)

- Client A created a chat room on chat.yunedia.com (30 min expiry), status
  Connected, sent a message; it appeared in A's history.
- Client B (separate browser window) joined with the room code: status
  Connected, participant count "2 people in the room", and A's earlier
  message was replayed under the "Messages from before you joined" divider.
- B sent a reply; A saw it live in the history with B's display name, and
  the participant count on A's side also showed 2.
- Result: room creation, join, history replay, bidirectional live delivery
  and participant counting all work in production.

Still unverified (need CI Playwright with fake media devices or real
devices): WebRTC file/camera/location transfers between peers, forced
disconnect/reconnect mid-transfer, AI model inference on real hardware,
service-worker offline behavior under a real network drop (covered by
tests/e2e/offline.spec.ts once CI runs).

## 2026-11-16 - Workflow Studio text/data presets (production, cloud browser)

- JSON pipeline preset with input {"name":"Ada","age":36,"tags":["math","code"]}:
  Validate JSON -> Format JSON -> Generate JSON Schema all finished Done;
  the final output was a JSON Schema whose properties include name (string),
  age (integer) and tags (array of string) - schema inference works live.
- Summarize-and-save preset on a 3-sentence paragraph: both steps Done and
  the memo save reported savedTo "yt-workspace-memo". The fixture had
  exactly 3 sentences and the preset keeps 3, so the text was unchanged
  (correct extractive behavior for that input, not a summarization proof).
- Known cosmetic wart: per-step previews for passthrough steps display the
  step meta object rather than the text body; the final output is correct.

## 2026-11-16 - Workflow Studio media presets (production, cloud browser)

- Images to PDF: photo-test.png (1.2 KB) -> compress (JPEG, 320x240; the
  tiny PNG fixture grew to 3.3 KB - before/after bytes are shown honestly
  in the UI) -> PDF, 1 page, 4.2 KB, download offered.
- PDF to text: sample.pdf (2 pages) -> pdf.toImages (2 PNG pages) ->
  first page -> OCR recognized "Page One" (the page's actual text).
  The first-page-only note is displayed in the chain.
- Not runtime-verified: the Audio to memo preset (transcription model
  download is not possible in the cloud browser) and multi-image
  compress. Engine-level tests cover the steps; browser proof for
  transcription awaits CI or a real device.
