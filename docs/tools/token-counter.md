# LLM Token Counter (ai.yunedia.com)

- Tool ID: `token-counter` / App: `apps/ai` / Island: `TokenCounter.tsx`
- Purpose: Count tokens for major LLM families, exactly where a real
  tokenizer is available and as a clearly labeled estimate elsewhere.
  Free, no account.

## Processing

OpenAI models are counted exactly in the browser with `gpt-tokenizer`:
GPT-4o and GPT-4o mini use the `o200k_base` encoding, GPT-4 and
GPT-3.5 Turbo use `cl100k_base`. The count is the length of the encoded
token array, identical to what those APIs meter.

Claude, Gemini, Llama and Mistral do not publish a browser tokenizer, so
the page shows an estimate instead: characters ÷ 3.6 for Claude and
characters ÷ 4 for Gemini, Llama and Mistral, rounded. The result is
always badged ESTIMATE and the heuristic is printed under the result.
Character count uses Unicode code points; word count splits on
whitespace.

## Storage

None. The text lives only in the textarea state.

## Privacy

Counting runs entirely in the browser. The input text is never sent to
a server.

## Behaviour notes

The page states explicitly that CJK text usually costs more tokens per
character than English, and invites the user to verify it with the exact
GPT counters. Estimates can be far off for code, long numbers and
non-English text; the FAQ says so.

## Flow

```mermaid
flowchart LR
  A[Textarea input] --> B{Model selected}
  B -->|GPT-4o / GPT-4| C[gpt-tokenizer encode - exact]
  B -->|Claude / Gemini / Llama / Mistral| D[chars / divisor - estimate]
  C --> E[Tokens + chars + words]
  D --> E
```
