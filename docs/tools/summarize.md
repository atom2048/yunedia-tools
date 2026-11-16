# Text Summarizer (ai.yunedia.com)

- Tool ID: `summarize` / App: `apps/ai` / Island: `Summarize.tsx`
- Purpose: Shorten a long text by extracting its key sentences.
  Free, no account.

## Processing

Extractive summarization only — no model, no rewriting:

1. Sentence splitting on `. ! ? 。 ！ ？` (keeping trailing quotes and
   brackets with their sentence).
2. Tokenization: lowercase word tokens for Latin text with a compact
   English stopword list; character bigrams for CJK runs with a
   compact Japanese stopword filter.
3. Scoring: each sentence scores the sum of its tokens' normalized
   frequencies (token count ÷ max token count) divided by the square
   root of its token length, times a small position bonus
   (1 + 0.15 × (1 − index/total)) favoring early sentences.
4. The top N sentences (by count 1–10, or by a keep-ratio) are output
   in their original order, with character counts before and after.

The UI and FAQ name the method honestly: "extractive,
frequency-based". It is not TextRank (no similarity graph or PageRank
iteration) and it is not generative summarization.

## Storage

None.

## Privacy

Everything runs in the browser; the text is never sent anywhere.

## Behaviour notes

Because output sentences are verbatim, the summary can read choppily
when sentences depend on context. The Japanese path (bigrams) is
cruder than the English word-based path; the FAQ says so.

## Flow

```mermaid
flowchart LR
  A[Text] --> B[Sentence split]
  B --> C[Tokenize + frequencies]
  C --> D[Score sentences]
  D --> E[Top N in original order + stats]
```
