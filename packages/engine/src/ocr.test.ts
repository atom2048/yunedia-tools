import { beforeAll, describe, expect, it } from "vitest";
import { registerOcrSteps } from "./ocr.js";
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
