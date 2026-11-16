# JWT Decoder

- Tool ID: `jwt`
- URL: https://dev.yunedia.com/jwt (ja: /ja/jwt)
- App: `apps/dev`, island: `src/components/JwtTool.tsx`

## Purpose

Inspect the header and payload of a JSON Web Token by decoding it — never
by trusting it.

## Behavior

- Decoding uses `decodeJwt` from `@yunedia/core-dev`: the token is split
  into its three parts, header and payload are Base64URL-decoded and parsed
  as JSON, and the signature is returned as raw text.
- The `exp`, `iat` and `nbf` claims are shown both as raw Unix timestamps
  and as ISO 8601 times. An expired `exp` or a future `nbf` is flagged.
- A prominent warning card, shown before the input, states that decoding is
  not verification: the signature is not checked, anyone can forge token
  contents, and the result must not be trusted on its own.
- Registry: `dataClass: sensitive`, `ads: false`.

## Privacy

- The token is processed only in memory in the browser. It is never stored
  (no localStorage, no state persistence) and never sent anywhere.

## Flow

```mermaid
flowchart TD
  A[Token pasted] --> B[decodeJwt]
  B -- Malformed --> C[Show error]
  B -- OK --> D[Show header and payload JSON]
  D --> E[Show exp/iat/nbf raw and ISO]
  D --> F[Show signature as unverified text]
```
