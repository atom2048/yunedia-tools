/**
 * Core types for the Yunedia Tools processing engine (Phase G).
 *
 * The engine is a UI-free layer of typed processing steps over immutable
 * artifacts. Steps run entirely on-device (privacy: "local" on every step);
 * artifacts live in memory only — the engine never persists them, sends
 * them anywhere, or puts them in a URL. Persistence, where a step offers
 * it at all (memo.save), is an explicit step behavior, never a default.
 */

/** The kind tag of an artifact. Steps declare which kinds they accept. */
export type ArtifactKind = "text" | "image" | "images" | "pdf" | "audio" | "data" | "html";

interface ArtifactBase {
  /** Optional display/file name carried with the artifact. */
  name?: string;
  /**
   * Step-attached annotations (counts, validation verdicts, notes about a
   * conversion). The UI may display these; the engine treats them as
   * opaque. Steps that pass an artifact through (text.count, memo.save)
   * keep the payload untouched and only add entries here.
   */
  meta?: Record<string, unknown>;
}

/**
 * A unit of work passed between steps. Blob-based kinds wrap the bytes
 * directly so files never touch a server or storage.
 *
 * - `text`  — a string payload (plain text, Markdown, CSV, JSON source…).
 * - `image` — a single encoded image Blob; `mime` mirrors `blob.type`.
 * - `images`— an ordered list of image Blobs (e.g. rendered PDF pages).
 * - `pdf`   — a single PDF Blob.
 * - `audio` — a single audio Blob. Never persisted (repo rule).
 * - `data`  — an already-parsed JSON value (objects, arrays, primitives).
 * - `html`  — a sanitized HTML string (output of text.markdown).
 */
export type Artifact =
  | (ArtifactBase & { kind: "text"; text: string })
  | (ArtifactBase & { kind: "image"; blob: Blob; mime: string })
  | (ArtifactBase & { kind: "images"; items: Blob[] })
  | (ArtifactBase & { kind: "pdf"; blob: Blob })
  | (ArtifactBase & { kind: "audio"; blob: Blob })
  | (ArtifactBase & { kind: "data"; value: unknown })
  | (ArtifactBase & { kind: "html"; html: string });

export type TextArtifact = Extract<Artifact, { kind: "text" }>;
export type DataArtifact = Extract<Artifact, { kind: "data" }>;
export type HtmlArtifact = Extract<Artifact, { kind: "html" }>;

const utf8Encoder = new TextEncoder();

function textBytes(text: string): number {
  return utf8Encoder.encode(text).length;
}

/** Byte size of an artifact's payload (UTF-8 bytes for text-like kinds). */
export function artifactByteSize(artifact: Artifact): number {
  switch (artifact.kind) {
    case "text":
      return textBytes(artifact.text);
    case "html":
      return textBytes(artifact.html);
    case "image":
    case "pdf":
    case "audio":
      return artifact.blob.size;
    case "images":
      return artifact.items.reduce((sum, blob) => sum + blob.size, 0);
    case "data": {
      const json = JSON.stringify(artifact.value) as string | undefined;
      return json === undefined ? 0 : textBytes(json);
    }
  }
}

interface ArtifactExtras {
  name?: string;
  meta?: Record<string, unknown>;
}

export function textArtifact(text: string, extra?: ArtifactExtras): TextArtifact {
  return {
    kind: "text",
    text,
    ...(extra?.name !== undefined ? { name: extra.name } : {}),
    ...(extra?.meta !== undefined ? { meta: extra.meta } : {}),
  };
}

export function dataArtifact(value: unknown, extra?: ArtifactExtras): DataArtifact {
  return {
    kind: "data",
    value,
    ...(extra?.name !== undefined ? { name: extra.name } : {}),
    ...(extra?.meta !== undefined ? { meta: extra.meta } : {}),
  };
}

export function htmlArtifact(html: string, extra?: ArtifactExtras): HtmlArtifact {
  return {
    kind: "html",
    html,
    ...(extra?.name !== undefined ? { name: extra.name } : {}),
    ...(extra?.meta !== undefined ? { meta: extra.meta } : {}),
  };
}

/** Execution context handed to every step run. */
export interface StepContext {
  /** Aborted when the user (or caller) cancels the workflow run. */
  signal: AbortSignal;
  /** Progress within this step, 0..1. Steps that cannot measure progress omit it. */
  onProgress?: (fraction: number) => void;
  /**
   * Secondary artifacts supplied by the caller for this step only (see
   * RunWorkflowOptions.extras). A workflow chain carries exactly one
   * artifact from step to step, so steps that combine several inputs —
   * pdf.merge joining the chain PDF with additional PDFs — receive the
   * rest here. The chain artifact stays the step's primary input; the
   * step validates the extras' kinds itself. Extras live in memory
   * only, like every artifact.
   */
  extraInputs?: Artifact[];
}

/** One user-configurable field of a step, rendered by the builder UI. */
export interface StepConfigField {
  key: string;
  /** English label; the UI localizes around it later. */
  label: string;
  type: "number" | "select" | "boolean" | "text";
  default: string | number | boolean;
  /** Allowed values for `type: "select"`. */
  options?: readonly (string | number)[];
}

/**
 * A processing step definition.
 *
 * `output` is a single artifact kind, or `"same"` for passthrough steps
 * whose output kind equals their input kind (e.g. data.jsonValidate only
 * annotates `meta` and returns its input unchanged — its input accepts
 * two kinds, so no single output kind would be truthful).
 */
export interface StepDef {
  /** Stable unique id, e.g. "text.count". */
  id: string;
  /** English display title for the builder UI. */
  title: string;
  /** Accepted input: one kind, a list of kinds, or "any". */
  input: ArtifactKind | ArtifactKind[] | "any";
  output: ArtifactKind | "same";
  /** All steps in this package run on-device; the field exists so the registry UI can state it and a future non-local step would have to declare itself. */
  privacy: "local";
  limits?: {
    /** Reject inputs larger than this (payload bytes, see artifactByteSize). */
    maxInputBytes?: number;
  };
  config?: StepConfigField[];
  run: (
    input: Artifact,
    config: Record<string, unknown>,
    ctx: StepContext,
  ) => Promise<Artifact>;
}

/** True when the step accepts artifacts of the given kind. */
export function stepAcceptsInput(step: StepDef, kind: ArtifactKind): boolean {
  if (step.input === "any") return true;
  if (Array.isArray(step.input)) return step.input.includes(kind);
  return step.input === kind;
}

/**
 * The config a step actually runs with: the step's declared defaults
 * overlaid with the caller's values (unknown keys pass through, so a
 * workflow saved by a newer UI does not lose settings).
 */
export function resolveStepConfig(
  step: StepDef,
  config?: Record<string, unknown>,
): Record<string, unknown> {
  const resolved: Record<string, unknown> = {};
  for (const field of step.config ?? []) {
    resolved[field.key] = field.default;
  }
  if (config !== undefined) {
    for (const [key, value] of Object.entries(config)) {
      resolved[key] = value;
    }
  }
  return resolved;
}
