import { describe, expect, it, vi } from "vitest";
import {
  MAX_CHUNK,
  OPUS_MODEL_DOWNLOADS,
  RunGuard,
  chunkText,
  formatBytes,
  splitSentences,
  translateParagraphs,
} from "./translate-run";

describe("RunGuard (mirror of apps/ai model-run)", () => {
  it("begin/cancel invalidate earlier generations", () => {
    const guard = new RunGuard();
    const first = guard.begin();
    expect(guard.isCurrent(first)).toBe(true);
    guard.cancel();
    expect(guard.isCurrent(first)).toBe(false);
    const second = guard.begin();
    expect(guard.isCurrent(second)).toBe(true);
    expect(guard.isCurrent(first)).toBe(false);
  });
});

describe("OPUS_MODEL_DOWNLOADS", () => {
  it("covers exactly the 13 wired model ids with plausible sizes", () => {
    const ids = Object.keys(OPUS_MODEL_DOWNLOADS);
    expect(ids).toHaveLength(13);
    for (const bytes of Object.values(OPUS_MODEL_DOWNLOADS)) {
      // Every OPUS-MT q8 pair measured between 90 MB and 150 MB.
      expect(bytes).toBeGreaterThan(90_000_000);
      expect(bytes).toBeLessThan(150_000_000);
    }
  });
});

describe("formatBytes", () => {
  it("formats B / KB / MB / GB with one decimal", () => {
    expect(formatBytes(500)).toBe("500 B");
    expect(formatBytes(1500)).toBe("1.5 KB");
    expect(formatBytes(119_377_271)).toBe("119.4 MB");
    expect(formatBytes(2_500_000_000)).toBe("2.50 GB");
  });
});

describe("splitSentences / chunkText", () => {
  it("splits English text into sentences", () => {
    const sentences = splitSentences("Hello world. How are you? Fine!");
    expect(sentences.length).toBe(3);
  });

  it("keeps short text as a single chunk", () => {
    expect(chunkText("Hello world. Bye now.")).toEqual(["Hello world. Bye now."]);
  });

  it("never produces a chunk longer than MAX_CHUNK", () => {
    const sentence = "word ".repeat(30).trim() + "."; // 149 chars
    const text = [sentence, sentence, sentence, sentence].join(" ");
    const chunks = chunkText(text);
    expect(chunks.length).toBeGreaterThan(1);
    for (const chunk of chunks) expect(chunk.length).toBeLessThanOrEqual(MAX_CHUNK);
  });

  it("hard-splits a single over-long sentence at a word boundary", () => {
    const long = "alpha ".repeat(150).trim(); // ~899 chars, no punctuation
    const chunks = chunkText(long);
    expect(chunks.length).toBeGreaterThan(1);
    for (const chunk of chunks) {
      expect(chunk.length).toBeLessThanOrEqual(MAX_CHUNK);
      // Split at a word boundary: no chunk starts or ends mid-word.
      expect(chunk.startsWith("alpha")).toBe(true);
    }
    expect(chunks.join(" ").split(" ").filter((w) => w === "alpha")).toHaveLength(150);
  });

  it("returns no chunks for empty or whitespace-only text", () => {
    expect(chunkText("")).toEqual([]);
    expect(chunkText("   ")).toEqual([]);
  });
});

describe("translateParagraphs", () => {
  const echo = async (chunk: string) => `[${chunk}]`;

  it("translates every chunk and joins parts with the joiner and paragraphs with newlines", async () => {
    const guard = new RunGuard();
    const gen = guard.begin();
    const result = await translateParagraphs(["One. Two.", "Three."], echo, {
      joiner: " ",
      isCurrent: () => guard.isCurrent(gen),
    });
    expect(result).toBe("[One. Two.]\n[Three.]");
  });

  it("uses an empty joiner for ja/zh-style joining", async () => {
    const sentence = "word ".repeat(60).trim() + "."; // > MAX_CHUNK together
    const result = await translateParagraphs([`${sentence} ${sentence}`], echo, {
      joiner: "",
      isCurrent: () => true,
    });
    expect(result).not.toBeNull();
    expect(result).not.toContain("] [");
  });

  it("reports chunk progress per paragraph", async () => {
    const seen: [number, number][] = [];
    const sentence = "word ".repeat(60).trim() + ".";
    await translateParagraphs([`${sentence} ${sentence}`], echo, {
      joiner: " ",
      isCurrent: () => true,
      onChunkProgress: (done, total) => seen.push([done, total]),
    });
    expect(seen.length).toBeGreaterThan(1);
    expect(seen[0]).toEqual([1, seen[0]?.[1]]);
    expect(seen[seen.length - 1]?.[0]).toBe(seen[seen.length - 1]?.[1]);
  });

  it("stops between chunks on cancel: no further chunk is started and the result is null", async () => {
    const guard = new RunGuard();
    const gen = guard.begin();
    let calls = 0;
    const translateChunk = async (chunk: string) => {
      calls += 1;
      if (calls === 1) guard.cancel(); // user cancels during the first chunk
      return chunk;
    };
    const sentence = "word ".repeat(60).trim() + ".";
    const result = await translateParagraphs(
      [`${sentence} ${sentence} ${sentence}`],
      translateChunk,
      { joiner: " ", isCurrent: () => guard.isCurrent(gen) },
    );
    expect(result).toBeNull();
    expect(calls).toBe(1);
  });

  it("returns null without calling translate when already cancelled", async () => {
    const translateChunk = vi.fn(async (chunk: string) => chunk);
    const result = await translateParagraphs(["Hello."], translateChunk, {
      joiner: " ",
      isCurrent: () => false,
    });
    expect(result).toBeNull();
    expect(translateChunk).not.toHaveBeenCalled();
  });

  it("discards earlier paragraphs too when a later paragraph is cancelled", async () => {
    const guard = new RunGuard();
    const gen = guard.begin();
    let calls = 0;
    const translateChunk = async (chunk: string) => {
      calls += 1;
      if (calls === 2) guard.cancel();
      return chunk;
    };
    const result = await translateParagraphs(["First.", "Second."], translateChunk, {
      joiner: " ",
      isCurrent: () => guard.isCurrent(gen),
    });
    expect(result).toBeNull();
    expect(calls).toBe(2);
  });

  it("propagates chunk errors to the caller", async () => {
    await expect(
      translateParagraphs(
        ["Boom."],
        async () => {
          throw new Error("inference failed");
        },
        { joiner: " ", isCurrent: () => true },
      ),
    ).rejects.toThrow("inference failed");
  });

  it("trims chunk results before joining", async () => {
    const result = await translateParagraphs(["Hi."], async () => "  padded  ", {
      joiner: " ",
      isCurrent: () => true,
    });
    expect(result).toBe("padded");
  });
});
