import { beforeAll, describe, expect, it } from "vitest";
import {
  TRANSLATE_MODELS,
  chunkSentences,
  detectLanguage,
  registerLanguageSteps,
  resolveTranslatePair,
  splitIntoSentences,
} from "./language.js";
import { getStep } from "./registry.js";
import type { StepDef } from "./types.js";
import { textArtifact } from "./types.js";

const ctx = { signal: new AbortController().signal };

function step(id: string): StepDef {
  const def = getStep(id);
  if (def === undefined) throw new Error(`step ${id} not registered`);
  return def;
}

beforeAll(() => {
  registerLanguageSteps();
});

describe("registration", () => {
  it("registers the two language steps with the declared shapes", () => {
    expect(step("text.detectLanguage")).toMatchObject({ input: "text", output: "text", privacy: "local" });
    const translate = step("text.translate");
    expect(translate).toMatchObject({ input: "text", output: "text", privacy: "local" });
    expect(translate.config?.find((f) => f.key === "source")).toMatchObject({
      type: "select",
      default: "auto",
    });
    expect(translate.config?.find((f) => f.key === "target")).toMatchObject({
      type: "select",
      default: "en",
    });
  });

  it("reuses exactly the qr-text Translate tool's verified model pairs", () => {
    expect(Object.keys(TRANSLATE_MODELS).sort()).toEqual(
      [
        "de>en", "en>de", "en>es", "en>fr", "en>it", "en>ja", "en>zh",
        "es>en", "fr>en", "it>en", "ja>en", "ko>en", "zh>en",
      ].sort(),
    );
    expect(TRANSLATE_MODELS["en>ja"]).toBe("Xenova/opus-mt-en-jap");
  });
});

describe("detectLanguage", () => {
  it("detects Japanese from kana presence", () => {
    const d = detectLanguage("これはテストです。今日は良い天気ですね。");
    expect(d.code).toBe("ja");
    expect(d.basis).toBe("kana");
    expect(d.confidence).toBe("high");
  });

  it("detects Korean from hangul", () => {
    const d = detectLanguage("안녕하세요. 오늘은 날씨가 좋습니다.");
    expect(d.code).toBe("ko");
    expect(d.basis).toBe("hangul");
  });

  it("detects Chinese from han-only text", () => {
    const d = detectLanguage("今天天气很好，我们一起去公园散步吧。");
    expect(d.code).toBe("zh");
    expect(d.basis).toBe("han");
  });

  it("detects Arabic script as ar", () => {
    const d = detectLanguage("مرحبا بالعالم. هذا اختبار للكشف عن اللغة.");
    expect(d.code).toBe("ar");
    expect(d.basis).toBe("arabic");
  });

  it("reports Cyrillic as unknown with the script named", () => {
    const d = detectLanguage("Привет, мир. Это тест на определение языка.");
    expect(d.code).toBe("unknown");
    expect(d.basis).toBe("cyrillic");
  });

  it("detects English from stopwords", () => {
    const d = detectLanguage(
      "The quick brown fox is on the table and it was there for the whole day with the others.",
    );
    expect(d.code).toBe("en");
    expect(d.basis).toBe("latin-stopwords");
  });

  it("detects German from stopwords", () => {
    const d = detectLanguage(
      "Der Mann und die Frau sind in dem Haus und das Kind ist nicht da, aber es ist auf dem Weg.",
    );
    expect(d.code).toBe("de");
    expect(d.basis).toBe("latin-stopwords");
  });

  it("detects Spanish from stopwords", () => {
    const d = detectLanguage(
      "El perro y el gato están en la casa de la playa con los niños y las niñas del barrio.",
    );
    expect(d.code).toBe("es");
    expect(d.basis).toBe("latin-stopwords");
  });

  it("falls back to low-confidence English for stopword-free Latin text", () => {
    const d = detectLanguage("Bonjour merci beaucoup");
    // "bonjour/merci/beaucoup" are not in any stopword set used here.
    expect(d.code).toBe("en");
    expect(d.basis).toBe("latin-default");
    expect(d.confidence).toBe("low");
  });

  it("reports empty / letter-free input as unknown", () => {
    expect(detectLanguage("")).toMatchObject({ code: "unknown", basis: "empty" });
    expect(detectLanguage("12345 !!!")).toMatchObject({ code: "unknown", basis: "empty" });
  });
});

describe("text.detectLanguage step", () => {
  it("annotates meta.language and leaves the text untouched", async () => {
    const out = await step("text.detectLanguage").run(
      textArtifact("これはテストです。"),
      {},
      ctx,
    );
    expect(out.kind).toBe("text");
    if (out.kind !== "text") throw new Error("expected text");
    expect(out.text).toBe("これはテストです。");
    expect(out.meta?.language).toMatchObject({ code: "ja", basis: "kana" });
  });
});

describe("resolveTranslatePair", () => {
  it("auto-detects Japanese and picks the verified ja>en model", () => {
    const pair = resolveTranslatePair("auto", "en", "これはテストです。翻訳してください。");
    expect(pair.source).toBe("ja");
    expect(pair.target).toBe("en");
    expect(pair.model).toBe("Xenova/opus-mt-ja-en");
    expect(pair.detection?.basis).toBe("kana");
  });

  it("accepts an explicit supported pair without detection", () => {
    const pair = resolveTranslatePair("en", "de", "Hello world, this is a test.");
    expect(pair.model).toBe("Xenova/opus-mt-en-de");
    expect(pair.detection).toBeUndefined();
  });

  it("rejects pairs with no verified model, listing the supported ones", () => {
    expect(() => resolveTranslatePair("es", "ja", "Hola mundo.")).toThrow(
      /es > ja is not available on-device/,
    );
    // ko>ja and pt pairs exist in neither direction except ko>en.
    expect(() => resolveTranslatePair("pt", "en", "Olá mundo.")).toThrow(/not available/);
    expect(() => resolveTranslatePair("en", "ko", "Hello.")).toThrow(/not available/);
  });

  it("rejects a same-language pair", () => {
    expect(() => resolveTranslatePair("en", "en", "Hello.")).toThrow(/both "en"/);
  });

  it("rejects auto when detection finds no supported language", () => {
    expect(() => resolveTranslatePair("auto", "en", "Привет, мир. Это тест.")).toThrow(
      /could not be detected/,
    );
    expect(() => resolveTranslatePair("auto", "en", "مرحبا بالعالم. هذا اختبار.")).toThrow(
      /detected language "ar" has no on-device translation model/,
    );
  });
});

describe("chunking", () => {
  it("splits sentences and groups them under the chunk cap", () => {
    const sentences = splitIntoSentences("One. Two! Three? Four.");
    expect(sentences.length).toBe(4);
    const chunks = chunkSentences(sentences, 12);
    for (const chunk of chunks) expect(chunk.length).toBeLessThanOrEqual(12);
    expect(chunks.join("")).toBe("One. Two! Three? Four.");
  });

  it("hard-splits a sentence longer than the cap", () => {
    const chunks = chunkSentences(["x".repeat(950)], 400);
    expect(chunks.map((c) => c.length)).toEqual([400, 400, 150]);
  });
});

describe("text.translate step (pre-flight paths)", () => {
  it("rejects an unsupported pair before any model load", async () => {
    await expect(
      step("text.translate").run(textArtifact("Hola mundo."), { source: "es", target: "ja" }, ctx),
    ).rejects.toThrow(/not available on-device/);
  });

  it("rejects over-long input with the limit stated", async () => {
    await expect(
      step("text.translate").run(
        textArtifact("a".repeat(20001)),
        { source: "en", target: "ja" },
        ctx,
      ),
    ).rejects.toThrow(/limit is 20000/);
  });

  it("returns empty text without loading a model", async () => {
    const out = await step("text.translate").run(
      textArtifact("   "),
      { source: "en", target: "ja" },
      ctx,
    );
    expect(out.kind).toBe("text");
    if (out.kind !== "text") throw new Error("expected text");
    expect(out.text).toBe("");
    expect(out.meta?.translation).toMatchObject({ model: "Xenova/opus-mt-en-jap", chunks: 0 });
  });
});
