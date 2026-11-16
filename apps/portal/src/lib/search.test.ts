import { afterEach, describe, expect, it } from "vitest";
import {
  SEARCH_MISS_KEY,
  damerauLevenshtein,
  fuzzyThreshold,
  recordSearchMiss,
  scoreTool,
  searchTools,
  suggestTools,
  tokenize,
  type SearchableTool,
} from "./search";

const timer: SearchableTool = {
  id: "timer",
  name: { en: "Timer" },
  description: { en: "Countdown with alerts" },
  category: "time",
};
const stopwatch: SearchableTool = {
  id: "stopwatch",
  name: { en: "Stopwatch" },
  description: { en: "Lap timer" },
  category: "time",
};
const calculator: SearchableTool = {
  id: "calculator",
  name: { en: "Calculator" },
  description: { en: "Basic and scientific calculator" },
  keywords: { en: "math, arithmetic" },
  category: "calc",
};
const jsonFormatter: SearchableTool = {
  id: "json-formatter",
  name: { en: "JSON Formatter" },
  description: { en: "Format and validate JSON" },
  keywords: { en: "prettify, beautify" },
  category: "dev",
};
const coreTools = [timer, stopwatch, calculator, jsonFormatter];

const ids = (tools: SearchableTool[]): string[] => tools.map((tool) => tool.id);

describe("tokenize", () => {
  it("splits on ASCII and full-width spaces and lowercases", () => {
    expect(tokenize("  JSON   Formatter ")).toEqual(["json", "formatter"]);
    expect(tokenize("json　formatter")).toEqual(["json", "formatter"]);
    expect(tokenize("")).toEqual([]);
  });
});

describe("exact search (existing behavior)", () => {
  it("returns every tool for an empty query, in registry order", () => {
    expect(ids(searchTools(coreTools, "", "en"))).toEqual(ids(coreTools));
    expect(ids(searchTools(coreTools, "   ", "en"))).toEqual(ids(coreTools));
  });

  it("ranks exact name above name prefix above name substring", () => {
    const ranked: SearchableTool[] = [
      {
        id: "my-timer",
        name: { en: "My Timer" },
        description: { en: "A timer" },
        category: "time",
      },
      {
        id: "timer-pro",
        name: { en: "Timer Pro" },
        description: { en: "Pro timer" },
        category: "time",
      },
      {
        id: "timer",
        name: { en: "Timer" },
        description: { en: "Countdown" },
        category: "time",
      },
    ];
    expect(ids(searchTools(ranked, "timer", "en"))).toEqual([
      "timer",
      "timer-pro",
      "my-timer",
    ]);
  });

  it("scores an exact name match at 100 and adds the phrase bonus", () => {
    expect(scoreTool(timer, ["timer"], "en")).toBe(100);
    // "json" = name prefix (60), "formatter" = name substring (50),
    // plus 25 because the phrase appears in the name.
    expect(scoreTool(jsonFormatter, ["json", "formatter"], "en")).toBe(135);
  });

  it("keeps AND semantics: one failing token excludes the tool", () => {
    expect(scoreTool(timer, ["timer", "json"], "en")).toBe(-1);
    expect(searchTools(coreTools, "json timer", "en")).toEqual([]);
  });

  it("matches keywords", () => {
    expect(ids(searchTools(coreTools, "arithmetic", "en"))).toEqual([
      "calculator",
    ]);
  });
});

describe("damerauLevenshtein", () => {
  it("handles empty strings and identity", () => {
    expect(damerauLevenshtein("", "")).toBe(0);
    expect(damerauLevenshtein("abc", "")).toBe(3);
    expect(damerauLevenshtein("", "abc")).toBe(3);
    expect(damerauLevenshtein("timer", "timer")).toBe(0);
  });

  it("counts insertion, deletion and substitution as 1", () => {
    expect(damerauLevenshtein("timer", "timers")).toBe(1);
    expect(damerauLevenshtein("timer", "time")).toBe(1);
    expect(damerauLevenshtein("timer", "tomer")).toBe(1);
  });

  it("counts an adjacent transposition as 1", () => {
    expect(damerauLevenshtein("timer", "timre")).toBe(1);
    expect(damerauLevenshtein("form", "from")).toBe(1);
  });

  it("computes multi-edit distances", () => {
    expect(damerauLevenshtein("kitten", "sitting")).toBe(3);
  });

  it("returns maxDistance + 1 once the bound is exceeded", () => {
    expect(damerauLevenshtein("kitten", "sitting", 2)).toBe(3);
    expect(damerauLevenshtein("abcdef", "uvwxyz", 2)).toBe(3);
    expect(damerauLevenshtein("timer", "timre", 1)).toBe(1);
  });
});

describe("fuzzyThreshold", () => {
  it("gives no slack below 4 characters, 1 up to 6, 2 from 7", () => {
    expect(fuzzyThreshold(0)).toBe(0);
    expect(fuzzyThreshold(3)).toBe(0);
    expect(fuzzyThreshold(4)).toBe(1);
    expect(fuzzyThreshold(6)).toBe(1);
    expect(fuzzyThreshold(7)).toBe(2);
    expect(fuzzyThreshold(12)).toBe(2);
  });
});

describe("fuzzy fallback in searchTools", () => {
  it("finds tools despite a transposed-letter typo, best field first", () => {
    // "timre" is one transposition from the name token "timer" and
    // from the description token "timer" in Stopwatch.
    expect(ids(searchTools(coreTools, "timre", "en"))).toEqual([
      "timer",
      "stopwatch",
    ]);
  });

  it("keeps AND semantics across tokens, mixing exact and fuzzy", () => {
    expect(ids(searchTools(coreTools, "json formater", "en"))).toEqual([
      "json-formatter",
    ]);
  });

  it("allows two edits for tokens of 7+ characters", () => {
    // "calculatrx" is two substitutions from "calculator".
    expect(ids(searchTools(coreTools, "calculatrx", "en"))).toEqual([
      "calculator",
    ]);
  });

  it("rejects two edits for tokens of 4-6 characters", () => {
    // "tomerr" is two edits from "timer" but has length 6.
    expect(searchTools(coreTools, "tomerr", "en")).toEqual([]);
  });

  it("never fuzzy-matches tokens shorter than 4 characters", () => {
    expect(searchTools(coreTools, "tmr", "en")).toEqual([]);
  });

  it("ranks a whole-name fuzzy match above a name-token fuzzy match", () => {
    const family: SearchableTool[] = [
      {
        id: "age-calculator",
        name: { en: "Age Calculator" },
        description: { en: "Age from a birth date" },
        category: "calc",
      },
      {
        id: "calculator",
        name: { en: "Calculator" },
        description: { en: "Everyday arithmetic" },
        category: "calc",
      },
    ];
    // Both names contain the token "calculator" (one edit away), but
    // only one tool is actually called "Calculator".
    expect(ids(searchTools(family, "calculater", "en"))).toEqual([
      "calculator",
      "age-calculator",
    ]);
  });

  it("appends fuzzy hits after exact hits", () => {
    const wordTools: SearchableTool[] = [
      {
        id: "word-counter",
        name: { en: "Word Counter" },
        description: { en: "Count words" },
        category: "text",
      },
      {
        id: "word-games",
        name: { en: "Word Games" },
        description: { en: "Play with words" },
        category: "fun",
      },
      {
        id: "world-clock",
        name: { en: "World Clock" },
        description: { en: "Time zones" },
        category: "time",
      },
    ];
    // Two exact hits (< 3) trigger the fallback; "world" is one edit
    // from "word", so World Clock is appended after both exact hits.
    expect(ids(searchTools(wordTools, "word", "en"))).toEqual([
      "word-counter",
      "word-games",
      "world-clock",
    ]);
  });

  it("does not run the fuzzy pass when 3+ tools match exactly", () => {
    const wordTools: SearchableTool[] = [
      {
        id: "word-counter",
        name: { en: "Word Counter" },
        description: { en: "Count words" },
        category: "text",
      },
      {
        id: "word-games",
        name: { en: "Word Games" },
        description: { en: "Play with words" },
        category: "fun",
      },
      {
        id: "word-scrambler",
        name: { en: "Word Scrambler" },
        description: { en: "Scramble words" },
        category: "fun",
      },
      {
        id: "world-clock",
        name: { en: "World Clock" },
        description: { en: "Time zones" },
        category: "time",
      },
    ];
    expect(ids(searchTools(wordTools, "word", "en"))).toEqual([
      "word-counter",
      "word-games",
      "word-scrambler",
    ]);
  });
});

describe("suggestTools", () => {
  it("suggests the tool whose squashed name equals the squashed query", () => {
    expect(ids(suggestTools("stop watch", coreTools))).toEqual(["stopwatch"]);
  });

  it("suggests by closest name token", () => {
    expect(ids(suggestTools("json formater", coreTools))).toEqual([
      "json-formatter",
    ]);
  });

  it("returns nothing for gibberish or empty queries", () => {
    expect(suggestTools("zzzzqq", coreTools)).toEqual([]);
    expect(suggestTools("", coreTools)).toEqual([]);
    expect(suggestTools("   ", coreTools)).toEqual([]);
  });

  it("breaks distance ties in favor of whole-name matches", () => {
    const family: SearchableTool[] = [
      {
        id: "age-calculator",
        name: { en: "Age Calculator" },
        description: { en: "Age from a birth date" },
        category: "calc",
      },
      {
        id: "calculator",
        name: { en: "Calculator" },
        description: { en: "Everyday arithmetic" },
        category: "calc",
      },
    ];
    expect(ids(suggestTools("calculater", family))).toEqual([
      "calculator",
      "age-calculator",
    ]);
  });

  it("respects the limit and keeps registry order on ties", () => {
    const manyTimers: SearchableTool[] = ["Timer", "Timers", "Timer Pro", "My Timer"].map(
      (name, i) => ({
        id: `t${i + 1}`,
        name: { en: name },
        description: { en: "A timer variant" },
        category: "time",
      }),
    );
    expect(ids(suggestTools("timerr", manyTimers))).toEqual(["t1", "t2", "t3"]);
    expect(ids(suggestTools("timerr", manyTimers, 2))).toEqual(["t1", "t2"]);
  });
});

describe("recordSearchMiss", () => {
  const original = Object.getOwnPropertyDescriptor(globalThis, "localStorage");

  function installStorage(): Map<string, string> {
    const map = new Map<string, string>();
    Object.defineProperty(globalThis, "localStorage", {
      configurable: true,
      value: {
        getItem: (key: string) => map.get(key) ?? null,
        setItem: (key: string, value: string) => {
          map.set(key, String(value));
        },
        removeItem: (key: string) => {
          map.delete(key);
        },
        clear: () => map.clear(),
        key: () => null,
        length: 0,
      },
    });
    return map;
  }

  function storedMisses(map: Map<string, string>): string[] {
    return JSON.parse(map.get(SEARCH_MISS_KEY) ?? "[]") as string[];
  }

  afterEach(() => {
    if (original) {
      Object.defineProperty(globalThis, "localStorage", original);
    } else {
      Reflect.deleteProperty(globalThis, "localStorage");
    }
  });

  it("stores the normalized query, most recent first, without duplicates", () => {
    const map = installStorage();
    recordSearchMiss("  Foo Bar ");
    expect(storedMisses(map)).toEqual(["foo bar"]);
    recordSearchMiss("baz");
    recordSearchMiss("foo bar");
    expect(storedMisses(map)).toEqual(["foo bar", "baz"]);
    recordSearchMiss("foo bar");
    expect(storedMisses(map)).toEqual(["foo bar", "baz"]);
  });

  it("ignores empty queries", () => {
    const map = installStorage();
    recordSearchMiss("   ");
    expect(map.has(SEARCH_MISS_KEY)).toBe(false);
  });

  it("caps the log at 50 entries", () => {
    const map = installStorage();
    for (let i = 0; i < 55; i++) recordSearchMiss(`query ${i}`);
    const misses = storedMisses(map);
    expect(misses).toHaveLength(50);
    expect(misses[0]).toBe("query 54");
    expect(misses[49]).toBe("query 5");
  });

  it("silently does nothing when localStorage is unavailable", () => {
    Object.defineProperty(globalThis, "localStorage", {
      configurable: true,
      value: undefined,
    });
    expect(() => recordSearchMiss("anything")).not.toThrow();
  });
});
