/**
 * Extractive, frequency-based text summarization.
 *
 * Extracted verbatim (pure functions only) from
 * `apps/ai/src/components/Summarize.tsx` — the component keeps its own
 * copy and is unchanged. Sentences are scored by how often their
 * important words appear in the whole text, with a small bonus for
 * early sentences; the output is original sentences copied as-is.
 * Nothing is rewritten or generated, and no model is involved.
 */

const EN_STOPWORDS = new Set(
  "a an the and or but if then else of at by for with about into through after over between out against during without before under around among is am are was were be been being have has had do does did will would shall should can could may might must i you he she it we they me him her us them my your his its our their this that these those as from in on to not no so than too very".split(
    " ",
  ),
);

const JA_STOPWORDS = new Set(
  "は が を に へ と の で や も だ です ます た て い る れ さ せ し く す る こと もの ため よう な に は から まで より など として について という といった における に対して によって により による でも ある いる なる れる られる せる させる たい ない なく".split(
    " ",
  ),
);

export function splitSentences(text: string): string[] {
  const normalized = text.replace(/\s+/g, " ").trim();
  if (normalized === "") return [];
  const parts = normalized.match(/[^.!?。！？]+[.!?。！？]+["'”’）)]*|[^.!?。！？]+$/g);
  return (parts ?? [normalized]).map((p) => p.trim()).filter((p) => p !== "");
}

function tokenize(sentence: string): string[] {
  const lower = sentence.toLowerCase();
  const latin = lower.match(/[a-z0-9']+/g) ?? [];
  const cjk = lower.match(/[぀-ヿ一-鿿]+/g) ?? [];
  const tokens: string[] = [...latin.filter((w) => !EN_STOPWORDS.has(w))];
  for (const run of cjk) {
    // Character bigrams for Japanese/Chinese runs, minus stopword-only bigrams.
    const chars = Array.from(run);
    if (chars.length === 1) {
      tokens.push(chars[0] as string);
    } else {
      for (let i = 0; i < chars.length - 1; i++) {
        const bigram = (chars[i] as string) + (chars[i + 1] as string);
        if (!JA_STOPWORDS.has(chars[i] as string) || !JA_STOPWORDS.has(chars[i + 1] as string)) {
          tokens.push(bigram);
        }
      }
    }
  }
  return tokens;
}

export interface ScoredSentence {
  index: number;
  text: string;
  score: number;
}

/**
 * Score every sentence and return the top `keepCount` of them, restored
 * to their original order. Mirrors the component's summarize().
 */
export function summarizeSentences(text: string, keepCount: number): ScoredSentence[] {
  const sentences = splitSentences(text);
  if (sentences.length === 0) return [];
  const tokenized = sentences.map(tokenize);
  const freq = new Map<string, number>();
  for (const tokens of tokenized) {
    for (const t of tokens) freq.set(t, (freq.get(t) ?? 0) + 1);
  }
  const maxFreq = Math.max(1, ...freq.values());
  const scored: ScoredSentence[] = sentences.map((sentence, index) => {
    const tokens = tokenized[index] as string[];
    if (tokens.length === 0) return { index, text: sentence, score: 0 };
    const sum = tokens.reduce((acc, t) => acc + (freq.get(t) ?? 0) / maxFreq, 0);
    const lengthFactor = Math.sqrt(tokens.length);
    const positionBonus = 1 + 0.15 * (1 - index / sentences.length);
    return { index, text: sentence, score: (sum / lengthFactor) * positionBonus };
  });
  const keep = Math.max(1, Math.min(keepCount, sentences.length));
  return [...scored]
    .sort((a, b) => b.score - a.score)
    .slice(0, keep)
    .sort((a, b) => a.index - b.index);
}

export interface SummarizeOptions {
  /** Keep this many sentences (default 3). Takes precedence over `ratio`. */
  sentences?: number;
  /** Keep this percentage of the sentences (1..100) when `sentences` is unset. */
  ratio?: number;
}

/** Summarize to a single string: the kept sentences joined with spaces. */
export function summarizeText(text: string, options?: SummarizeOptions): string {
  const total = splitSentences(text).length;
  if (total === 0) return "";
  let keep: number;
  if (options?.sentences !== undefined) {
    keep = options.sentences;
  } else if (options?.ratio !== undefined) {
    const ratio = Math.min(100, Math.max(1, options.ratio));
    keep = Math.max(1, Math.round((total * ratio) / 100));
  } else {
    keep = 3;
  }
  return summarizeSentences(text, keep)
    .map((s) => s.text)
    .join(" ");
}
