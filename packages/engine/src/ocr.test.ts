import { beforeAll, describe, expect, it } from "vitest";
import { collectPageTexts, joinPageTexts, registerOcrSteps } from "./ocr.js";
import { getStep } from "./registry.js";
import type { Artifact, StepDef } from "./types.js";

function step(id: string): StepDef {
  const def = getStep(id);
  if (def === undefined) throw new Error(`step ${id} not registered`);
  return def;
}

const image: Artifact = {
  kind: "image",
  blob: new Blob([new Uint8Array([1, 2, 3])], { type: "image/png" }),
  mime: "image/png",
};

beforeAll(() => {
  registerOcrSteps();
});

describe("ocr.recognize", () => {
  it("registers with the declared shape and language config", () => {
    const def = step("ocr.recognize");
    expect(def).toMatchObject({
      input: "image",
      output: "text",
      privacy: "local",
      limits: { maxInputBytes: 50 * 1024 * 1024 },
    });
    expect(def.config?.find((f) => f.key === "lang")).toMatchObject({
      type: "select",
      options: ["eng", "jpn", "eng+jpn"],
      default: "eng",
    });
  });

  it("rejects a non-image input", async () => {
    const ctx = { signal: new AbortController().signal };
    await expect(
      step("ocr.recognize").run({ kind: "text", text: "x" }, {}, ctx),
    ).rejects.toThrow(/requires an image artifact/);
  });

  it("rejects with an AbortError when the signal is already aborted", async () => {
    // The abort check runs before tesseract.js is imported or a
    // worker is created, so this is deterministic without a DOM or
    // network access to the language data CDN.
    const controller = new AbortController();
    controller.abort();
    await expect(
      step("ocr.recognize").run(image, {}, { signal: controller.signal }),
    ).rejects.toMatchObject({ name: "AbortError" });
  });
});

const imageSet: Artifact = {
  kind: "images",
  items: [
    new Blob([new Uint8Array([1])], { type: "image/png" }),
    new Blob([new Uint8Array([2])], { type: "image/png" }),
  ],
};

describe("ocr.recognizeAll", () => {
  it("registers with the declared shape and language config", () => {
    const def = step("ocr.recognizeAll");
    expect(def).toMatchObject({
      input: "images",
      output: "text",
      privacy: "local",
      limits: { maxInputBytes: 50 * 1024 * 1024 },
    });
    expect(def.config?.find((f) => f.key === "lang")).toMatchObject({
      type: "select",
      options: ["eng", "jpn", "eng+jpn"],
      default: "eng",
    });
  });

  it("rejects a non-images input and an empty image set", async () => {
    const ctx = { signal: new AbortController().signal };
    await expect(step("ocr.recognizeAll").run(image, {}, ctx)).rejects.toThrow(
      /requires an images artifact/,
    );
    await expect(
      step("ocr.recognizeAll").run({ kind: "images", items: [] }, {}, ctx),
    ).rejects.toThrow(/empty image set/);
  });

  it("rejects with an AbortError when the signal is already aborted", async () => {
    const controller = new AbortController();
    controller.abort();
    await expect(
      step("ocr.recognizeAll").run(imageSet, {}, { signal: controller.signal }),
    ).rejects.toMatchObject({ name: "AbortError" });
  });
});

describe("joinPageTexts", () => {
  it("joins pages in order with marker lines and trims page bodies", () => {
    const { text, failedPages } = joinPageTexts([
      { page: 1, text: "  Hello\n" },
      { page: 2, text: "World" },
    ]);
    expect(text).toBe("--- Page 1 ---\nHello\n\n--- Page 2 ---\nWorld");
    expect(failedPages).toEqual([]);
  });

  it("keeps a failed page's marker with an empty body and reports its number", () => {
    const { text, failedPages } = joinPageTexts([
      { page: 1, text: "First" },
      { page: 2, error: "boom" },
      { page: 3, text: "Third" },
    ]);
    expect(text).toBe("--- Page 1 ---\nFirst\n\n--- Page 2 ---\n\n\n--- Page 3 ---\nThird");
    expect(failedPages).toEqual([2]);
  });
});

describe("collectPageTexts", () => {
  const blobs = [new Blob(["a"]), new Blob(["b"]), new Blob(["c"])];

  it("collects synthetic page texts in order and isolates a failing page", async () => {
    let call = 0;
    const progresses: number[] = [];
    const pages = await collectPageTexts(
      async () => {
        call += 1;
        if (call === 2) throw new Error("page two broke");
        return `text ${call}`;
      },
      blobs,
      {
        signal: new AbortController().signal,
        onProgress: (fraction) => progresses.push(fraction),
      },
    );
    expect(pages).toEqual([
      { page: 1, text: "text 1" },
      { page: 2, error: "page two broke" },
      { page: 3, text: "text 3" },
    ]);
    expect(progresses[progresses.length - 1]).toBe(1);
    const { text, failedPages } = joinPageTexts(pages);
    expect(failedPages).toEqual([2]);
    expect(text).toContain("text 3");
  });

  it("stops the walk with an AbortError when the signal aborts between pages", async () => {
    const controller = new AbortController();
    let calls = 0;
    await expect(
      collectPageTexts(
        async () => {
          calls += 1;
          controller.abort();
          return "x";
        },
        blobs,
        { signal: controller.signal },
      ),
    ).rejects.toMatchObject({ name: "AbortError" });
    expect(calls).toBe(1);
  });
});
