/**
 * Workflow studio — the executable Workspace (Phase G).
 *
 * Chains @yunedia/engine steps over one input artifact and runs them
 * in the browser. All processing is on-device; inputs and results live
 * in memory only. The only thing persisted is the step list of saved
 * workflows (localStorage `yt-workspace-workflows`) — never inputs.
 *
 * Engine domain modules are loaded lazily via studio-engine's
 * ensureEngine(); the heavy libraries behind the steps load inside
 * the steps themselves at run time.
 */

import type { Locale } from "@yunedia/i18n";
import { useEffect, useMemo, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from "react";
import type { StudioContent } from "../i18n/content";
import {
  PDFJS_STEP_IDS,
  STUDIO_PRESETS,
  WorkflowBatchRunner,
  WorkflowRunner,
  artifactByteSize,
  artifactFromFiles,
  artifactFromText,
  batchOutputEntries,
  buildPlan,
  downloadFor,
  ensureEngine,
  ensurePdfWorker,
  formatBytes,
  getStep,
  menuStepsFor,
  readSavedWorkflows,
  writeSavedWorkflows,
  type Artifact,
  type ArtifactKind,
  type BatchEvent,
  type ChainRow,
  type PlanRef,
  type SavedWorkflow,
  type StepDef,
} from "../lib/studio-engine";
import { buildZip, type ZipEntryInput } from "../lib/zip";
import {
  serializeWorkflowExport,
  validateWorkflowImport,
  type SkippedWorkflow,
} from "../lib/workflow-io";

interface Props {
  locale: Locale;
  strings: StudioContent;
}

type RowStatus = "waiting" | "running" | "done" | "error" | "cached" | "blocked";

interface RowState {
  status: RowStatus;
  progress?: number;
  error?: string;
  /** Wall-clock time the step took in the last run, when it ran. */
  elapsedMs?: number;
}

const WAITING: RowState = { status: "waiting" };

type BatchItemStatus = "waiting" | "running" | "done" | "error" | "cancelled" | "skipped";

interface BatchItemState {
  name: string;
  status: BatchItemStatus;
  progress?: number;
  error?: string;
  output?: Artifact;
  /** False for files that cannot be turned into an artifact at all. */
  canRetry: boolean;
}

/** One kind-homogeneous group of a batch: its own plan and batch runner. */
interface BatchGroup {
  refs: PlanRef[];
  artifacts: Artifact[];
  /** Global batch-item index for each local (group) index. */
  globalIndexes: number[];
  batch: WorkflowBatchRunner;
}

/** Cap on the chain-edit undo history (workflow definitions only). */
const HISTORY_LIMIT = 50;

/** Human-readable duration: "230 ms" under a second, else "1.2 s". */
function formatElapsed(ms: number): string {
  if (ms < 1000) return `${Math.round(ms)} ms`;
  return `${(ms / 1000).toFixed(1)} s`;
}

/* ------------------------------ small helpers ----------------------------- */

function triggerDownload(blob: Blob, fileName: string): void {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = fileName;
  anchor.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 5000);
}

function useObjectUrl(blob: Blob | null): string | null {
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => {
    if (blob === null) {
      setUrl(null);
      return;
    }
    const created = URL.createObjectURL(blob);
    setUrl(created);
    return () => URL.revokeObjectURL(created);
  }, [blob]);
  return url;
}

/* ---------------------------- artifact preview ---------------------------- */

function ArtifactPreview({
  artifact,
  strings,
  isFinal,
}: {
  artifact: Artifact;
  strings: StudioContent;
  isFinal: boolean;
}) {
  const [copied, setCopied] = useState(false);
  const [showRaw, setShowRaw] = useState(false);
  const imageUrl = useObjectUrl(artifact.kind === "image" ? artifact.blob : null);
  const audioUrl = useObjectUrl(artifact.kind === "audio" ? artifact.blob : null);

  const copyText =
    artifact.kind === "text"
      ? artifact.text
      : artifact.kind === "data"
        ? JSON.stringify(artifact.value, null, 2)
        : artifact.kind === "html"
          ? artifact.html
          : null;

  const onCopy = (): void => {
    if (copyText === null) return;
    void navigator.clipboard
      .writeText(copyText)
      .then(() => {
        setCopied(true);
        window.setTimeout(() => setCopied(false), 2000);
      })
      .catch(() => undefined);
  };

  const download = downloadFor(artifact);
  const meta =
    artifact.meta !== undefined && Object.keys(artifact.meta).length > 0 ? artifact.meta : null;

  return (
    <div style={{ marginTop: "0.5rem" }}>
      {artifact.kind === "text" && (
        <>
          <pre className="yt-code" style={{ maxHeight: "16rem", overflow: "auto", whiteSpace: "pre-wrap" }}>
            {artifact.text}
          </pre>
          <p className="yt-muted">
            {artifact.text.length} {strings.chars}
          </p>
        </>
      )}
      {artifact.kind === "data" && (
        <pre className="yt-code" style={{ maxHeight: "16rem", overflow: "auto" }}>
          {JSON.stringify(artifact.value, null, 2)}
        </pre>
      )}
      {artifact.kind === "image" && imageUrl !== null && (
        <>
          <div className="yt-surface-frame">
            <img src={imageUrl} alt="" style={{ maxWidth: "100%", maxHeight: "20rem" }} />
          </div>
          <p className="yt-muted">
            {artifact.mime} · {formatBytes(artifact.blob.size)}
          </p>
        </>
      )}
      {artifact.kind === "images" && (
        <>
          <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
            {artifact.items.map((blob, index) => (
              <Thumb key={index} blob={blob} index={index} strings={strings} />
            ))}
          </div>
          <p className="yt-muted">
            {artifact.items.length} {strings.pages} · {formatBytes(artifactByteSize(artifact))}
          </p>
        </>
      )}
      {artifact.kind === "pdf" && (
        <p className="yt-muted">
          PDF
          {typeof artifact.meta?.pages === "number" ? ` · ${artifact.meta.pages} ${strings.pages}` : ""} ·{" "}
          {formatBytes(artifact.blob.size)}
        </p>
      )}
      {artifact.kind === "html" && (
        <>
          {showRaw ? (
            <pre className="yt-code" style={{ maxHeight: "16rem", overflow: "auto", whiteSpace: "pre-wrap" }}>
              {artifact.html}
            </pre>
          ) : (
            <iframe
              title="HTML preview"
              sandbox=""
              srcDoc={artifact.html}
              style={{ width: "100%", height: "16rem", border: "1px solid var(--yt-border, #ccc)" }}
            />
          )}
          <button type="button" className="yt-btn" onClick={() => setShowRaw((value) => !value)}>
            {showRaw ? "Preview" : "HTML"}
          </button>
        </>
      )}
      {artifact.kind === "audio" && audioUrl !== null && (
        <>
          <audio controls src={audioUrl} style={{ width: "100%" }} />
          <p className="yt-muted">{formatBytes(artifact.blob.size)}</p>
        </>
      )}
      {meta !== null && (
        <pre className="yt-code" style={{ maxHeight: "8rem", overflow: "auto", fontSize: "0.8em" }}>
          {JSON.stringify(meta, null, 2)}
        </pre>
      )}
      <div className="yt-toolbar" style={{ marginTop: "0.25rem" }}>
        {copyText !== null && (
          <button type="button" className="yt-btn" onClick={onCopy}>
            {copied ? strings.copied : strings.copy}
          </button>
        )}
        {download !== null && (
          <button
            type="button"
            className={isFinal ? "yt-btn yt-btn-primary" : "yt-btn"}
            onClick={() => triggerDownload(download.blob, download.fileName)}
          >
            {strings.download}
          </button>
        )}
      </div>
    </div>
  );
}

function Thumb({ blob, index, strings }: { blob: Blob; index: number; strings: StudioContent }) {
  const url = useObjectUrl(blob);
  if (url === null) return null;
  return (
    <figure style={{ margin: 0, textAlign: "center" }}>
      <img
        src={url}
        alt=""
        style={{ width: "6rem", height: "6rem", objectFit: "contain", border: "1px solid var(--yt-border, #ccc)" }}
      />
      <figcaption className="yt-muted">
        {index + 1} · {formatBytes(blob.size)}
      </figcaption>
      <button type="button" className="yt-btn" onClick={() => triggerDownload(blob, `page-${index + 1}.png`)}>
        {strings.download}
      </button>
    </figure>
  );
}

/* ------------------------------ config fields ----------------------------- */

function ConfigField({
  row,
  fieldKey,
  onChange,
}: {
  row: ChainRow;
  fieldKey: string;
  onChange: (uid: number, key: string, value: unknown) => void;
}) {
  const def = getStep(row.stepId);
  const field = def?.config?.find((candidate) => candidate.key === fieldKey);
  if (def === undefined || field === undefined) return null;
  const value = row.config[field.key] ?? field.default;
  const label = (
    <span className="yt-label" style={{ display: "block" }}>
      {field.label}
    </span>
  );

  if (field.type === "boolean") {
    return (
      <label style={{ display: "block", marginTop: "0.25rem" }}>
        <input
          type="checkbox"
          checked={value === true}
          onChange={(event) => onChange(row.uid, field.key, event.target.checked)}
        />{" "}
        {field.label}
      </label>
    );
  }
  if (field.type === "select") {
    return (
      <label style={{ display: "block", marginTop: "0.25rem" }}>
        {label}
        <select
          className="yt-select"
          value={String(value)}
          onChange={(event) => {
            const option = (field.options ?? []).find(
              (candidate) => String(candidate) === event.target.value,
            );
            onChange(row.uid, field.key, option ?? event.target.value);
          }}
        >
          {(field.options ?? []).map((option) => (
            <option key={String(option)} value={String(option)}>
              {String(option)}
            </option>
          ))}
        </select>
      </label>
    );
  }
  if (field.type === "number") {
    return (
      <label style={{ display: "block", marginTop: "0.25rem" }}>
        {label}
        <input
          className="yt-input"
          type="number"
          step="any"
          value={typeof value === "number" ? value : String(value)}
          onChange={(event) => {
            const parsed = event.target.valueAsNumber;
            onChange(row.uid, field.key, Number.isNaN(parsed) ? 0 : parsed);
          }}
        />
      </label>
    );
  }
  // type "text": the diff step's second text gets a textarea (per the
  // engine's v1 design, the revised text travels in config).
  if (field.key === "revised") {
    return (
      <label style={{ display: "block", marginTop: "0.25rem" }}>
        {label}
        <textarea
          className="yt-textarea"
          rows={5}
          value={typeof value === "string" ? value : String(value)}
          onChange={(event) => onChange(row.uid, field.key, event.target.value)}
        />
      </label>
    );
  }
  return (
    <label style={{ display: "block", marginTop: "0.25rem" }}>
      {label}
      <input
        className="yt-input"
        type="text"
        value={typeof value === "string" ? value : String(value)}
        onChange={(event) => onChange(row.uid, field.key, event.target.value)}
      />
    </label>
  );
}

/* ------------------------------- main island ------------------------------ */

export default function WorkflowStudio({ locale: _locale, strings }: Props) {
  const [engineReady, setEngineReady] = useState(false);
  const [inputMode, setInputMode] = useState<"text" | "file">("text");
  const [textKind, setTextKind] = useState<"text" | "data">("text");
  const [textValue, setTextValue] = useState("");
  const [fileArtifact, setFileArtifact] = useState<Artifact | null>(null);
  const [hintKind, setHintKind] = useState<ArtifactKind | null>(null);
  const [inputError, setInputError] = useState<string | null>(null);
  const [dragActive, setDragActive] = useState(false);

  const [rows, setRows] = useState<ChainRow[]>([]);
  const [rowStates, setRowStates] = useState<RowState[]>([]);
  const [outputs, setOutputs] = useState<(Artifact | undefined)[]>([]);
  const [running, setRunning] = useState(false);
  const [addChoice, setAddChoice] = useState<string>("");
  const [showMultiImageNote, setShowMultiImageNote] = useState(false);
  const [showStudyNote, setShowStudyNote] = useState(false);
  const [importSummary, setImportSummary] = useState<{
    failed?: string;
    imported: number;
    skipped: SkippedWorkflow[];
    droppedConfigKeys: number;
  } | null>(null);

  const [saved, setSaved] = useState<SavedWorkflow[]>([]);
  const [workflowName, setWorkflowName] = useState("");

  // Batch execution over several input files (Phase N2). The raw
  // files are kept alongside the single-artifact view because a set
  // of files (e.g. three PDFs) is a batch input even when it is not
  // one artifact.
  const [inputFiles, setInputFiles] = useState<File[]>([]);
  const [batchItems, setBatchItems] = useState<BatchItemState[]>([]);
  const [batchRunning, setBatchRunning] = useState(false);
  const batchGroupsRef = useRef<BatchGroup[]>([]);
  const batchAbortRef = useRef<AbortController | null>(null);

  // Chain-edit history (definitions only — never inputs or results).
  const pastRef = useRef<ChainRow[][]>([]);
  const futureRef = useRef<ChainRow[][]>([]);
  const lastHistoryKeyRef = useRef<string | null>(null);
  const [, setHistoryTick] = useState(0);

  const [runWarning, setRunWarning] = useState<string | null>(null);
  const [totalElapsedMs, setTotalElapsedMs] = useState<number | null>(null);
  const stepStartRef = useRef<Map<number, number>>(new Map());

  const runnerRef = useRef<WorkflowRunner | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const uidRef = useRef(1);
  // True only while the chain is the untouched single-image form of the
  // "Images to PDF" preset ([image.compress, pdf.fromImages]); gates the
  // automatic compress drop when the input becomes multiple images.
  const imagesPdfPresetRef = useRef(false);
  // True only while the chain is the untouched full form of the
  // "lecture materials" preset ([pdf.fromImages, pdf.pageNumbers,
  // pdf.compress]); gates dropping the combine step when the input
  // becomes a PDF (which needs no combining).
  const lecturePresetRef = useRef(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const importInputRef = useRef<HTMLInputElement | null>(null);

  const runner = (): WorkflowRunner => {
    if (runnerRef.current === null) runnerRef.current = new WorkflowRunner();
    return runnerRef.current;
  };

  useEffect(() => {
    setSaved(readSavedWorkflows());
    void ensureEngine().then(() => setEngineReady(true));
  }, []);

  const nextUid = (): number => {
    const uid = uidRef.current;
    uidRef.current += 1;
    return uid;
  };

  const defaultConfigFor = (step: StepDef): Record<string, unknown> => {
    const config: Record<string, unknown> = {};
    for (const field of step.config ?? []) config[field.key] = field.default;
    return config;
  };

  const makeRow = (stepId: string, config?: Record<string, unknown>): ChainRow => {
    const step = getStep(stepId);
    return {
      uid: nextUid(),
      stepId,
      config: config ?? (step !== undefined ? defaultConfigFor(step) : {}),
    };
  };

  const resetResults = (count: number): void => {
    setRowStates(Array.from({ length: count }, () => WAITING));
    setOutputs(Array.from({ length: count }, () => undefined));
  };

  /* ------------------------------ input handling ----------------------------- */

  /** Drop any batch state; an in-flight batch is aborted first. */
  const resetBatch = (): void => {
    batchAbortRef.current?.abort();
    batchGroupsRef.current = [];
    setBatchItems([]);
  };

  // Kind of the first selected file, for planning when the file set
  // as a whole is not a single artifact (e.g. several PDFs).
  const firstFileKind = useMemo<ArtifactKind | null>(() => {
    const first = inputFiles[0];
    if (first === undefined) return null;
    return artifactFromFiles([first])?.kind ?? null;
  }, [inputFiles]);

  const initialKind: ArtifactKind =
    inputMode === "file"
      ? (fileArtifact?.kind ?? firstFileKind ?? hintKind ?? "text")
      : textKind;

  const buildInitial = (): Artifact | null => {
    if (inputMode === "file") {
      if (fileArtifact === null) {
        setInputError(strings.noInput);
        return null;
      }
      setInputError(null);
      return fileArtifact;
    }
    if (textValue.trim() === "") {
      setInputError(strings.noInput);
      return null;
    }
    const built = artifactFromText(textValue, textKind);
    if ("error" in built) {
      setInputError(built.error);
      return null;
    }
    setInputError(null);
    return built.artifact;
  };

  const acceptFiles = (files: readonly File[]): void => {
    setInputFiles([...files]);
    resetBatch();
    const artifact = artifactFromFiles(files);
    if (artifact === null) {
      // Several files that are each usable on their own (e.g. three
      // PDFs) form no single artifact, but they are a valid batch
      // input: the batch panel under the input takes over.
      const eachUsable =
        files.length > 1 && files.every((file) => artifactFromFiles([file]) !== null);
      if (!eachUsable) {
        setInputError(strings.unsupportedFile);
        return;
      }
      setInputError(null);
      setFileArtifact(null);
      resetResults(rows.length);
      return;
    }
    setInputError(null);
    setFileArtifact(artifact);
    resetResults(rows.length);
  };

  /* ------------------------------ chain editing ------------------------------ */

  const plan = useMemo(
    () => (engineReady ? buildPlan(initialKind, rows) : null),
    [engineReady, initialKind, rows],
  );

  const menuKind: ArtifactKind =
    rows.length === 0 ? initialKind : (plan?.endKind ?? initialKind);
  const menuSteps = useMemo(
    () => (engineReady ? menuStepsFor(menuKind) : []),
    [engineReady, menuKind],
  );

  useEffect(() => {
    if (addChoice === "" && menuSteps.length > 0) {
      setAddChoice((menuSteps[0] as StepDef).id);
    }
    if (addChoice !== "" && !menuSteps.some((step) => step.id === addChoice)) {
      setAddChoice(menuSteps.length > 0 ? (menuSteps[0] as StepDef).id : "");
    }
  }, [menuSteps, addChoice]);

  const applyRows = (next: ChainRow[], historyKey?: string): void => {
    // Consecutive edits carrying the same key (typing in one config
    // field) coalesce into the history entry pushed when the gesture
    // started, so a single undo reverts the whole gesture instead of
    // one keystroke at a time.
    if (historyKey === undefined || historyKey !== lastHistoryKeyRef.current) {
      pastRef.current = [...pastRef.current.slice(-(HISTORY_LIMIT - 1)), rows];
      futureRef.current = [];
      setHistoryTick((tick) => tick + 1);
    }
    lastHistoryKeyRef.current = historyKey ?? null;
    setRunWarning(null);
    setRows(next);
    resetResults(next.length);
    resetBatch();
  };

  const undo = (): void => {
    const previous = pastRef.current[pastRef.current.length - 1];
    if (previous === undefined) return;
    pastRef.current = pastRef.current.slice(0, -1);
    futureRef.current = [...futureRef.current, rows];
    lastHistoryKeyRef.current = null;
    setRunWarning(null);
    setHistoryTick((tick) => tick + 1);
    setRows(previous);
    resetResults(previous.length);
    resetBatch();
  };

  const redo = (): void => {
    const next = futureRef.current[futureRef.current.length - 1];
    if (next === undefined) return;
    futureRef.current = futureRef.current.slice(0, -1);
    pastRef.current = [...pastRef.current, rows];
    lastHistoryKeyRef.current = null;
    setRunWarning(null);
    setHistoryTick((tick) => tick + 1);
    setRows(next);
    resetResults(next.length);
    resetBatch();
  };

  const addStep = (): void => {
    if (addChoice === "") return;
    applyRows([...rows, makeRow(addChoice)]);
  };

  const removeRow = (index: number): void => {
    applyRows(rows.filter((_, i) => i !== index));
  };

  const duplicateRow = (index: number): void => {
    const row = rows[index];
    if (row === undefined) return;
    const copy: ChainRow = { uid: nextUid(), stepId: row.stepId, config: { ...row.config } };
    applyRows([...rows.slice(0, index + 1), copy, ...rows.slice(index + 1)]);
  };

  const insertBridgeRow = (index: number, stepId: string): void => {
    applyRows([...rows.slice(0, index), makeRow(stepId), ...rows.slice(index)]);
  };

  const moveRow = (index: number, delta: number): void => {
    const target = index + delta;
    if (target < 0 || target >= rows.length) return;
    const next = [...rows];
    const [moved] = next.splice(index, 1);
    next.splice(target, 0, moved as ChainRow);
    applyRows(next);
  };

  const changeConfig = (uid: number, key: string, value: unknown): void => {
    const next = rows.map((row) =>
      row.uid === uid ? { ...row, config: { ...row.config, [key]: value } } : row,
    );
    applyRows(next, `config:${uid}:${key}`);
  };

  // Ctrl/Cmd+Z and Ctrl/Cmd+Shift+Z (or Ctrl+Y) drive the chain-edit
  // history. Events from form fields keep their native text undo.
  const onStudioKeyDown = (event: ReactKeyboardEvent): void => {
    if (!(event.ctrlKey || event.metaKey) || event.altKey) return;
    const target = event.target as HTMLElement | null;
    if (
      target !== null &&
      (target.tagName === "INPUT" ||
        target.tagName === "TEXTAREA" ||
        target.tagName === "SELECT" ||
        target.isContentEditable)
    ) {
      return;
    }
    const key = event.key.toLowerCase();
    if (key === "z" && !event.shiftKey) {
      event.preventDefault();
      undo();
    } else if ((key === "z" && event.shiftKey) || key === "y") {
      event.preventDefault();
      redo();
    }
  };

  const applyPreset = async (presetId: string): Promise<void> => {
    const preset = STUDIO_PRESETS.find((candidate) => candidate.id === presetId);
    if (preset === undefined) return;
    await ensureEngine();
    setEngineReady(true);
    setInputMode(preset.inputMode);
    if (preset.textKind !== undefined) setTextKind(preset.textKind);
    setHintKind(preset.hintKind);
    setInputError(null);
    // The "Images to PDF" preset is input-aware: image.compress accepts
    // a single image only, so with a multi-image input the chain is just
    // pdf.fromImages (which accepts both kinds) and the note explains
    // that compression was skipped.
    let stepIds: readonly string[] = preset.stepIds;
    let multiImageForm = false;
    if (preset.id === "images-pdf" && initialKind === "images") {
      stepIds = ["pdf.fromImages"];
      multiImageForm = true;
    }
    imagesPdfPresetRef.current = preset.id === "images-pdf" && !multiImageForm;
    // The "lecture materials" preset combines page IMAGES into one
    // PDF; with a PDF already in hand there is nothing to combine, so
    // the chain starts at the page numbers (in batch mode this form
    // also covers several PDFs, each finished on its own).
    let lectureFullForm = false;
    if (preset.id === "lecture-materials") {
      if (initialKind === "pdf") {
        stepIds = ["pdf.pageNumbers", "pdf.compress"];
      } else {
        lectureFullForm = true;
      }
    }
    lecturePresetRef.current = lectureFullForm;
    setShowMultiImageNote(multiImageForm);
    setShowStudyNote(preset.id === "study-cards");
    applyRows(stepIds.map((stepId) => makeRow(stepId)));
  };

  // Narrow follow-up to the preset case above: if the preset was loaded
  // in its single-image form and the input then becomes multiple images,
  // drop the now-incompatible compress row and show the same note. The
  // imagesPdfPresetRef gate keeps this from touching any other chain,
  // including a manually built one with the same step ids.
  useEffect(() => {
    if (!imagesPdfPresetRef.current) return;
    if (initialKind !== "images") return;
    const ids = rows.map((row) => row.stepId);
    if (ids.length !== 2 || ids[0] !== "image.compress" || ids[1] !== "pdf.fromImages") return;
    imagesPdfPresetRef.current = false;
    setShowMultiImageNote(true);
    applyRows(rows.filter((row) => row.stepId !== "image.compress"));
  }, [initialKind, rows]);

  // Same one-way adaptation for the lecture-materials preset: if it
  // was loaded in its full (image-combining) form and the input then
  // becomes a PDF, drop the combine row — a PDF needs no combining,
  // and the row would otherwise block every run as incompatible. The
  // ref gate keeps this from touching any other chain, including a
  // manually built one with the same step ids.
  useEffect(() => {
    if (!lecturePresetRef.current) return;
    if (initialKind !== "pdf") return;
    const ids = rows.map((row) => row.stepId);
    if (
      ids.length !== 3 ||
      ids[0] !== "pdf.fromImages" ||
      ids[1] !== "pdf.pageNumbers" ||
      ids[2] !== "pdf.compress"
    ) {
      return;
    }
    lecturePresetRef.current = false;
    applyRows(rows.filter((row) => row.stepId !== "pdf.fromImages"));
  }, [initialKind, rows]);

  /* --------------------------------- running -------------------------------- */

  const hasIncompatible = plan?.rowIncompatible.some(Boolean) ?? false;

  /**
   * Run rows 0..uptoRow (or the whole chain when uptoRow is null).
   * With fromRow > 0 this is a "re-run from here": upstream rows are
   * served by the runner cache (their outputs are the identical
   * objects, so previews stay), while the target row and everything
   * downstream bypass the cache and recompute.
   */
  const runChain = async (uptoRow: number | null, fromRow = 0): Promise<void> => {
    if (running || batchRunning || rows.length === 0) return;
    await ensureEngine();
    setEngineReady(true);
    const initial = buildInitial();
    if (initial === null) return;
    const currentPlan = buildPlan(initial.kind, rows);
    const lastPlannedRow = uptoRow ?? rows.length - 1;
    // An incompatible row inside the requested range blocks the run —
    // loudly, via the warning line, never silently.
    if (currentPlan.rowIncompatible.some((bad, i) => bad && i <= lastPlannedRow)) {
      setRunWarning(strings.runWarning);
      return;
    }
    setRunWarning(null);
    const refs =
      uptoRow === null
        ? currentPlan.refs
        : currentPlan.refs.slice(0, currentPlan.refCountThrough(uptoRow));
    if (refs.length === 0) return;
    if (refs.some((ref) => PDFJS_STEP_IDS.has(ref.stepId))) {
      await ensurePdfWorker();
    }
    const bypassCacheIndexes = new Set<number>();
    if (fromRow > 0) {
      refs.forEach((ref, refIndex) => {
        if (ref.rowIndex >= fromRow) bypassCacheIndexes.add(refIndex);
      });
    }

    const lastRow = refs[refs.length - 1]?.rowIndex ?? 0;
    setRowStates((previous) =>
      rows.map((_, i) =>
        i >= fromRow && i <= lastRow ? WAITING : (previous[i] ?? WAITING),
      ),
    );
    setOutputs((previous) =>
      rows.map((_, i) => (i >= fromRow && i <= lastRow ? undefined : previous[i])),
    );
    const controller = new AbortController();
    abortRef.current = controller;
    setRunning(true);
    stepStartRef.current.clear();
    const runStartedAt = performance.now();
    try {
      const result = await runner().run(refs, initial, {
        signal: controller.signal,
        ...(bypassCacheIndexes.size > 0 ? { bypassCacheIndexes } : {}),
        onStepEvent: (event) => {
          if (event.type === "step-start") {
            const rowIndex = refs[event.index]?.rowIndex;
            if (rowIndex === undefined) return;
            stepStartRef.current.set(event.index, performance.now());
            setRowStates((previous) =>
              previous.map((state, i) =>
                i === rowIndex ? { status: "running", progress: 0 } : state,
              ),
            );
          } else if (event.type === "step-progress") {
            const rowIndex = refs[event.index]?.rowIndex;
            if (rowIndex === undefined) return;
            setRowStates((previous) =>
              previous.map((state, i) =>
                i === rowIndex ? { ...state, status: "running", progress: event.fraction } : state,
              ),
            );
          } else if (event.type === "step-done") {
            const rowIndex = refs[event.index]?.rowIndex;
            if (rowIndex === undefined) return;
            const startedAt = stepStartRef.current.get(event.index);
            const elapsedMs = startedAt === undefined ? undefined : performance.now() - startedAt;
            setRowStates((previous) =>
              previous.map((state, i) =>
                i === rowIndex
                  ? { status: event.cached ? "cached" : "done", elapsedMs }
                  : state,
              ),
            );
          } else if (event.type === "step-error") {
            const rowIndex = refs[event.index]?.rowIndex;
            if (rowIndex === undefined) return;
            const startedAt = stepStartRef.current.get(event.index);
            const elapsedMs = startedAt === undefined ? undefined : performance.now() - startedAt;
            setRowStates((previous) =>
              previous.map((state, i) => {
                if (i === rowIndex) {
                  return {
                    status: "error",
                    error: event.error instanceof Error ? event.error.message : String(event.error),
                    elapsedMs,
                  };
                }
                // Downstream of the failure nothing can run.
                if (i > rowIndex && i <= lastRow && state.status === "waiting") {
                  return { status: "blocked" };
                }
                return state;
              }),
            );
          } else if (event.type === "run-cancelled") {
            const rowIndex = refs[event.index]?.rowIndex;
            if (rowIndex === undefined) return;
            setRowStates((previous) =>
              previous.map((state, i) =>
                i === rowIndex && state.status === "running" ? WAITING : state,
              ),
            );
          }
        },
      });
      setTotalElapsedMs(performance.now() - runStartedAt);
      const perRow: (Artifact | undefined)[] = rows.map(() => undefined);
      result.outputs.forEach((output, refIndex) => {
        const rowIndex = refs[refIndex]?.rowIndex;
        if (rowIndex !== undefined && output !== undefined) perRow[rowIndex] = output;
      });
      setOutputs((previous) => previous.map((old, i) => perRow[i] ?? old));
      if (result.status === "error" && result.failedIndex !== undefined) {
        const rowIndex = refs[result.failedIndex]?.rowIndex;
        if (rowIndex !== undefined) {
          setRowStates((previous) =>
            previous.map((state, i) => {
              if (i === rowIndex && state.status !== "error") {
                return {
                  status: "error",
                  error:
                    result.error instanceof Error ? result.error.message : String(result.error),
                };
              }
              if (i > rowIndex && i <= lastRow && state.status === "waiting") {
                return { status: "blocked" };
              }
              return state;
            }),
          );
        }
      }
    } finally {
      setRunning(false);
      abortRef.current = null;
    }
  };

  const cancelRun = (): void => {
    abortRef.current?.abort();
  };

  /* ------------------------------ batch running ---------------------------- */

  const applyBatchEvent = (group: BatchGroup, event: BatchEvent): void => {
    if (event.type === "batch-done") return;
    const globalIndex = group.globalIndexes[event.index];
    if (globalIndex === undefined) return;
    setBatchItems((previous) =>
      previous.map((item, i) => {
        if (i !== globalIndex) return item;
        if (event.type === "item-start") {
          return { ...item, status: "running", progress: 0, error: undefined };
        }
        if (event.type === "item-progress") {
          return { ...item, progress: event.fraction };
        }
        const result = event.result;
        return {
          ...item,
          status: result.status,
          progress: result.status === "done" ? 1 : item.progress,
          error:
            result.error instanceof Error
              ? result.error.message
              : result.error !== undefined
                ? String(result.error)
                : undefined,
          output: result.output,
        };
      }),
    );
  };

  /**
   * Group the selected files by artifact kind and build each group's
   * plan. A kind whose plan contains an incompatible row blocks the
   * whole batch (the same rule a single run applies), reported via
   * the run warning instead of starting anything.
   */
  const setupBatchGroups = (): BatchGroup[] | null => {
    const states: BatchItemState[] = [];
    const byKind = new Map<
      ArtifactKind,
      { refs: PlanRef[]; artifacts: Artifact[]; globalIndexes: number[] }
    >();
    let blocked = false;
    inputFiles.forEach((file, globalIndex) => {
      const artifact = artifactFromFiles([file]);
      if (artifact === null) {
        states.push({
          name: file.name,
          status: "error",
          error: strings.unsupportedFile,
          canRetry: false,
        });
        return;
      }
      states.push({ name: file.name, status: "waiting", canRetry: true });
      let group = byKind.get(artifact.kind);
      if (group === undefined) {
        const itemPlan = buildPlan(artifact.kind, rows);
        if (itemPlan.rowIncompatible.some(Boolean)) blocked = true;
        group = { refs: itemPlan.refs, artifacts: [], globalIndexes: [] };
        byKind.set(artifact.kind, group);
      }
      group.artifacts.push(artifact);
      group.globalIndexes.push(globalIndex);
    });
    if (blocked) {
      setRunWarning(strings.runWarning);
      return null;
    }
    setRunWarning(null);
    setBatchItems(states);
    return [...byKind.values()].map((group) => ({
      refs: group.refs,
      artifacts: group.artifacts,
      globalIndexes: group.globalIndexes,
      batch: new WorkflowBatchRunner(runner()),
    }));
  };

  /** Run `fn` under the batch lock with a fresh abort controller. */
  const withBatchLock = async (fn: (signal: AbortSignal) => Promise<void>): Promise<void> => {
    const controller = new AbortController();
    batchAbortRef.current = controller;
    setBatchRunning(true);
    try {
      await fn(controller.signal);
    } finally {
      setBatchRunning(false);
      batchAbortRef.current = null;
    }
  };

  const runBatchAll = async (): Promise<void> => {
    if (batchRunning || running || rows.length === 0 || inputFiles.length < 2) return;
    await ensureEngine();
    setEngineReady(true);
    const groups = setupBatchGroups();
    if (groups === null) return;
    batchGroupsRef.current = groups;
    if (groups.some((group) => group.refs.some((ref) => PDFJS_STEP_IDS.has(ref.stepId)))) {
      await ensurePdfWorker();
    }
    await withBatchLock(async (signal) => {
      for (const group of groups) {
        if (signal.aborted) break;
        await group.batch.runBatch(group.refs, group.artifacts, {
          signal,
          onBatchEvent: (event) => applyBatchEvent(group, event),
        });
      }
    });
  };

  const retryBatchFailed = async (): Promise<void> => {
    if (batchRunning || running) return;
    const groups = batchGroupsRef.current;
    if (groups.length === 0) return;
    await withBatchLock(async (signal) => {
      for (const group of groups) {
        if (signal.aborted) break;
        await group.batch.retryFailed({
          signal,
          onBatchEvent: (event) => applyBatchEvent(group, event),
        });
      }
    });
  };

  const retryBatchItem = async (globalIndex: number): Promise<void> => {
    if (batchRunning || running) return;
    const group = batchGroupsRef.current.find((candidate) =>
      candidate.globalIndexes.includes(globalIndex),
    );
    if (group === undefined) return;
    const localIndex = group.globalIndexes.indexOf(globalIndex);
    await withBatchLock(async (signal) => {
      await group.batch.retryItem(localIndex, {
        signal,
        onBatchEvent: (event) => applyBatchEvent(group, event),
      });
    });
  };

  const cancelBatch = (): void => {
    batchAbortRef.current?.abort();
  };

  const downloadBatchZip = async (): Promise<void> => {
    const lastStep = rows[rows.length - 1];
    if (lastStep === undefined) return;
    const entries = batchOutputEntries(
      batchItems
        .filter((item) => item.status === "done" && item.output !== undefined)
        .map((item) => ({ inputName: item.name, output: item.output as Artifact })),
      lastStep.stepId,
    );
    if (entries.length === 0) return;
    const zipEntries: ZipEntryInput[] = [];
    for (const entry of entries) {
      zipEntries.push({
        name: entry.name,
        data: new Uint8Array(await entry.blob.arrayBuffer()),
      });
    }
    triggerDownload(buildZip(zipEntries), "yunedia-batch-results.zip");
  };

  const batchStatusLabel = (status: BatchItemStatus): string => {
    switch (status) {
      case "running":
        return strings.statusRunning;
      case "done":
        return strings.statusDone;
      case "error":
        return strings.statusError;
      case "skipped":
        return strings.statusSkipped;
      case "cancelled":
        return strings.statusCancelled;
      default:
        return strings.statusWaiting;
    }
  };

  /* ----------------------------- saved workflows ----------------------------- */

  const persistSaved = (next: SavedWorkflow[]): void => {
    setSaved(next);
    writeSavedWorkflows(next);
  };

  const saveCurrent = (): void => {
    const name = workflowName.trim();
    if (name === "" || rows.length === 0) return;
    const entry: SavedWorkflow = {
      name,
      steps: rows.map((row) => ({ stepId: row.stepId, config: row.config })),
    };
    persistSaved([...saved.filter((candidate) => candidate.name !== name), entry]);
    setWorkflowName("");
  };

  const loadSaved = async (entry: SavedWorkflow): Promise<void> => {
    await ensureEngine();
    setEngineReady(true);
    setInputError(null);
    imagesPdfPresetRef.current = false;
    lecturePresetRef.current = false;
    setShowMultiImageNote(false);
    setShowStudyNote(false);
    applyRows(entry.steps.map((step) => makeRow(step.stepId, { ...step.config })));
  };

  const deleteSaved = (name: string): void => {
    persistSaved(saved.filter((candidate) => candidate.name !== name));
  };

  const exportSaved = (): void => {
    triggerDownload(
      new Blob([serializeWorkflowExport(saved)], { type: "application/json" }),
      "yunedia-workflows.json",
    );
  };

  /**
   * Import workflow templates from a JSON file (Phase N4).
   *
   * Import is parse-and-validate ONLY: it never runs a workflow,
   * never auto-executes anything the file describes, and never makes
   * a network call — the file is read locally and checked against
   * the step registry by validateWorkflowImport. The saved list is
   * written exactly once, after the whole file has been validated,
   * so a rejected file changes nothing and a partially invalid file
   * imports only its valid workflows (each skip is reported on
   * screen with its reason — never a silent no-op).
   */
  const importSaved = async (file: File): Promise<void> => {
    await ensureEngine();
    setEngineReady(true);
    let parsed: unknown;
    try {
      parsed = JSON.parse(await file.text()) as unknown;
    } catch {
      setImportSummary({ failed: "not-json", imported: 0, skipped: [], droppedConfigKeys: 0 });
      return;
    }
    const outcome = validateWorkflowImport(parsed, getStep);
    if (!outcome.ok) {
      setImportSummary({
        failed: outcome.error,
        imported: 0,
        skipped: [],
        droppedConfigKeys: 0,
      });
      return;
    }
    const imported = outcome.result.workflows;
    const importedNames = new Set(imported.map((workflow) => workflow.name));
    const merged = [
      ...saved.filter((existing) => !importedNames.has(existing.name)),
      ...imported,
    ];
    writeSavedWorkflows(merged);
    setSaved(readSavedWorkflows());
    setImportSummary({
      imported: imported.length,
      skipped: outcome.result.skipped,
      droppedConfigKeys: outcome.result.droppedConfigKeys,
    });
  };

  /* --------------------------------- rendering ------------------------------- */

  const statusLabel = (state: RowState): string => {
    switch (state.status) {
      case "running":
        return strings.statusRunning;
      case "done":
        return strings.statusDone;
      case "error":
        return strings.statusError;
      case "cached":
        return strings.statusCached;
      case "blocked":
        return strings.statusBlocked;
      default:
        return strings.statusWaiting;
    }
  };

  const kindLabel = (kind: ArtifactKind): string => {
    switch (kind) {
      case "text":
        return strings.kindText;
      case "data":
        return strings.kindJson;
      case "image":
        return strings.kindImage;
      case "images":
        return strings.kindImages;
      case "pdf":
        return strings.kindPdf;
      case "audio":
        return strings.kindAudio;
      case "html":
        return strings.kindHtml;
    }
  };

  // The input artifact as it stands now, for the run summary. Built
  // purely for display: parse errors simply mean "no size to show".
  const peekArtifact = useMemo<Artifact | null>(() => {
    if (inputMode === "file") return fileArtifact;
    if (textValue.trim() === "") return null;
    const built = artifactFromText(textValue, textKind);
    return "artifact" in built ? built.artifact : null;
  }, [inputMode, fileArtifact, textValue, textKind]);

  // Steps whose declared input limit the artifact that would reach
  // them already exceeds: row 0 is checked against the input itself,
  // later rows against the previous run's recorded outputs (the only
  // pre-run sizes that are actually known).
  const limitViolations = useMemo(() => {
    if (!engineReady) return [] as { rowIndex: number; title: string; limit: number; size: number }[];
    const violations: { rowIndex: number; title: string; limit: number; size: number }[] = [];
    rows.forEach((row, i) => {
      const def = getStep(row.stepId);
      const limit = def?.limits?.maxInputBytes;
      if (def === undefined || limit === undefined) return;
      const input = i === 0 ? peekArtifact : outputs[i - 1];
      if (input === null || input === undefined) return;
      const size = artifactByteSize(input);
      if (size > limit) violations.push({ rowIndex: i, title: def.title, limit, size });
    });
    return violations;
  }, [engineReady, rows, peekArtifact, outputs]);

  const finalOutput = outputs.length > 0 ? outputs[outputs.length - 1] : undefined;
  const chainHasFirstImage = rows.some((row) => row.stepId === "images.first");

  return (
    <div onKeyDown={onStudioKeyDown} style={{ maxWidth: "100%" }}>
      {/* presets */}
      <div className="yt-toolbar" role="group" aria-label={strings.presetsLabel}>
        <span className="yt-label">{strings.presetsLabel}</span>
        {STUDIO_PRESETS.map((preset) => (
          <button
            key={preset.id}
            type="button"
            className="yt-btn"
            onClick={() => void applyPreset(preset.id)}
          >
            {strings[preset.nameKey]}
          </button>
        ))}
      </div>

      {/* input */}
      <h3>{strings.inputLabel}</h3>
      <div
        className="yt-segmented"
        role="group"
        aria-label={strings.inputLabel}
        style={{ maxWidth: "100%", overflowX: "auto" }}
      >
        <button
          type="button"
          aria-pressed={inputMode === "text"}
          onClick={() => setInputMode("text")}
        >
          {strings.inputTextTab}
        </button>
        <button
          type="button"
          aria-pressed={inputMode === "file"}
          onClick={() => setInputMode("file")}
        >
          {strings.inputFileTab}
        </button>
      </div>
      {inputMode === "text" ? (
        <div style={{ marginTop: "0.5rem" }}>
          <div
            className="yt-segmented"
            role="group"
            aria-label={strings.kindText}
            style={{ maxWidth: "100%", overflowX: "auto" }}
          >
            <button
              type="button"
              aria-pressed={textKind === "text"}
              onClick={() => setTextKind("text")}
            >
              {strings.kindText}
            </button>
            <button
              type="button"
              aria-pressed={textKind === "data"}
              onClick={() => setTextKind("data")}
            >
              {strings.kindJson}
            </button>
          </div>
          <textarea
            className="yt-textarea"
            rows={7}
            aria-label={strings.inputLabel}
            value={textValue}
            onChange={(event) => {
              setTextValue(event.target.value);
              resetResults(rows.length);
            }}
            style={{ marginTop: "0.5rem", width: "100%" }}
          />
          <p className="yt-muted">
            {textKind}: {textValue.length} {strings.chars}
          </p>
        </div>
      ) : (
        <div style={{ marginTop: "0.5rem" }}>
          <div
            className="yt-dropzone"
            data-active={dragActive ? "true" : undefined}
            role="button"
            tabIndex={0}
            onClick={() => fileInputRef.current?.click()}
            onKeyDown={(event) => {
              if (event.key === "Enter" || event.key === " ") fileInputRef.current?.click();
            }}
            onDragOver={(event) => {
              event.preventDefault();
              setDragActive(true);
            }}
            onDragLeave={() => setDragActive(false)}
            onDrop={(event) => {
              event.preventDefault();
              setDragActive(false);
              acceptFiles([...event.dataTransfer.files]);
            }}
          >
            {strings.dropHint}
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*,application/pdf,audio/*"
            multiple
            hidden
            onChange={(event) => {
              if (event.target.files !== null) acceptFiles([...event.target.files]);
              event.target.value = "";
            }}
          />
          {fileArtifact !== null && (
            <p className="yt-muted">
              {fileArtifact.kind} · {formatBytes(artifactByteSize(fileArtifact))}
              {fileArtifact.name !== undefined ? ` · ${fileArtifact.name}` : ""}
            </p>
          )}
        </div>
      )}
      {inputError !== null && (
        <p className="yt-error" role="alert">
          {inputError}
        </p>
      )}

      {/* batch execution over several files */}
      {inputMode === "file" && inputFiles.length > 1 && (
        <div
          className="yt-tool-panel"
          style={{ padding: "0.75rem 1rem", marginTop: "0.75rem" }}
        >
          <strong>{strings.batchLabel}</strong>
          <p className="yt-muted" style={{ margin: "0.25rem 0 0" }}>
            {strings.batchHint}
          </p>
          <div className="yt-toolbar" style={{ marginTop: "0.5rem" }}>
            <button
              type="button"
              className="yt-btn yt-btn-primary"
              disabled={batchRunning || running || rows.length === 0}
              onClick={() => void runBatchAll()}
            >
              {strings.runBatch}
            </button>
            <button
              type="button"
              className="yt-btn"
              disabled={!batchRunning}
              onClick={cancelBatch}
            >
              {strings.cancel}
            </button>
            {batchItems.some((item) => item.status === "error" && item.canRetry) && (
              <button
                type="button"
                className="yt-btn"
                disabled={batchRunning || running}
                onClick={() => void retryBatchFailed()}
              >
                {strings.batchRetryFailed}
              </button>
            )}
            {batchItems.some((item) => item.status === "done") && (
              <button
                type="button"
                className="yt-btn"
                disabled={batchRunning}
                onClick={() => void downloadBatchZip()}
              >
                {strings.batchDownloadZip}
              </button>
            )}
          </div>
          {batchItems.length > 0 && (
            <>
              <p className="yt-muted">
                {strings.batchSummary
                  .replace(
                    "{done}",
                    String(batchItems.filter((item) => item.status === "done").length),
                  )
                  .replace("{total}", String(batchItems.length))}
              </p>
              <ul
                style={{
                  listStyle: "none",
                  padding: 0,
                  display: "grid",
                  gap: "0.5rem",
                  margin: 0,
                }}
              >
                {batchItems.map((item, index) => {
                  const download =
                    item.status === "done" && item.output !== undefined
                      ? downloadFor(item.output)
                      : null;
                  return (
                    <li
                      key={index}
                      className="yt-row"
                      style={{
                        justifyContent: "space-between",
                        flexWrap: "wrap",
                        gap: "0.5rem",
                      }}
                    >
                      <span style={{ overflowWrap: "anywhere" }}>{item.name}</span>
                      <span
                        style={{ display: "inline-flex", gap: "0.5rem", alignItems: "center" }}
                      >
                        {item.status === "running" && item.progress !== undefined && (
                          <progress value={Math.round(item.progress * 100)} max={100} />
                        )}
                        <span className="yt-badge" data-status={item.status}>
                          {batchStatusLabel(item.status)}
                        </span>
                        {(item.status === "error" ||
                          item.status === "skipped" ||
                          item.status === "cancelled") &&
                          item.canRetry && (
                            <button
                              type="button"
                              className="yt-btn"
                              disabled={batchRunning || running}
                              onClick={() => void retryBatchItem(index)}
                            >
                              {strings.retry}
                            </button>
                          )}
                        {download !== null && (
                          <button
                            type="button"
                            className="yt-btn"
                            onClick={() => triggerDownload(download.blob, download.fileName)}
                          >
                            {strings.download}
                          </button>
                        )}
                      </span>
                      {item.error !== undefined && (
                        <p
                          className="yt-error"
                          role="alert"
                          style={{ flexBasis: "100%", overflowWrap: "anywhere", margin: 0 }}
                        >
                          {item.error}
                        </p>
                      )}
                    </li>
                  );
                })}
              </ul>
            </>
          )}
        </div>
      )}

      {/* chain */}
      <h3>{strings.chainLabel}</h3>
      {rows.length === 0 && <p className="yt-muted">{strings.emptyChain}</p>}
      {rows.length > 0 && (
        <>
          <div className="yt-toolbar">
            <button
              type="button"
              className="yt-btn"
              disabled={pastRef.current.length === 0}
              onClick={undo}
            >
              ↩ {strings.undo}
            </button>
            <button
              type="button"
              className="yt-btn"
              disabled={futureRef.current.length === 0}
              onClick={redo}
            >
              ↪ {strings.redo}
            </button>
          </div>
          <div
            className="yt-tool-panel"
            style={{ padding: "0.75rem 1rem", marginBottom: "0.75rem" }}
          >
            <strong>{strings.summaryLabel}</strong>
            <p className="yt-muted" style={{ margin: "0.25rem 0 0" }}>
              {rows.length} {strings.stepsWord} · {strings.inputLabel}:{" "}
              {kindLabel(peekArtifact?.kind ?? initialKind)}
              {peekArtifact !== null && ` · ${formatBytes(artifactByteSize(peekArtifact))}`}
              {totalElapsedMs !== null &&
                ` · ${strings.totalTime}: ${formatElapsed(totalElapsedMs)}`}
            </p>
            {limitViolations.map((violation) => (
              <p key={violation.rowIndex} className="yt-error" role="alert" style={{ overflowWrap: "anywhere" }}>
                {violation.rowIndex + 1}. {violation.title}:{" "}
                {strings.limitExceeded
                  .replace("{size}", formatBytes(violation.size))
                  .replace("{limit}", formatBytes(violation.limit))}
              </p>
            ))}
            {hasIncompatible && (
              <p className="yt-error" role="alert">
                {strings.runWarning}
              </p>
            )}
          </div>
        </>
      )}
      {runWarning !== null && (
        <p className="yt-error" role="alert">
          {runWarning}
        </p>
      )}
      <ol style={{ listStyle: "none", padding: 0, display: "grid", gap: "0.75rem" }}>
        {rows.map((row, index) => {
          const def = engineReady ? getStep(row.stepId) : undefined;
          const state = rowStates[index] ?? WAITING;
          const output = outputs[index];
          const converted = plan?.rowConverted[index] ?? false;
          const incompatible = plan?.rowIncompatible[index] ?? false;
          const issue = plan?.rowIssue[index] ?? null;
          const suggestionDef =
            issue?.suggestionStepId != null && engineReady
              ? getStep(issue.suggestionStepId)
              : undefined;
          return (
            <li key={row.uid} className="yt-card" style={{ minWidth: 0 }}>
              <div className="yt-row" style={{ justifyContent: "space-between", flexWrap: "wrap", gap: "0.5rem" }}>
                <strong>
                  {index + 1}. {def?.title ?? row.stepId}
                </strong>
                <span style={{ display: "inline-flex", gap: "0.5rem", alignItems: "center" }}>
                  {state.elapsedMs !== undefined && (
                    <span className="yt-muted">{formatElapsed(state.elapsedMs)}</span>
                  )}
                  <span className="yt-badge" data-status={state.status}>
                    {statusLabel(state)}
                  </span>
                </span>
              </div>
              {state.status === "running" && (
                <progress
                  value={state.progress !== undefined ? Math.round(state.progress * 100) : undefined}
                  max={100}
                  style={{ width: "100%" }}
                />
              )}
              {converted && <p className="yt-muted">{strings.convertedNote}</p>}
              {incompatible && (
                <div style={{ marginTop: "0.25rem" }}>
                  <p className="yt-error" role="alert" style={{ overflowWrap: "anywhere" }}>
                    {issue !== null
                      ? strings.incompatibleDetail
                          .replace(
                            "{expected}",
                            issue.accepts === "any"
                              ? "*"
                              : issue.accepts.map((kind) => kindLabel(kind)).join(", "),
                          )
                          .replace("{actual}", kindLabel(issue.actual))
                      : strings.incompatibleNote}
                  </p>
                  {issue?.suggestionStepId != null && suggestionDef !== undefined && (
                    <button
                      type="button"
                      className="yt-btn"
                      onClick={() => insertBridgeRow(index, issue.suggestionStepId as string)}
                    >
                      {strings.insertBridge}: {suggestionDef.title}
                    </button>
                  )}
                </div>
              )}
              {def?.config?.map((field) => (
                <ConfigField key={field.key} row={row} fieldKey={field.key} onChange={changeConfig} />
              ))}
              <div className="yt-toolbar" style={{ marginTop: "0.5rem" }}>
                <button
                  type="button"
                  className="yt-btn"
                  disabled={index === 0}
                  aria-label={`${strings.moveUp}: ${def?.title ?? row.stepId}`}
                  onClick={() => moveRow(index, -1)}
                >
                  ↑ {strings.moveUp}
                </button>
                <button
                  type="button"
                  className="yt-btn"
                  disabled={index === rows.length - 1}
                  aria-label={`${strings.moveDown}: ${def?.title ?? row.stepId}`}
                  onClick={() => moveRow(index, 1)}
                >
                  ↓ {strings.moveDown}
                </button>
                <button
                  type="button"
                  className="yt-btn"
                  aria-label={`${strings.duplicate}: ${def?.title ?? row.stepId}`}
                  onClick={() => duplicateRow(index)}
                >
                  ⧉ {strings.duplicate}
                </button>
                <button
                  type="button"
                  className="yt-btn"
                  disabled={running}
                  onClick={() => void runChain(index)}
                >
                  {strings.runUpTo}
                </button>
                <button
                  type="button"
                  className="yt-btn"
                  disabled={running}
                  onClick={() => void runChain(null, index)}
                >
                  {strings.rerunFromHere}
                </button>
                <button type="button" className="yt-btn yt-btn-danger" onClick={() => removeRow(index)}>
                  {strings.remove}
                </button>
              </div>
              {state.status === "error" && (
                <div style={{ marginTop: "0.5rem" }}>
                  <p className="yt-error" role="alert" style={{ overflowWrap: "anywhere" }}>
                    {state.error}
                  </p>
                  <button
                    type="button"
                    className="yt-btn"
                    disabled={running}
                    onClick={() => void runChain(null, index)}
                  >
                    {strings.retryFromHere}
                  </button>
                </div>
              )}
              {output !== undefined && (
                <ArtifactPreview artifact={output} strings={strings} isFinal={false} />
              )}
            </li>
          );
        })}
      </ol>
      {chainHasFirstImage && <p className="yt-muted">{strings.firstPageNote}</p>}
      {showMultiImageNote && <p className="yt-muted">{strings.multiImageNote}</p>}
      {showStudyNote && <p className="yt-muted">{strings.presetStudyCardsNote}</p>}

      <div className="yt-toolbar" style={{ marginTop: "0.5rem" }}>
        <select
          className="yt-select"
          value={addChoice}
          onChange={(event) => setAddChoice(event.target.value)}
          aria-label={strings.addStep}
          style={{ flex: "1 1 10rem", minWidth: 0, maxWidth: "100%" }}
        >
          {menuSteps.map((step) => (
            <option key={step.id} value={step.id}>
              {step.title}
            </option>
          ))}
        </select>
        <button type="button" className="yt-btn" disabled={addChoice === ""} onClick={addStep}>
          {strings.addStep}
        </button>
      </div>

      <div className="yt-toolbar" style={{ marginTop: "0.75rem" }}>
        <button
          type="button"
          className="yt-btn yt-btn-primary"
          disabled={running || batchRunning || rows.length === 0}
          onClick={() => void runChain(null)}
        >
          {strings.runAll}
        </button>
        <button type="button" className="yt-btn" disabled={!running} onClick={cancelRun}>
          {strings.cancel}
        </button>
      </div>

      {finalOutput !== undefined && (
        <div style={{ marginTop: "1rem" }}>
          <h3>{strings.finalOutput}</h3>
          <ArtifactPreview artifact={finalOutput} strings={strings} isFinal />
        </div>
      )}

      {/* saved workflows */}
      <h3>{strings.savedLabel}</h3>
      <p className="yt-muted">{strings.savedHint}</p>
      <div className="yt-toolbar">
        <input
          className="yt-input"
          type="text"
          value={workflowName}
          placeholder={strings.workflowName}
          aria-label={strings.workflowName}
          style={{ flex: "1 1 10rem", minWidth: 0 }}
          onChange={(event) => setWorkflowName(event.target.value)}
        />
        <button
          type="button"
          className="yt-btn"
          disabled={workflowName.trim() === "" || rows.length === 0}
          onClick={saveCurrent}
        >
          {strings.save}
        </button>
        <button type="button" className="yt-btn" disabled={saved.length === 0} onClick={exportSaved}>
          {strings.exportLabel}
        </button>
        <button type="button" className="yt-btn" onClick={() => importInputRef.current?.click()}>
          {strings.importLabel}
        </button>
        <input
          ref={importInputRef}
          type="file"
          accept="application/json"
          hidden
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (file !== undefined) void importSaved(file);
            event.target.value = "";
          }}
        />
      </div>
      {importSummary !== null && (
        <div style={{ marginTop: "0.5rem" }} role="status">
          {importSummary.failed !== undefined ? (
            <p className="yt-error" role="alert">
              {strings.importFailed}
              {importSummary.failed !== "not-json" ? ` ${importSummary.failed}` : ""}
            </p>
          ) : (
            <>
              <p className="yt-muted">
                {strings.importImported}: {importSummary.imported} · {strings.importSkipped}:{" "}
                {importSummary.skipped.length}
                {importSummary.droppedConfigKeys > 0
                  ? ` · ${importSummary.droppedConfigKeys} ${strings.importDroppedKeys}`
                  : ""}
              </p>
              {importSummary.skipped.length > 0 && (
                <ul style={{ margin: "0.25rem 0 0", paddingInlineStart: "1.25rem" }}>
                  {importSummary.skipped.map((entry, index) => (
                    <li key={index} className="yt-muted">
                      {entry.name ?? "—"}: {entry.reason}
                    </li>
                  ))}
                </ul>
              )}
            </>
          )}
        </div>
      )}
      {saved.length > 0 && (
        <ul style={{ listStyle: "none", padding: 0, display: "grid", gap: "0.5rem", marginTop: "0.5rem" }}>
          {saved.map((entry) => (
            <li key={entry.name} className="yt-row" style={{ justifyContent: "space-between" }}>
              <span>
                {entry.name} <span className="yt-muted">({entry.steps.length})</span>
              </span>
              <span className="yt-toolbar">
                <button type="button" className="yt-btn" onClick={() => void loadSaved(entry)}>
                  {strings.load}
                </button>
                <button
                  type="button"
                  className="yt-btn yt-btn-danger"
                  onClick={() => deleteSaved(entry.name)}
                >
                  {strings.deleteLabel}
                </button>
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
