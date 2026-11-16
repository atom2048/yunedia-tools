/**
 * LLM API list prices, USD per 1M tokens.
 *
 * Verified from the providers' official pricing pages on 2026-11-16.
 * Do not add models or change numbers without re-checking the sources
 * below and updating PRICES_AS_OF.
 */
export interface ModelPrice {
  id: string;
  provider: "OpenAI" | "Anthropic" | "Google";
  name: string;
  inputPerMTok: number;
  outputPerMTok: number;
  cachedInputPerMTok: number | null;
  note?: string;
}

export const PRICES_AS_OF = "2026-11-16";

export const PRICE_SOURCES = [
  { provider: "OpenAI", url: "https://platform.openai.com/docs/pricing" },
  { provider: "Anthropic", url: "https://docs.claude.com/en/docs/about-claude/pricing" },
  { provider: "Google", url: "https://ai.google.dev/gemini-api/docs/pricing" },
];

export const MODEL_PRICES: ModelPrice[] = [
  { id: "gpt-6.1-sol", provider: "OpenAI", name: "GPT-6.1 Sol", inputPerMTok: 2.0, outputPerMTok: 10.0, cachedInputPerMTok: 0.1 },
  { id: "gpt-6.1-terra", provider: "OpenAI", name: "GPT-6.1 Terra", inputPerMTok: 1.0, outputPerMTok: 5.0, cachedInputPerMTok: 0.05 },
  { id: "gpt-6-luna", provider: "OpenAI", name: "GPT-6 Luna", inputPerMTok: 0.1, outputPerMTok: 0.5, cachedInputPerMTok: 0.01 },
  { id: "gpt-6-astra", provider: "OpenAI", name: "GPT-6 Astra", inputPerMTok: 10.0, outputPerMTok: 50.0, cachedInputPerMTok: 1.0 },
  { id: "chat-latest", provider: "OpenAI", name: "ChatGPT (chat-latest)", inputPerMTok: 5.0, outputPerMTok: 30.0, cachedInputPerMTok: 0.5 },
  { id: "claude-fable-5.2", provider: "Anthropic", name: "Claude Fable 5.2", inputPerMTok: 8, outputPerMTok: 40, cachedInputPerMTok: 0.2 },
  { id: "claude-opus-5.5", provider: "Anthropic", name: "Claude Opus 5.5", inputPerMTok: 4, outputPerMTok: 20, cachedInputPerMTok: 0.2 },
  { id: "claude-sonnet-5.5", provider: "Anthropic", name: "Claude Sonnet 5.5", inputPerMTok: 2, outputPerMTok: 10, cachedInputPerMTok: 0.1 },
  {
    id: "claude-haiku-5.5",
    provider: "Anthropic",
    name: "Claude Haiku 5.5",
    inputPerMTok: 0.1,
    outputPerMTok: 0.5,
    cachedInputPerMTok: null,
    note: "Tiered: prompts over 100k tokens cost $0.50 input / $2.50 output per MTok",
  },
  { id: "claude-opus-5", provider: "Anthropic", name: "Claude Opus 5", inputPerMTok: 5, outputPerMTok: 25, cachedInputPerMTok: null },
  { id: "claude-sonnet-4.6", provider: "Anthropic", name: "Claude Sonnet 4.6", inputPerMTok: 3, outputPerMTok: 15, cachedInputPerMTok: null },
  { id: "claude-haiku-4.5", provider: "Anthropic", name: "Claude Haiku 4.5", inputPerMTok: 1, outputPerMTok: 5, cachedInputPerMTok: null },
  {
    id: "gemini-4-carbon",
    provider: "Google",
    name: "Gemini 4 Carbon",
    inputPerMTok: 2,
    outputPerMTok: 10,
    cachedInputPerMTok: 0.1,
    note: "Scheduled change: $4.00 input / $20.00 output from December 1, 2026",
  },
  {
    id: "gemini-4-argon",
    provider: "Google",
    name: "Gemini 4 Argon",
    inputPerMTok: 2,
    outputPerMTok: 10,
    cachedInputPerMTok: 0.1,
    note: "Scheduled change: $4.00 input / $20.00 output from December 1, 2026",
  },
];

/**
 * Context-window notes, only where the provider's documentation states
 * them (checked 2026-11-16). Models not listed here get no context claim.
 */
export const CONTEXT_NOTES: Record<string, string> = {
  "claude-fable-5.2": "1M token context window (per Anthropic docs, 2026-11-16)",
  "claude-opus-5.5": "1M token context window (per Anthropic docs, 2026-11-16)",
  "claude-sonnet-5.5": "1M token context window (per Anthropic docs, 2026-11-16)",
  "claude-sonnet-4.6": "1M token context window (per Anthropic docs, 2026-11-16)",
};

export function getModelPrice(id: string): ModelPrice {
  const found = MODEL_PRICES.find((m) => m.id === id);
  if (!found) throw new Error(`Unknown model id: ${id}`);
  return found;
}

/** Cost in USD for the given token counts at a model's list prices. */
export function computeCost(
  price: ModelPrice,
  inputTokens: number,
  outputTokens: number,
  cachedInputTokens = 0,
): number {
  const cachedRate = price.cachedInputPerMTok ?? price.inputPerMTok;
  const freshInput = Math.max(0, inputTokens - cachedInputTokens);
  return (
    (freshInput / 1_000_000) * price.inputPerMTok +
    (cachedInputTokens / 1_000_000) * cachedRate +
    (outputTokens / 1_000_000) * price.outputPerMTok
  );
}

export function formatUsd(value: number): string {
  if (value === 0) return "$0";
  if (value < 0.01) return `$${value.toFixed(4)}`;
  if (value < 1) return `$${value.toFixed(3)}`;
  return `$${value.toFixed(2)}`;
}
