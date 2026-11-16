# Base64 Encoder / Decoder

- Tool ID: `base64`
- URL: https://dev.yunedia.com/base64 (ja: /ja/base64)
- App: `apps/dev`, island: `src/components/Base64Tool.tsx`

## Purpose

Encode and decode Base64 for text and files, entirely in the browser.

## Behavior

- Text mode uses `encodeBase64Text` / `decodeBase64Text` from
  `@yunedia/core-dev`, which are UTF-8 safe. An optional URL-safe alphabet
  (`-` and `_`, no padding) applies to encoding.
- Text decoding validates UTF-8 strictly, so arbitrary binary data fails
  with an error instead of producing mojibake.
- File mode reads the file as bytes and encodes with `bytesToBase64`; it
  also produces a `data:` URL. Files are capped at 10 MB and the cap is
  stated in the UI and enforced before reading.
- Decode-to-file takes Base64 input plus a MIME type and downloads the
  decoded bytes as `decoded.bin` via `base64ToBytes` and a Blob URL.

## Privacy

- Files and text are processed only in the browser and never uploaded.

## Flow

```mermaid
flowchart TD
  A{Input kind}
  A -- Text --> B[encodeBase64Text / decodeBase64Text]
  A -- File up to 10 MB --> C[bytesToBase64 + data URL]
  A -- Base64 to file --> D[base64ToBytes then Blob download]
  B & C & D --> E[Show result or error]
```
