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
import { useEffect, useMemo, useRef, useState } from "react";
import type { StudioContent } from "../i18n/content";
import {
  STUDIO_PRESETS,
  WorkflowRunner,
  artifactByteSize,
  artifactFromFiles,
  artifactFromText,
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
  type ChainRow,
  type SavedWorkflow,
  type StepDef,
} from "../lib/studio-engine";

interface Props {
  locale: Locale;
  strings: StudioContent;
}

type RowStatus = "waiting" | "running" | "done" | "error" | "cached";

interface RowState {
  status: RowStatus;
  progress?: number;
  error?: string;
}

const WAITING: RowState = { status: "waiting" };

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

  const [saved, setSaved] = useState<SavedWorkflow[]>([]);
  const [workflowName, setWorkflowName] = useState("");

  const runnerRef = useRef<WorkflowRunner | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const uidRef = useRef(1);
  // True only while the chain is the untouched single-image form of the
  // "Images to PDF" preset ([image.compress, pdf.fromImages]); gates the
  // automatic compress drop when the input becomes multiple images.
  const imagesPdfPresetRef = useRef(false);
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

  const initialKind: ArtifactKind =
    inputMode === "file"
      ? (fileArtifact?.kind ?? hintKind ?? "text")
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
    const artifact = artifactFromFiles(files);
    if (artifact === null) {
      setInputError(strings.unsupportedFile);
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

  const applyRows = (next: ChainRow[]): void => {
    setRows(next);
    resetResults(next.length);
  };

  const addStep = (): void => {
    if (addChoice === "") return;
    applyRows([...rows, makeRow(addChoice)]);
  };

  const removeRow = (index: number): void => {
    applyRows(rows.filter((_, i) => i !== index));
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
    applyRows(next);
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
    setShowMultiImageNote(multiImageForm);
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

  /* --------------------------------- running -------------------------------- */

  const hasIncompatible = plan?.rowIncompatible.some(Boolean) ?? false;

  const runChain = async (uptoRow: number | null): Promise<void> => {
    if (running || rows.length === 0) return;
    await ensureEngine();
    setEngineReady(true);
    const initial = buildInitial();
    if (initial === null) return;
    const currentPlan = buildPlan(initial.kind, rows);
    if (currentPlan.rowIncompatible.some(Boolean)) return;
    const refs =
      uptoRow === null
        ? currentPlan.refs
        : currentPlan.refs.slice(0, currentPlan.refCountThrough(uptoRow));
    if (refs.length === 0) return;
    if (refs.some((ref) => ref.stepId === "pdf.toImages")) {
      await ensurePdfWorker();
    }

    const lastRow = refs[refs.length - 1]?.rowIndex ?? 0;
    setRowStates((previous) =>
      rows.map((_, i) => (i <= lastRow ? WAITING : (previous[i] ?? WAITING))),
    );
    setOutputs((previous) => rows.map((_, i) => (i <= lastRow ? undefined : previous[i])));
    const controller = new AbortController();
    abortRef.current = controller;
    setRunning(true);
    try {
      const result = await runner().run(refs, initial, {
        signal: controller.signal,
        onStepEvent: (event) => {
          if (event.type === "step-start") {
            const rowIndex = refs[event.index]?.rowIndex;
            if (rowIndex === undefined) return;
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
            setRowStates((previous) =>
              previous.map((state, i) =>
                i === rowIndex
                  ? { status: event.cached ? "cached" : "done" }
                  : state,
              ),
            );
          } else if (event.type === "step-error") {
            const rowIndex = refs[event.index]?.rowIndex;
            if (rowIndex === undefined) return;
            setRowStates((previous) =>
              previous.map((state, i) =>
                i === rowIndex
                  ? {
                      status: "error",
                      error: event.error instanceof Error ? event.error.message : String(event.error),
                    }
                  : state,
              ),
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
            previous.map((state, i) =>
              i === rowIndex && state.status !== "error"
                ? {
                    status: "error",
                    error:
                      result.error instanceof Error ? result.error.message : String(result.error),
                  }
                : state,
            ),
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
    setShowMultiImageNote(false);
    applyRows(entry.steps.map((step) => makeRow(step.stepId, { ...step.config })));
  };

  const deleteSaved = (name: string): void => {
    persistSaved(saved.filter((candidate) => candidate.name !== name));
  };

  const exportSaved = (): void => {
    triggerDownload(
      new Blob([JSON.stringify(saved, null, 2)], { type: "application/json" }),
      "yunedia-workflows.json",
    );
  };

  const importSaved = async (file: File): Promise<void> => {
    try {
      const parsed = JSON.parse(await file.text()) as unknown;
      if (!Array.isArray(parsed)) return;
      const merged = [
        ...saved.filter(
          (existing) =>
            !parsed.some(
              (entry) =>
                typeof entry === "object" &&
                entry !== null &&
                (entry as Record<string, unknown>).name === existing.name,
            ),
        ),
        ...(parsed as SavedWorkflow[]),
      ];
      writeSavedWorkflows(merged);
      setSaved(readSavedWorkflows());
    } catch {
      // Invalid import file: leave the saved list untouched.
    }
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
      default:
        return strings.statusWaiting;
    }
  };

  const finalOutput = outputs.length > 0 ? outputs[outputs.length - 1] : undefined;
  const chainHasFirstImage = rows.some((row) => row.stepId === "images.first");

  return (
    <div>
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
      <div className="yt-segmented" role="group" aria-label={strings.inputLabel}>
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
          <div className="yt-segmented" role="group" aria-label={strings.kindText}>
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

      {/* chain */}
      <h3>{strings.chainLabel}</h3>
      {rows.length === 0 && <p className="yt-muted">{strings.emptyChain}</p>}
      <ol style={{ listStyle: "none", padding: 0, display: "grid", gap: "0.75rem" }}>
        {rows.map((row, index) => {
          const def = engineReady ? getStep(row.stepId) : undefined;
          const state = rowStates[index] ?? WAITING;
          const output = outputs[index];
          const converted = plan?.rowConverted[index] ?? false;
          const incompatible = plan?.rowIncompatible[index] ?? false;
          return (
            <li key={row.uid} className="yt-card">
              <div className="yt-row" style={{ justifyContent: "space-between", flexWrap: "wrap", gap: "0.5rem" }}>
                <strong>
                  {index + 1}. {def?.title ?? row.stepId}
                </strong>
                <span className="yt-badge" data-status={state.status}>
                  {statusLabel(state)}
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
                <p className="yt-error" role="alert">
                  {strings.incompatibleNote}
                </p>
              )}
              {def?.config?.map((field) => (
                <ConfigField key={field.key} row={row} fieldKey={field.key} onChange={changeConfig} />
              ))}
              <div className="yt-toolbar" style={{ marginTop: "0.5rem" }}>
                <button
                  type="button"
                  className="yt-btn"
                  disabled={index === 0}
                  onClick={() => moveRow(index, -1)}
                >
                  ↑ {strings.moveUp}
                </button>
                <button
                  type="button"
                  className="yt-btn"
                  disabled={index === rows.length - 1}
                  onClick={() => moveRow(index, 1)}
                >
                  ↓ {strings.moveDown}
                </button>
                <button
                  type="button"
                  className="yt-btn"
                  disabled={running}
                  onClick={() => void runChain(index)}
                >
                  {strings.runUpTo}
                </button>
                <button type="button" className="yt-btn yt-btn-danger" onClick={() => removeRow(index)}>
                  {strings.remove}
                </button>
              </div>
              {state.status === "error" && (
                <div style={{ marginTop: "0.5rem" }}>
                  <p className="yt-error" role="alert">
                    {state.error}
                  </p>
                  <button
                    type="button"
                    className="yt-btn"
                    disabled={running}
                    onClick={() => void runChain(null)}
                  >
                    {strings.retry}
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

      <div className="yt-toolbar" style={{ marginTop: "0.5rem" }}>
        <select
          className="yt-select"
          value={addChoice}
          onChange={(event) => setAddChoice(event.target.value)}
          aria-label={strings.addStep}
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
          disabled={running || rows.length === 0 || hasIncompatible}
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
