import { beforeAll, describe, expect, it } from "vitest";
import { countText } from "@yunedia/core-text";
import { compatibleNext, getStep } from "./registry.js";
import { registerTextSteps, renderMarkdown } from "./text.js";
import type { StepDef } from "./types.js";
import { textArtifact } from "./types.js";

const ctx = { signal: new AbortController().signal };

function step(id: string): StepDef {
  const def = getStep(id);
  if (def === undefined) throw new Error(`step ${id} not registered`);
  return def;
}

beforeAll(() => {
  registerTextSteps();
});

describe("text.count", () => {
  it("passes the text through and attaches counts as meta", async () => {
    const source = "Hello world. Hello there.";
    const out = await step("text.count").run(textArtifact(source), {}, ctx);
    expect(out.kind).toBe("text");
    if (out.kind !== "text") throw new Error("expected text");
    expect(out.text).toBe(source);
    expect(out.meta?.counts).toEqual(countText(source));
  });
});

describe("text.diff", () => {
  it("diffs the input against the revised config text", async () => {
    const out = await step("text.diff").run(
      textArtifact("one\ntwo\nthree"),
      { revised: "one\nTWO\nthree\nfour" },
      ctx,
    );
    expect(out.kind).toBe("data");
    if (out.kind !== "data") throw new Error("expected data");
    const lines = out.value as { type: string; text: string }[];
    expect(lines).toEqual([
      { type: "same", text: "one" },
      { type: "removed", text: "two" },
      { type: "added", text: "TWO" },
      { type: "same", text: "three" },
      { type: "added", text: "four" },
    ]);
    expect(out.meta).toMatchObject({ added: 2, removed: 1, same: 2 });
  });
});

describe("text.summarize step", () => {
  it("returns the kept sentences as text with meta counts", async () => {
    const source = [
      "Robots build cars in the factory.",
      "Robots weld metal and robots paint shells and robots assemble parts.",
      "The cafeteria serves soup at noon.",
      "Robots inspect every finished car carefully.",
    ].join(" ");
    const out = await step("text.summarize").run(
      textArtifact(source),
      { sentences: 1 },
      ctx,
    );
    expect(out.kind).toBe("text");
    if (out.kind !== "text") throw new Error("expected text");
    expect(out.text).toBe(
      "Robots weld metal and robots paint shells and robots assemble parts.",
    );
    expect(out.meta).toMatchObject({ sentencesKept: 1, sentencesTotal: 4 });
  });
});

describe("text.markdown", () => {
  it("refuses to emit unsanitized HTML outside a DOM environment", async () => {
    // Vitest runs in Node, where DOMPurify has no DOM to bind to. The
    // step must fail loudly there instead of returning raw HTML; in a
    // browser the same code path sanitizes and succeeds.
    await expect(renderMarkdown("# Title")).rejects.toThrow(/DOM environment/);
    await expect(
      step("text.markdown").run(textArtifact("# Title"), {}, ctx),
    ).rejects.toThrow(/DOM environment/);
  });
});

describe("registry integration", () => {
  it("suggests the text steps after a text artifact", () => {
    const ids = compatibleNext("text").map((s) => s.id);
    expect(ids).toEqual(
      expect.arrayContaining(["text.count", "text.diff", "text.markdown", "text.summarize"]),
    );
  });
});
