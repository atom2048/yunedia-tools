# QR Code Generator (qr-generator)

- URL: https://qr.yunedia.com/ (ja: /ja/)
- App: apps/qr-text, island `QrGenerator.tsx`
- Registry: subdomain `qr`, path `/`, ads allowed

## Purpose

Generate QR codes for URLs, free text, Wi-Fi credentials and contact cards,
and download them as PNG or SVG for printing or sharing.

## Processing

- Content is assembled per type. Wi-Fi uses the standard `WIFI:` payload with
  `\ ; , : "` escaped; contacts use a vCard 3.0 payload with escaped fields.
- Rendering uses the `qrcode` package: `toDataURL` for the PNG preview and
  download, `toString` (SVG) for the vector download.
- The preview regenerates 200 ms after the last input change. Size
  (256/512/1024 px) and error correction level (L/M/Q/H) are user options.
- The exact payload string is shown read-only so users can verify what a
  scanner will read before sharing the code.
- Library errors (content exceeding QR capacity) are caught and displayed.

## Privacy

- Everything runs in the browser. URLs, Wi-Fi passwords and contact details
  are never sent to a server and nothing is stored.

## Flow

```mermaid
flowchart TD
  A[Select content type] --> B[Fill in fields]
  B --> C[Build payload: URL / text / WIFI: / vCard]
  C --> D{Payload empty?}
  D -- yes --> E[Show empty state]
  D -- no --> F[Debounced render with qrcode]
  F --> G{Within capacity?}
  G -- no --> H[Show library error message]
  G -- yes --> I[Preview PNG + payload text]
  I --> J[Download PNG or SVG]
```
