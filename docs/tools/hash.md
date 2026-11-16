# Hash Calculator

- Tool ID: `hash`
- URL: https://dev.yunedia.com/hash (ja: /ja/hash)
- App: `apps/dev`, island: `src/components/HashTool.tsx`

## Purpose

Compute SHA family digests of text or a file with the Web Crypto API.

## Behavior

- Algorithms: SHA-1, SHA-256, SHA-384, SHA-512, computed with
  `crypto.subtle.digest` and shown as lowercase hex (uppercase toggle
  available), each with its own copy button.
- Input is either the text box (encoded as UTF-8) or a selected file; a
  chosen file takes precedence, and editing the text switches back to text.
- MD5 is intentionally not offered. The page explains why: Web Crypto does
  not provide MD5, and MD5 is collision-broken. The notes also warn that
  SHA-1 has demonstrated collisions and that password storage needs a
  dedicated password hash (bcrypt/Argon2), not a raw digest.
- Registry: `dataClass: sensitive`, `ads: false`. The island loads no
  third-party code; only this site's own bundle runs on the page.

## Privacy

- Input is hashed locally and never leaves the device.

## Flow

```mermaid
flowchart TD
  A[Text or file] --> B[Get bytes: TextEncoder or arrayBuffer]
  B --> C[crypto.subtle.digest for each algorithm]
  C --> D[Hex encode and show with copy buttons]
```
