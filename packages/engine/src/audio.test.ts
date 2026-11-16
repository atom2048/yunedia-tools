import { beforeAll, describe, expect, it } from "vitest";
import { decodeTo16kMono, registerAudioSteps } from "./audio.js";
import { getStep } from "./registry.js";
import type { Artifact, StepDef } from "./types.js";

function step(id: string): StepDef {
  const def = getStep(id);
  if (def === undefined) throw new Error(`step ${id} not registered`);
  return def;
}

const audio: Artifact = {
  kind: "audio",
  blob: new Blob([new Uint8Array([1, 2, 3])], { type: "audio/wav" }),
};

beforeAll(() => {
  registerAudioSteps();
});

describe("audio.transcribe", () => {
  it("registers with the declared shape and model config", () => {
    const def = step("audio.transcribe");
    expect(def).toMatchObject({
      input: "audio",
      output: "text",
      privacy: "local",
      limits: { maxInputBytes: 50 * 1024 * 1024 },
    });
    expect(def.config?.find((f) => f.key === "model")).toMatchObject({
      type: "select",
      options: ["Xenova/whisper-tiny", "Xenova/whisper-base"],
      default: "Xenova/whisper-tiny",
    });
  });

  it("rejects a non-audio input", async () => {
    const ctx = { signal: new AbortController().signal };
    await expect(
      step("audio.transcribe").run({ kind: "text", text: "x" }, {}, ctx),
    ).rejects.toThrow(/requires an audio artifact/);
  });

  it("rejects with an AbortError when the signal is already aborted", async () => {
    const controller = new AbortController();
    controller.abort();
    await expect(
      step("audio.transcribe").run(audio, {}, { signal: controller.signal }),
    ).rejects.toMatchObject({ name: "AbortError" });
  });

  it("rejects gracefully without a browser audio environment", async () => {
    // Node has no AudioContext: the step must fail with its clear
    // environment error before any model download is attempted.
    const ctx = { signal: new AbortController().signal };
    await expect(step("audio.transcribe").run(audio, {}, ctx)).rejects.toThrow(
      /browser audio environment/,
    );
  });

  it("decodeTo16kMono rejects without AudioContext", async () => {
    await expect(decodeTo16kMono(new ArrayBuffer(8))).rejects.toThrow();
  });
});
