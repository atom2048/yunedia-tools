# Wi-Fi QR Code Generator

- **URL**: https://qr.yunedia.com/wifi (ja: /ja/wifi)
- **Purpose**: A task-intent variant of the QR Code Generator for the single most common QR job: a printable code that joins guests to a Wi-Fi network. The generator opens with the Wi-Fi form preselected and carries guidance that only applies to this use case (guest-network safety, hidden SSIDs, band behaviour).
- **Relationship to the parent tool**: This is the same `QrGenerator` island as https://qr.yunedia.com/ — no forked logic. The page passes `initialTab="wifi"`, which the component applies once on mount (ref-guarded effect calling the existing tab setter). The shared session state keeps its normal semantics afterwards: the main generator page still restores the last-used tab within a session.
- **Inputs**: Network name (SSID), encryption (WPA / WEP / open), password (only for encrypted networks), hidden-network flag, image size, error-correction level.
- **Processing**: Identical to the parent tool — the `WIFI:T:…;S:…;P:…;;` payload is built with the standard escaping (`\ ; , : "`), rendered with the `qrcode` package to a PNG data URL and an SVG string, entirely in the browser.
- **Actions**: Download PNG, download SVG, copy the PNG image to the clipboard (only rendered when the browser exposes the async clipboard image API; Download PNG is the fallback), and copy the exact payload text. The payload preview shows precisely what a scanner will read, including the password — the page says so.
- **Storage**: Session storage via `@yunedia/state` under the shared `qr-generator` namespace: tab, SSID, encryption, hidden flag, size and error-correction level. **The Wi-Fi password is never persisted in any backend** — it lives in component state only (repo persistence rule, same as the parent tool).
- **Privacy**: Nothing is uploaded or sent anywhere; generation is on-device. The page notes state plainly that the printed code is equivalent to the password itself and recommend a guest network for public spaces.
- **Ads**: Disabled on this page (registry `ads: false`) — it is a credential-handling page, treated like the other sensitive pages even though ads are globally disabled until a Publisher ID exists.

```mermaid
flowchart LR
  A[Open /wifi] --> B[QrGenerator island mounts]
  B --> C[initialTab effect selects Wi-Fi tab once]
  C --> D[SSID + encryption + password]
  D --> E[WIFI payload with escaping]
  E --> F[PNG / SVG render]
  F --> G[Download, copy image, or copy payload]
```
