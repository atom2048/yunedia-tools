import { beforeAll, describe, expect, it } from "vitest";
import { registerImageSteps, resolveResizeTarget } from "./image.js";
import { getStep } from "./registry.js";
import type { Artifact, StepDef } from "./types.js";

const ctx = { signal: new AbortController().signal };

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
  registerImageSteps();
});

describe("registration", () => {
  it("registers the three image steps with the declared shapes", () => {
    for (const id of ["image.resize", "image.crop", "image.compress"]) {
      expect(step(id)).toMatchObject({
        input: "image",
        output: "image",
        privacy: "local",
        limits: { maxInputBytes: 50 * 1024 * 1024 },
      });
    }
    const compress = step("image.compress");
    const format = compress.config?.find((f) => f.key === "format");
    expect(format).toMatchObject({
      type: "select",
      options: ["image/jpeg", "image/webp", "image/png"],
      default: "image/jpeg",
    });
    expect(compress.config?.find((f) => f.key === "quality")?.default).toBe(0.82);
  });
});

describe("resolveResizeTarget", () => {
  it("fits within max bounds and never enlarges", () => {
    expect(resolveResizeTarget(4000, 2000, { maxWidth: 1920, maxHeight: 1920 })).toEqual({
      width: 1920,
      height: 960,
    });
    expect(resolveResizeTarget(800, 600, { maxWidth: 1920, maxHeight: 1920 })).toEqual({
      width: 800,
      height: 600,
    });
  });

  it("derives a 0 side from the aspect ratio in explicit mode", () => {
    expect(resolveResizeTarget(1000, 500, { width: 250, height: 0 })).toEqual({
      width: 250,
      height: 125,
    });
    expect(resolveResizeTarget(1000, 500, { width: 0, height: 100 })).toEqual({
      width: 200,
      height: 100,
    });
    expect(resolveResizeTarget(1000, 500, { width: 300, height: 300 })).toEqual({
      width: 300,
      height: 300,
    });
  });

  it("rejects negative explicit sizes and non-positive max bounds", () => {
    expect(() => resolveResizeTarget(100, 100, { width: -1, height: 0 })).toThrow(/>= 0/);
    expect(() => resolveResizeTarget(100, 100, { maxWidth: 0, maxHeight: 100 })).toThrow(
      /> 0/,
    );
  });
});

describe("run() environment limits", () => {
  // Node has no canvas: config validation must still fire first, and a
  // valid config must fail with the clear DOM error, not a crash.
  it("image.crop validates fractional bounds before touching the DOM", async () => {
    await expect(
      step("image.crop").run(image, { x: 0.5, y: 0, width: 0.6, height: 1 }, ctx),
    ).rejects.toThrow(/exceeds the image bounds/);
    await expect(
      step("image.crop").run(image, { x: 0, y: 0, width: 0, height: 1 }, ctx),
    ).rejects.toThrow(/must be > 0/);
    await expect(
      step("image.crop").run(image, { x: 1.2, y: 0, width: 0.5, height: 1 }, ctx),
    ).rejects.toThrow(/between 0 and 1/);
  });

  it("image.crop with a valid region rejects on the missing DOM", async () => {
    await expect(step("image.crop").run(image, {}, ctx)).rejects.toThrow(
      /DOM environment/,
    );
  });

  it("image.resize rejects on the missing DOM", async () => {
    await expect(step("image.resize").run(image, {}, ctx)).rejects.toThrow(
      /DOM environment/,
    );
  });

  it("image.compress validates format and quality before the DOM check", async () => {
    await expect(
      step("image.compress").run(image, { format: "image/gif" }, ctx),
    ).rejects.toThrow(/unsupported format/);
    await expect(
      step("image.compress").run(image, { quality: 1.5 }, ctx),
    ).rejects.toThrow(/quality must be between 0 and 1/);
    await expect(step("image.compress").run(image, {}, ctx)).rejects.toThrow(
      /DOM environment/,
    );
  });

  it("all image steps reject a non-image input", async () => {
    const text: Artifact = { kind: "text", text: "x" };
    for (const id of ["image.resize", "image.crop", "image.compress"]) {
      await expect(step(id).run(text, {}, ctx)).rejects.toThrow(/requires an image artifact/);
    }
  });
});
