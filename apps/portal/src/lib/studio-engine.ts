/**
 * Studio-side glue around @yunedia/engine.
 *
 * The engine core (registry + runner) is small and imported statically.
 * Every domain module is loaded with a dynamic import on first use, and
 * the heavy libraries behind them (pdf-lib, pdfjs-dist, tesseract.js,
 * Transformers.js) are only ever imported inside the steps' own run()
 * functions, so nothing heavy lands in the workspace page's initial
 * chunks.
 *
 * This module also owns the two studio-local steps:
 * - "images.first" — an adapter from an `images` artifact to its first
 *   `image` (the OCR step takes a single image; the UI labels this
 *   honestly wherever the adapter is used).
 * - "studio.dataToText" / "studio.textToData" — text <-> data coercion
 *   steps inserted by the plan builder when a step needs the other
 *   representation. They are internal: the add-step menu never offers
 *   them (see MENU_EXCLUDED below).
 */

import {
  WorkflowRunner,
  artifactByteSize,
  compatibleNext,
  dataArtifact,
  getStep,
  listSteps,
  registerSteps,
  stepAcceptsInput,
  textArtifact,
  type Artifact,
  type ArtifactKind,
  type StepDef,
  type WorkflowStepRef,
} from "@yunedia/engine";

export {
  WorkflowRunner,
  artifactByteSize,
  compatibleNext,
  getStep,
  listSteps,
  stepAcceptsInput,
  type Artifact,
  type ArtifactKind,
  type StepDef,
  type WorkflowStepRef,
};

/* --------------------------- studio-local steps --------------------------- */

/** Adapter: images -> image (first item). Registered only in the studio. */
export const imagesFirstStep: StepDef = {
  id: "images.first",
  title: "First image of a set",
  input: "images",
  output: "image",
  privacy: "local",
  run: async (input) => {
    if (input.kind !== "images") {
      throw new Error(`Step "images.first" requires an images artifact, got "${input.kind}"`);
    }
    const blob = input.items[0];
    if (blob === undefined) {
      throw new Error('Step "images.first" received an empty image set');
    }
    return {
      kind: "image",
      blob,
      mime: blob.type || "image/png",
      ...(input.name !== undefined ? { name: input.name } : {}),
      meta: { ...(input.meta ?? {}), pageIndex: 0, totalPages: input.items.length },
    };
  },
};

const dataToTextStep: StepDef = {
  id: "studio.dataToText",
  title: "Data to JSON text (automatic)",
  input: "data",
  output: "text",
  privacy: "local",
  run: async (input) => {
    if (input.kind !== "data") {
      throw new Error(`Step "studio.dataToText" requires a data artifact, got "${input.kind}"`);
    }
    const json = JSON.stringify(input.value, null, 2) as string | undefined;
    return textArtifact(json ?? "null", {
      ...(input.name !== undefined ? { name: input.name } : {}),
      meta: { ...(input.meta ?? {}), coercedFrom: "data" },
    });
  },
};

const textToDataStep: StepDef = {
  id: "studio.textToData",
  title: "JSON text to data (automatic)",
  input: "text",
  output: "data",
  privacy: "local",
  run: async (input) => {
    if (input.kind !== "text") {
      throw new Error(`Step "studio.textToData" requires a text artifact, got "${input.kind}"`);
    }
    let value: unknown;
    try {
      value = JSON.parse(input.text) as unknown;
    } catch (error) {
      throw new Error(
        `Cannot convert text to data for the next step: ${error instanceof Error ? error.message : String(error)}`,
      );
    }
    return dataArtifact(value, {
      ...(input.name !== undefined ? { name: input.name } : {}),
      meta: { ...(input.meta ?? {}), coercedFrom: "text" },
    });
  },
};

/** Step ids the add-step menu must never offer directly. */
export const MENU_EXCLUDED_STEP_IDS: ReadonlySet<string> = new Set([
  "studio.dataToText",
  "studio.textToData",
  // pdf.merge needs secondary PDF inputs via runner extras; the studio
  // has no way to supply them, so offering it would guarantee an error.
  "pdf.merge",
]);

/* ------------------------------ lazy loading ------------------------------ */

let engineReadyPromise: Promise<void> | undefined;

/**
 * Load every engine domain module (dynamic imports, first call only)
 * and register its steps plus the studio-local steps. Safe to call
 * repeatedly; subsequent calls return the same promise.
 */
export function ensureEngine(): Promise<void> {
  if (engineReadyPromise === undefined) {
    engineReadyPromise = (async () => {
      const [text, data, memo, image, pdf, ocr, audio] = await Promise.all([
        import("@yunedia/engine/text"),
        import("@yunedia/engine/data"),
        import("@yunedia/engine/memo"),
        import("@yunedia/engine/image"),
        import("@yunedia/engine/pdf"),
        import("@yunedia/engine/ocr"),
        import("@yunedia/engine/audio"),
      ]);
      text.registerTextSteps();
      data.registerDataSteps();
      memo.registerMemoSteps();
      image.registerImageSteps();
      pdf.registerPdfSteps();
      ocr.registerOcrSteps();
      audio.registerAudioSteps();
      registerSteps([imagesFirstStep, dataToTextStep, textToDataStep]);
    })();
    // A failed load must not poison later attempts.
    engineReadyPromise.catch(() => {
      engineReadyPromise = undefined;
    });
  }
  return engineReadyPromise;
}

let pdfWorkerReadyPromise: Promise<void> | undefined;

/**
 * Point pdfjs-dist at the worker bundled with this app. The engine's
 * pdf.toImages step imports the same pdfjs-dist module instance and
 * reads GlobalWorkerOptions, so setting it here (before the run) is
 * the mechanism the engine documents. First-party asset only — never
 * a CDN URL.
 */
export function ensurePdfWorker(): Promise<void> {
  if (pdfWorkerReadyPromise === undefined) {
    pdfWorkerReadyPromise = (async () => {
      const [workerModule, pdfjs] = await Promise.all([
        import("pdfjs-dist/build/pdf.worker.min.mjs?url"),
        import("pdfjs-dist"),
      ]);
      pdfjs.GlobalWorkerOptions.workerSrc = workerModule.default;
    })();
    pdfWorkerReadyPromise.catch(() => {
      pdfWorkerReadyPromise = undefined;
    });
  }
  return pdfWorkerReadyPromise;
}

/* ------------------------------- plan builder ----------------------------- */

export interface ChainRow {
  uid: number;
  stepId: string;
  config: Record<string, unknown>;
}

export interface PlanRef extends WorkflowStepRef {
  /** Index of the UI row this ref belongs to (coercion refs map to the row they feed). */
  rowIndex: number;
  coercion: boolean;
}

export interface ChainPlan {
  refs: PlanRef[];
  /** Per row: a text<->data coercion ref is inserted immediately before it. */
  rowConverted: boolean[];
  /** Per row: the step cannot consume the incoming kind (walk stops at the first one). */
  rowIncompatible: boolean[];
  /** Kind after the last runnable row; null when the walk stopped early. */
  endKind: ArtifactKind | null;
  /** Number of refs that implement rows 0..rowIndex inclusive (for "run to here"). */
  refCountThrough(rowIndex: number): number;
}

function outputKindOf(step: StepDef, inputKind: ArtifactKind): ArtifactKind {
  return step.output === "same" ? inputKind : step.output;
}

/** True when a lossless text<->data coercion can bridge `from` to a kind the step accepts. */
function coercionFor(step: StepDef, from: ArtifactKind): "dataToText" | "textToData" | null {
  if (from === "data" && stepAcceptsInput(step, "text")) return "dataToText";
  if (from === "text" && stepAcceptsInput(step, "data")) return "textToData";
  return null;
}

/**
 * Walk the chain from the initial kind, inserting coercion refs where
 * a text<->data bridge exists and flagging the first row that cannot
 * run. Mirrors exactly what the runner will accept, so the UI never
 * promises a run the engine would reject.
 */
export function buildPlan(initialKind: ArtifactKind, rows: readonly ChainRow[]): ChainPlan {
  const refs: PlanRef[] = [];
  const rowConverted = rows.map(() => false);
  const rowIncompatible = rows.map(() => false);
  let current: ArtifactKind = initialKind;
  let endKind: ArtifactKind | null = initialKind;

  for (let i = 0; i < rows.length; i += 1) {
    const row = rows[i] as ChainRow;
    const step = getStep(row.stepId);
    if (step === undefined) {
      rowIncompatible[i] = true;
      endKind = null;
      break;
    }
    if (!stepAcceptsInput(step, current)) {
      const coercion = coercionFor(step, current);
      if (coercion === null) {
        rowIncompatible[i] = true;
        endKind = null;
        break;
      }
      refs.push({
        stepId: coercion === "dataToText" ? "studio.dataToText" : "studio.textToData",
        rowIndex: i,
        coercion: true,
      });
      rowConverted[i] = true;
      current = coercion === "dataToText" ? "text" : "data";
    }
    refs.push({ stepId: row.stepId, config: row.config, rowIndex: i, coercion: false });
    current = outputKindOf(step, current);
    endKind = current;
  }

  return {
    refs,
    rowConverted,
    rowIncompatible,
    endKind,
    refCountThrough(rowIndex: number): number {
      let count = 0;
      for (const ref of refs) {
        if (ref.rowIndex <= rowIndex) count += 1;
      }
      return count;
    },
  };
}

/**
 * Steps the add-step menu may offer for an artifact of `kind`: steps
 * accepting the kind directly, plus steps reachable through the
 * text<->data coercion bridge. Internal steps are never offered.
 */
export function menuStepsFor(kind: ArtifactKind): StepDef[] {
  return listSteps().filter((step) => {
    if (MENU_EXCLUDED_STEP_IDS.has(step.id)) return false;
    if (stepAcceptsInput(step, kind)) return true;
    return coercionFor(step, kind) !== null;
  });
}

/* --------------------------------- presets -------------------------------- */

export interface StudioPreset {
  id: string;
  /** Key into StudioContent for the display name. */
  nameKey:
    | "presetImagesPdf"
    | "presetPdfText"
    | "presetSummarizeMemo"
    | "presetCountCompare"
    | "presetAudioMemo"
    | "presetJson";
  inputMode: "text" | "file";
  /** Text-mode kind selector to apply ("data" for the JSON pipeline). */
  textKind?: "text" | "data";
  /** Kind the chain expects when the user has not supplied input yet. */
  hintKind: ArtifactKind;
  stepIds: readonly string[];
}

export const STUDIO_PRESETS: readonly StudioPreset[] = [
  {
    id: "images-pdf",
    nameKey: "presetImagesPdf",
    inputMode: "file",
    hintKind: "image",
    stepIds: ["image.compress", "pdf.fromImages"],
  },
  {
    id: "pdf-text",
    nameKey: "presetPdfText",
    inputMode: "file",
    hintKind: "pdf",
    stepIds: ["pdf.toImages", "images.first", "ocr.recognize"],
  },
  {
    id: "summarize-memo",
    nameKey: "presetSummarizeMemo",
    inputMode: "text",
    textKind: "text",
    hintKind: "text",
    stepIds: ["text.summarize", "memo.save"],
  },
  {
    id: "count-compare",
    nameKey: "presetCountCompare",
    inputMode: "text",
    textKind: "text",
    hintKind: "text",
    stepIds: ["text.count", "text.diff"],
  },
  {
    id: "audio-memo",
    nameKey: "presetAudioMemo",
    inputMode: "file",
    hintKind: "audio",
    stepIds: ["audio.transcribe", "text.summarize", "memo.save"],
  },
  {
    id: "json-pipeline",
    nameKey: "presetJson",
    inputMode: "text",
    textKind: "data",
    hintKind: "data",
    stepIds: ["data.jsonValidate", "data.jsonFormat", "data.schemaGenerate"],
  },
];

/* ----------------------------- saved workflows ---------------------------- */

export interface SavedWorkflow {
  name: string;
  steps: { stepId: string; config: Record<string, unknown> }[];
}

export const SAVED_WORKFLOWS_KEY = "yt-workspace-workflows";

export function readSavedWorkflows(): SavedWorkflow[] {
  try {
    const raw = localStorage.getItem(SAVED_WORKFLOWS_KEY);
    if (raw === null) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    const out: SavedWorkflow[] = [];
    for (const entry of parsed) {
      if (typeof entry !== "object" || entry === null) continue;
      const record = entry as Record<string, unknown>;
      if (typeof record.name !== "string" || !Array.isArray(record.steps)) continue;
      const steps: SavedWorkflow["steps"] = [];
      let ok = true;
      for (const step of record.steps) {
        if (typeof step !== "object" || step === null) {
          ok = false;
          break;
        }
        const stepRecord = step as Record<string, unknown>;
        if (typeof stepRecord.stepId !== "string") {
          ok = false;
          break;
        }
        const config =
          typeof stepRecord.config === "object" && stepRecord.config !== null
            ? (stepRecord.config as Record<string, unknown>)
            : {};
        steps.push({ stepId: stepRecord.stepId, config });
      }
      if (ok) out.push({ name: record.name, steps });
    }
    return out;
  } catch {
    return [];
  }
}

export function writeSavedWorkflows(workflows: readonly SavedWorkflow[]): void {
  try {
    localStorage.setItem(SAVED_WORKFLOWS_KEY, JSON.stringify(workflows));
  } catch {
    // Storage full or unavailable: saving workflows is best-effort.
  }
}

/* ------------------------------ input helpers ----------------------------- */

/**
 * Build the initial artifact from dropped/chosen files. Returns null
 * (and the caller shows the unsupported-file message) for anything
 * other than: one or more images, a single PDF, or a single audio
 * file.
 */
export function artifactFromFiles(files: readonly File[]): Artifact | null {
  if (files.length === 0) return null;
  if (files.every((file) => file.type.startsWith("image/"))) {
    if (files.length === 1) {
      const file = files[0] as File;
      return { kind: "image", blob: file, mime: file.type || "image/png", name: file.name };
    }
    return {
      kind: "images",
      items: [...files],
      name: `${files.length} files`,
    };
  }
  if (files.length === 1) {
    const file = files[0] as File;
    if (file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf")) {
      return { kind: "pdf", blob: file, name: file.name };
    }
    if (file.type.startsWith("audio/")) {
      return { kind: "audio", blob: file, name: file.name };
    }
  }
  return null;
}

/** Build the initial artifact from the textarea in text or JSON-data mode. */
export function artifactFromText(
  raw: string,
  kind: "text" | "data",
): { artifact: Artifact } | { error: string } {
  if (kind === "text") {
    return { artifact: textArtifact(raw) };
  }
  try {
    return { artifact: dataArtifact(JSON.parse(raw) as unknown) };
  } catch (error) {
    return { error: error instanceof Error ? error.message : String(error) };
  }
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

/** Suggested download file name + blob for a downloadable artifact. */
export function downloadFor(artifact: Artifact): { blob: Blob; fileName: string } | null {
  const base = (artifact.name ?? "workflow-output").replace(/\.[^.]+$/, "");
  switch (artifact.kind) {
    case "image":
      return { blob: artifact.blob, fileName: artifact.name ?? `image.${artifact.mime.split("/")[1] ?? "png"}` };
    case "pdf":
      return { blob: artifact.blob, fileName: artifact.name ?? "output.pdf" };
    case "audio":
      return { blob: artifact.blob, fileName: artifact.name ?? "audio" };
    case "text":
      return { blob: new Blob([artifact.text], { type: "text/plain" }), fileName: `${base}.txt` };
    case "data":
      return {
        blob: new Blob([JSON.stringify(artifact.value, null, 2)], { type: "application/json" }),
        fileName: `${base}.json`,
      };
    case "html":
      return { blob: new Blob([artifact.html], { type: "text/html" }), fileName: `${base}.html` };
    case "images":
      return null;
  }
}
