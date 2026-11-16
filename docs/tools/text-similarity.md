# Text Similarity (ai.yunedia.com)

- Tool ID: `text-similarity` / App: `apps/ai` / Island: `TextSimilarity.tsx`
- Purpose: Measure how similar two texts are with three classic
  surface metrics. Free, no account.

## Processing

Tokenization rule (documented on the page): if more than 30% of a
text's characters are CJK, it is split into character bigrams over
CJK runs; otherwise it is split into lowercase word tokens on
non-letter/non-digit boundaries.

1. TF-IDF cosine: term frequencies normalized by document length,
   inverse document frequency over the 2-document corpus with +1
   smoothing (ln(2/df) + 1), cosine of the two vectors.
2. Jaccard: |A ∩ B| / |A ∪ B| over the token sets (1 when both are
   empty).
3. Normalized Levenshtein similarity: 1 − edit distance ÷ max length,
   computed over Unicode code points with a two-row dynamic program.
   Each text is capped at 5,000 characters for this metric, and the
   page says so when truncation happens.

Each metric card explains in one line what it measures, because the
three disagree by design: TF-IDF weighs distinctive words, Jaccard
ignores repetition, Levenshtein sees raw characters and order.

## Storage

None.

## Privacy

All computation is local; neither text leaves the browser.

## Behaviour notes

These are surface metrics, not meaning: paraphrases can score low.
The page and FAQ say so and point to the Semantic Search tool for
meaning-level comparison. It is not a plagiarism detector.

## Flow

```mermaid
flowchart LR
  A[Text A] --> T[Tokenize]
  B[Text B] --> T
  T --> M1[TF-IDF cosine]
  T --> M2[Jaccard]
  A --> M3[Levenshtein - capped 5000 chars]
  B --> M3
```
