# QR Code Scanner (qr-scanner)

- URL: https://qr.yunedia.com/scan (ja: /ja/scan)
- App: apps/qr-text, island `QrScanner.tsx`
- Registry: subdomain `qr`, path `/scan`, ads disallowed, permission: camera

## Purpose

Decode QR codes from the device camera or from an image file and show the
content safely as plain text.

## Processing

- Decoding uses `@zxing/browser` (`BrowserQRCodeReader`).
- Camera mode starts only from an explicit button press via
  `decodeFromVideoDevice`. After permission is granted, video devices are
  listed with `listVideoInputDevices` and a select is shown when more than
  one camera exists.
- Stop calls `controls.stop()` and additionally stops every media track; the
  same cleanup runs on unmount and when switching to file mode.
- File mode decodes with `decodeFromImageUrl` on an object URL, which is
  revoked immediately after decoding.
- The result is rendered as text in a `<pre>`. If it parses as an http(s)
  URL, a separate link is offered with `rel="noopener noreferrer"` that the
  user must click. Navigation is never automatic. `WIFI:`, `tel:` and
  `mailto:` payloads are shown as text only.
- Permission-denied (`NotAllowedError`) and no-camera (`NotFoundError`)
  failures map to dedicated messages; other errors show their message.

## Privacy

- Frames and image files are decoded locally and never uploaded.
- The camera is active only while scanning. Decoded content is not stored,
  logged or sent anywhere.

## Flow

```mermaid
flowchart TD
  A[Choose input mode] --> B{Camera}
  B --> C[Press Start, grant permission]
  C --> D[decodeFromVideoDevice loop]
  D --> E[Result text]
  B -- file --> F[Pick image file]
  F --> G[decodeFromImageUrl on object URL]
  G --> E
  E --> H{http(s) URL?}
  H -- yes --> I[Show text + manual open link + warning]
  H -- no --> J[Show text + Copy button]
  D --> K[Stop: controls.stop + stop tracks]
```
