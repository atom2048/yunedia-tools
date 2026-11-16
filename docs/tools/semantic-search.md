# Semantic Search (On-device) (ai.yunedia.com)

- Tool ID: `semantic-search` / App: `apps/ai` / Island: `SemanticSearch.tsx`
- Purpose: Rank the user's own documents against a query by meaning,
  with embeddings computed on-device. Free, no account.

## Processing

Transformers.js `feature-extraction` pipeline with
`Xenova/all-MiniLM-L6-v2` (roughly 25 MB download), loaded lazily via
dynamic `import()` inside the search handler, `device: "wasm"`,
`dtype: "q8"`, cached in a module-level variable. Documents and the
query are embedded in one call with `pooling: "mean"` and
`normalize: true`, so cosine similarity is the dot product of the
returned vectors.

Input format: one textarea, documents separated by blank lines
(2–20 documents, validated with a clear message). If a block has
multiple lines, its first line is treated as the title; the full
block (title included) is what gets embedded. Results list every
document ranked by score, showing title, score and body.

## Storage

None. Documents and queries exist only in page state.

## Privacy

Documents and the query never leave the device. The only network
traffic is the one-time model download from Hugging Face.

## Behaviour notes

The model is English-centric: it was trained mostly on English, and
the page states plainly, before the first run, that Japanese and
other non-English documents usually rank poorly. Scores are relative
ranking signals within the given document set, not absolute quality
measures; the FAQ explains this.

## Flow

```mermaid
flowchart LR
  A[Documents - blank-line separated] --> P[Parse + titles]
  Q[Query] --> E[Embed docs + query on-device]
  P --> E
  E --> R[Cosine rank + scores]
```
