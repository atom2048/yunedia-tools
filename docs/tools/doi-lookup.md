# DOI Lookup (study.yunedia.com/doi)

- Tool ID: `doi-lookup` / App: `apps/study` / Island: `DoiLookup.tsx`
- Purpose: Resolve a DOI against the public Crossref database and show
  its metadata plus an APA-formatted citation. Free, no account.

## Processing

Input is normalized first: `https://doi.org/` and `http://dx.doi.org/`
prefixes and a leading `doi:` are stripped, and the remainder must match
the DOI pattern `10.<4-9 digits>/<suffix>` or an inline error is shown
without any network call. On lookup the island fetches
`https://api.crossref.org/works/<encodeURIComponent(doi)>` with
`Accept: application/json`. A 404 maps to a "not found" message; other
failures map to a generic failure message. The displayed fields are
title, authors, container title, publication year (`published`, falling
back to `issued`), work type and DOI. The APA citation is assembled from
the same metadata (authors as initials, sentence-case title, https://
doi.org link).

## Storage

None. Results exist only in component state.

## Privacy

This is the only study tool that makes a network request, and the page
states this explicitly: only the entered DOI is sent, to Crossref's
public API. No other data leaves the browser.

## Behaviour notes

The lookup button is disabled while a request is in flight. Citation
copying uses the shared clipboard helper with a fallback.

## Limitations

Coverage is limited to DOIs registered with Crossref; DOIs from other
registries (for example DataCite) may not resolve. Metadata quality
depends on what publishers registered — fields can be missing, and the
generated citation inherits any errors in the registered data. No batch
lookup and no styles other than APA.

## Flow

```mermaid
flowchart LR
  A[DOI or doi.org link] --> B[Normalize + validate]
  B -->|invalid| C[Inline error, no request]
  B -->|valid| D[GET api.crossref.org/works/...]
  D -->|404| E[Not found message]
  D -->|ok| F[Metadata + APA citation]
  F --> G[Copy citation]
```
