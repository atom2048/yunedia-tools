import { describe, expect, it } from "vitest";
import { clearSteps, compatibleNext, getStep, listSteps, registerStep } from "./registry.js";
import type { StepDef } from "./types.js";

function fakeStep(id: string, input: StepDef["input"]): StepDef {
  return {
    id,
    title: id,
    input,
    output: "text",
    privacy: "local",
    run: async (artifact) => artifact,
  };
}

describe("registry", () => {
  it("registers, gets and lists steps", () => {
    clearSteps();
    const a = fakeStep("fake.a", "text");
    registerStep(a);
    expect(getStep("fake.a")).toBe(a);
    expect(listSteps()).toEqual([a]);
    expect(getStep("fake.missing")).toBeUndefined();
  });

  it("rejects duplicate ids", () => {
    clearSteps();
    registerStep(fakeStep("fake.dup", "text"));
    expect(() => registerStep(fakeStep("fake.dup", "data"))).toThrow(/already registered/);
  });

  it("compatibleNext matches single, list and any inputs", () => {
    clearSteps();
    registerStep(fakeStep("fake.textOnly", "text"));
    registerStep(fakeStep("fake.textOrData", ["text", "data"]));
    registerStep(fakeStep("fake.dataOnly", "data"));
    registerStep(fakeStep("fake.any", "any"));

    expect(compatibleNext("text").map((s) => s.id)).toEqual([
      "fake.textOnly",
      "fake.textOrData",
      "fake.any",
    ]);
    expect(compatibleNext("data").map((s) => s.id)).toEqual([
      "fake.textOrData",
      "fake.dataOnly",
      "fake.any",
    ]);
    expect(compatibleNext("pdf").map((s) => s.id)).toEqual(["fake.any"]);
    expect(compatibleNext("html").map((s) => s.id)).toEqual(["fake.any"]);
  });
});
