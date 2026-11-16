import { registerSteps, type Artifact, type StepDef } from "@yunedia/engine";
import { describe, expect, it } from "vitest";
import {
  STUDIO_PRESETS,
  batchOutputEntries,
  buildPlan,
  ensureEngine,
  getStep,
  type ChainRow,
} from "./studio-engine";

const noop = async (input: Artifact): Promise<Artifact> => input;

const textStep: StepDef = {
  id: "t.text",
  title: "Text step",
  input: "text",
  output: "text",
  privacy: "local",
  run: noop,
};
const dataStep: StepDef = {
  id: "t.data",
  title: "Data step",
  input: "data",
  output: "data",
  privacy: "local",
  run: noop,
};
const pdfToTextStep: StepDef = {
  id: "t.pdfText",
  title: "PDF to text",
  input: "pdf",
  output: "text",
  privacy: "local",
  run: noop,
};
const pdfToImagesStep: StepDef = {
  id: "t.pdfImages",
  title: "PDF to images",
  input: "pdf",
  output: "images",
  privacy: "local",
  run: noop,
};
const ocrStep: StepDef = {
  id: "t.ocr",
  title: "OCR",
  input: "image",
  output: "text",
  privacy: "local",
  run: noop,
};

registerSteps([textStep, dataStep, pdfToTextStep, pdfToImagesStep, ocrStep]);

function rows(...stepIds: string[]): ChainRow[] {
  return stepIds.map((stepId, index) => ({ uid: index + 1, stepId, config: {} }));
}

describe("buildPlan", () => {
  it("accepts a compatible chain and tracks the kind at every row", () => {
    const plan = buildPlan("text", rows("t.text", "t.text"));
    expect(plan.rowIncompatible).toEqual([false, false]);
    expect(plan.rowIssue).toEqual([null, null]);
    expect(plan.rowIncomingKind).toEqual(["text", "text"]);
    expect(plan.endKind).toBe("text");
    expect(plan.refs.map((ref) => ref.stepId)).toEqual(["t.text", "t.text"]);
  });

  it("auto-inserts the text->data coercion instead of flagging the row", () => {
    const plan = buildPlan("text", rows("t.data"));
    expect(plan.rowIncompatible).toEqual([false]);
    expect(plan.rowConverted).toEqual([true]);
    expect(plan.refs.map((ref) => ref.stepId)).toEqual(["studio.textToData", "t.data"]);
    expect(plan.endKind).toBe("data");
  });

  it("flags an incompatible row with expected/actual kinds and keeps validating later rows", () => {
    const plan = buildPlan("text", rows("t.pdfText", "t.text"));
    expect(plan.rowIncompatible).toEqual([true, false]);
    expect(plan.rowIssue[0]).toEqual({
      accepts: ["pdf"],
      actual: "text",
      suggestionStepId: null,
    });
    // The walk assumes the declared output (text), so the second row
    // is validated against it and passes.
    expect(plan.rowIncomingKind).toEqual(["text", "text"]);
    expect(plan.endKind).toBe("text");
  });

  it("suggests the images.first adapter when a step needs one image out of a set", () => {
    const plan = buildPlan("pdf", rows("t.pdfImages", "t.ocr"));
    expect(plan.rowIncompatible).toEqual([false, true]);
    expect(plan.rowIssue[1]).toEqual({
      accepts: ["image"],
      actual: "images",
      suggestionStepId: "images.first",
    });
  });

  it("stops validation at an unknown step and blocks the run", () => {
    const plan = buildPlan("text", rows("t.text", "t.missing", "t.text"));
    expect(plan.rowIncompatible).toEqual([false, true, false]);
    expect(plan.rowIssue[1]).toBeNull();
    expect(plan.rowIncomingKind[2]).toBeNull();
    expect(plan.endKind).toBeNull();
  });
});

describe("batchOutputEntries", () => {
  it("names each entry after its input file plus the last-step suffix", async () => {
    const entries = batchOutputEntries(
      [
        { inputName: "report.pdf", output: { kind: "text", text: "page text" } },
        {
          inputName: "photo.jpg",
          output: {
            kind: "pdf",
            blob: new Blob(["%PDF"], { type: "application/pdf" }),
            name: "photo.jpg",
          },
        },
      ],
      "ocr.recognizeAll",
    );
    expect(entries.map((entry) => entry.name)).toEqual([
      "report-ocr-recognizeAll.txt",
      "photo-ocr-recognizeAll.pdf",
    ]);
    expect(await entries[0]?.blob.text()).toBe("page text");
  });

  it("disambiguates colliding names and skips outputs with no single file", () => {
    const entries = batchOutputEntries(
      [
        { inputName: "a.png", output: { kind: "text", text: "1" } },
        { inputName: "a.png", output: { kind: "text", text: "2" } },
        {
          inputName: "set.png",
          output: { kind: "images", items: [new Blob(["x"], { type: "image/png" })] },
        },
      ],
      "image.compress",
    );
    expect(entries.map((entry) => entry.name)).toEqual([
      "a-image-compress.txt",
      "a-image-compress (2).txt",
    ]);
  });
});

describe("STUDIO_PRESETS integrity", () => {
  it("every preset's steps exist and its chain plans cleanly from its hint kind", async () => {
    await ensureEngine();
    expect(STUDIO_PRESETS.length).toBe(16);
    for (const preset of STUDIO_PRESETS) {
      for (const stepId of preset.stepIds) {
        expect(getStep(stepId), `${preset.id} -> ${stepId}`).toBeDefined();
      }
      const plan = buildPlan(
        preset.hintKind,
        preset.stepIds.map((stepId, i) => ({ uid: i + 1, stepId, config: {} })),
      );
      expect(plan.rowIncompatible, preset.id).toEqual(preset.stepIds.map(() => false));
      expect(plan.endKind, preset.id).not.toBeNull();
    }
  });

  it("the lecture-materials PDF form (combine step dropped) also plans cleanly", async () => {
    await ensureEngine();
    const plan = buildPlan(
      "pdf",
      ["pdf.pageNumbers", "pdf.compress"].map((stepId, i) => ({
        uid: i + 1,
        stepId,
        config: {},
      })),
    );
    expect(plan.rowIncompatible).toEqual([false, false]);
    expect(plan.endKind).toBe("pdf");
  });
});
