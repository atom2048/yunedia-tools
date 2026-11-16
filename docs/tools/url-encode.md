# URL Encoder / Decoder

- Tool ID: `url-encode`
- URL: https://dev.yunedia.com/url-encode (ja: /ja/url-encode)
- App: `apps/dev`, island: `src/components/UrlEncode.tsx`

## Purpose

Percent-encode and decode text or URLs, with both component and full-URL
modes.

## Behavior

- Component mode uses `encodeURIComponent` / `decodeURIComponent`, escaping
  separators such as `&` and `=`; it is meant for query parameter values.
- Full URL mode uses `encodeURI` / `decodeURI`, leaving structural
  characters intact.
- Decode failures (invalid percent-escapes such as `%ZZ`) are caught and
  explained in plain language instead of throwing.
- `+` is deliberately not converted to a space; that rule belongs to
  `application/x-www-form-urlencoded`, and the page says so.

## Privacy

- 100% client-side. Nothing is stored or sent to a server.

## Flow

```mermaid
flowchart TD
  A[Input + mode] --> B{Encode or decode?}
  B -- Encode --> C[encodeURIComponent or encodeURI]
  B -- Decode --> D[decodeURIComponent or decodeURI]
  D -- URIError --> E[Show plain-language error]
  C & D --> F[Show result]
```
