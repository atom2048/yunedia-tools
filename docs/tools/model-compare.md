# AI Model Comparison (ai.yunedia.com)

- Tool ID: `model-compare` / App: `apps/ai` / Island: `ModelCompare.tsx`
- Purpose: Compare the list prices of major LLM API models and inspect
  up to three of them side by side. Free, no account.

## Processing

The table renders `MODEL_PRICES` from `apps/ai/src/lib/pricing.ts`
(prices verified from official pages on 2026-11-16; date and sources
are shown on the page). Clicking the Input or Output header sorts by
that price, toggling direction on repeat clicks. The compare mode
accepts at most 3 models (a warning appears when a 4th is ticked) and
shows, per model, the price fields plus the cost of a fixed sample
workload: 10,000 input + 2,000 output tokens, computed with the shared
`computeCost`.

Context-window notes come from `CONTEXT_NOTES` in pricing.ts and exist
only for the Anthropic models whose official documentation states a 1M
token window. No context claim is made for any other model.

## Storage

None.

## Privacy

Static data rendered locally; nothing is sent anywhere.

## Behaviour notes

The page compares prices only. It makes no claim about model quality,
speed or suitability, and the FAQ says so explicitly.

## Flow

```mermaid
flowchart LR
  A[MODEL_PRICES] --> B[Sortable table]
  B --> C[Tick up to 3]
  C --> D[Side-by-side cards + sample workload cost]
```
