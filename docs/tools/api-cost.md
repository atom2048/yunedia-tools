# API Cost Calculator (ai.yunedia.com)

- Tool ID: `api-cost` / App: `apps/ai` / Island: `ApiCost.tsx`
- Purpose: Estimate LLM API spend from token counts using a dated,
  sourced price table. Free, no account.

## Processing

All arithmetic uses `apps/ai/src/lib/pricing.ts`. The price table was
verified on the providers' official pricing pages on 2026-11-16
(`PRICES_AS_OF`), and the sources are linked inside the tool. Cost per
request = fresh input × input rate + cached input × cached rate (or the
input rate when the model has no cached price) + output × output rate,
all per 1M tokens. Daily = per-request × requests/day; monthly = daily
× 30.

Two input modes: direct token counts, or a text mode that estimates
input tokens as characters ÷ 4. The text mode is labeled as an estimate
everywhere it appears and points to the Token Counter for exact GPT
counts. Cached input tokens are clamped to at most the input tokens.

## Storage

None.

## Privacy

Everything is computed in the browser; pasted text is never sent
anywhere.

## Behaviour notes

Model notes from the price data (for example tiered pricing and
scheduled price changes) are displayed next to the model selector so a
known future change is never silently ignored. Discounts, free tiers,
batch pricing and taxes are out of scope and the page says so.

## Flow

```mermaid
flowchart LR
  A[Model + token counts] --> C[computeCost in pricing.ts]
  B[Pasted text] --> D[chars / 4 estimate] --> C
  C --> E[Per request / day / month]
```
