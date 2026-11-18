import { useEffect, useMemo, useRef, useState } from "react";
import { createTranslator, type Locale } from "@yunedia/i18n";
import {
  FileDropzone,
  Progress,
  Spinner,
  ToastProvider,
  useToast,
} from "@yunedia/ui/react";
import { fetchFile } from "@ffmpeg/util";
import {
  ENGINE_DOWNLOAD_BYTES,
  EngineCancelledError,
  sharedEngine,
  type EngineFile,
} from "../lib/ffmpeg-engine";
import {
  buildCompressArgs,
  buildConcatList,
  buildConvertArgs,
  buildExtractAudioArgs,
  buildGifArgs,
  buildJoinArgs,
  buildResizeArgs,
  buildRotateArgs,
  buildTrimArgs,
  extOf,
  isLargeForWasm,
  safeInputName,
  COMPRESS_PRESETS,
  type AudioFormat,
  type BuiltJob,
  type ConvertTarget,
  type RotateOp,
  type TrimOptions,
} from "../lib/ffmpeg-args";
import { clampRange, parseTimecode } from "../lib/time";
import { downloadBlob, formatBytes, stripExt } from "../lib/files";
import { useUnsavedGuard } from "../lib/unsaved-guard";
import { STR } from "./video-processor-strings";

export type FfmpegToolKind =
  | "trim"
  | "resize"
  | "rotate"
  | "compress"
  | "extract-audio"
  | "convert"
  | "join"
  | "gif";

interface ResultState {
  url: string;
  name: string;
  size: number;
  mime: string;
  blob: Blob;
}

const RESIZE_PRESETS = ["1080", "720", "480", "360", "custom"] as const;

/**
 * Shared component for the eight ffmpeg.wasm tools. The engine is only
 * loaded after the user presses the explicit load button (which states
 * the real asset size); processing then runs entirely on-device through
 * the shared engine singleton. Cancel terminates the worker; the next
 * run reloads it.
 */
export default function VideoProcessor({ kind, locale }: { kind: FfmpegToolKind; locale: Locale }) {
  const t = createTranslator(locale);
  return (
    <ToastProvider closeLabel={t("action.dismiss")}>
      <VideoProcessorInner kind={kind} locale={locale} />
    </ToastProvider>
  );
}

function VideoProcessorInner({ kind, locale }: { kind: FfmpegToolKind; locale: Locale }) {
  const t = STR[locale] ?? STR.en;
  const { toast } = useToast();
  const multi = kind === "join";
  const [files, setFiles] = useState<File[]>([]);
  const [duration, setDuration] = useState<number | null>(null);
  const [engineReady, setEngineReady] = useState(sharedEngine.isLoaded);
  const [engineLoading, setEngineLoading] = useState(false);
  const [engineError, setEngineError] = useState<string | null>(null);
  const [running, setRunning] = useState(false);
  const [progress, setProgress] = useState(0);
  const [result, setResult] = useState<ResultState | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  // Per-tool options.
  const [trimStart, setTrimStart] = useState("0");
  const [trimEnd, setTrimEnd] = useState("");
  const [trimMode, setTrimMode] = useState<TrimOptions["mode"]>("accurate");
  const [resizePreset, setResizePreset] = useState<(typeof RESIZE_PRESETS)[number]>("720");
  const [customW, setCustomW] = useState("");
  const [customH, setCustomH] = useState("");
  const [keepAspect, setKeepAspect] = useState(true);
  const [rotateOp, setRotateOp] = useState<RotateOp>("cw");
  const [compressPreset, setCompressPreset] = useState<string>("balanced");
  const [audioFormat, setAudioFormat] = useState<AudioFormat>("mp3");
  const [convertTarget, setConvertTarget] = useState<ConvertTarget>("mp4");
  const [gifStart, setGifStart] = useState("0");
  const [gifDuration, setGifDuration] = useState("3");
  const [gifFps, setGifFps] = useState(12);
  const [gifWidth, setGifWidth] = useState(480);

  const resultUrlRef = useRef<string | null>(null);
  const previewUrl = useMemo(
    () => (!multi && files[0] ? URL.createObjectURL(files[0]) : null),
    [files, multi],
  );
  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);
  useEffect(() => {
    return () => {
      if (resultUrlRef.current) URL.revokeObjectURL(resultUrlRef.current);
    };
  }, []);

  useUnsavedGuard(files.length > 0 || result !== null);

  function addFiles(list: FileList | File[]) {
    const incoming = Array.from(list).filter((f) => f.type.startsWith("video/") || f.type === "");
    if (incoming.length === 0) return;
    setFiles((prev) => (multi ? [...prev, ...incoming] : [incoming[0]]));
    setResult(null);
    setError(null);
    setNotice(null);
    setDuration(null);
  }

  function removeFile(index: number) {
    setFiles((prev) => prev.filter((_, i) => i !== index));
    setResult(null);
  }

  async function loadEngine() {
    setEngineLoading(true);
    setEngineError(null);
    try {
      await sharedEngine.load();
      setEngineReady(true);
    } catch {
      setEngineError(t.errorEngine);
    } finally {
      setEngineLoading(false);
    }
  }

  function parsePositiveInt(value: string): number | undefined {
    const n = Number.parseInt(value, 10);
    return Number.isFinite(n) && n > 0 ? n : undefined;
  }

  /** Build the engine job for the current tool/options; returns an error string key instead when invalid. */
  async function buildJob(): Promise<{ job: BuiltJob; inputs: EngineFile[] } | { error: string }> {
    const base = stripExt(files[0].name);
    if (kind === "join") {
      if (files.length < 2) return { error: t.needTwoFiles };
      const inputs: EngineFile[] = [];
      const names: string[] = [];
      for (let i = 0; i < files.length; i++) {
        const name = safeInputName(files[i].name, i);
        names.push(name);
        inputs.push({ name, data: await fetchFile(files[i]) });
      }
      inputs.push({ name: "list.txt", data: new TextEncoder().encode(buildConcatList(names)) });
      return { job: buildJoinArgs("list.txt", base, extOf(names[0])), inputs };
    }
    if (files.length === 0) return { error: t.needFiles };
    const inputName = safeInputName(files[0].name);
    const input = { name: inputName, data: await fetchFile(files[0]) };
    switch (kind) {
      case "trim": {
        if (duration == null) return { error: t.durationUnknown };
        const start = parseTimecode(trimStart);
        const end = trimEnd.trim() === "" ? null : parseTimecode(trimEnd);
        if (start == null || (trimEnd.trim() !== "" && end == null)) return { error: t.invalidRange };
        const range = clampRange(start, end ?? undefined, duration);
        if (!range) return { error: t.invalidRange };
        return {
          job: buildTrimArgs(inputName, base, { start: range.start, duration: range.duration, mode: trimMode }),
          inputs: [input],
        };
      }
      case "resize": {
        let width: number | undefined;
        let height: number | undefined;
        if (resizePreset === "custom") {
          width = parsePositiveInt(customW);
          height = parsePositiveInt(customH);
          if (width == null && height == null) return { error: t.invalidOptions };
        } else {
          height = Number(resizePreset);
        }
        return {
          job: buildResizeArgs(inputName, base, { width, height, keepAspect }),
          inputs: [input],
        };
      }
      case "rotate":
        return { job: buildRotateArgs(inputName, base, rotateOp), inputs: [input] };
      case "compress": {
        const preset = COMPRESS_PRESETS.find((p) => p.id === compressPreset) ?? COMPRESS_PRESETS[1];
        return { job: buildCompressArgs(inputName, base, preset), inputs: [input] };
      }
      case "extract-audio":
        return { job: buildExtractAudioArgs(inputName, base, audioFormat), inputs: [input] };
      case "convert":
        return { job: buildConvertArgs(inputName, base, convertTarget), inputs: [input] };
      case "gif": {
        if (duration == null) return { error: t.durationUnknown };
        const start = parseTimecode(gifStart);
        const length = Number.parseFloat(gifDuration);
        if (start == null || !Number.isFinite(length) || length <= 0) return { error: t.invalidOptions };
        const range = clampRange(start, start + length, duration);
        if (!range) return { error: t.invalidRange };
        return {
          job: buildGifArgs(inputName, base, {
            start: range.start,
            duration: range.duration,
            fps: gifFps,
            width: gifWidth,
          }),
          inputs: [input],
        };
      }
    }
  }

  async function run() {
    setError(null);
    setNotice(null);
    setResult(null);
    const built = await buildJob();
    if ("error" in built) {
      setError(built.error);
      toast({ variant: "error", title: built.error });
      return;
    }
    setRunning(true);
    setProgress(0);
    try {
      const blob = await sharedEngine.run(built.job, built.inputs, setProgress);
      if (resultUrlRef.current) URL.revokeObjectURL(resultUrlRef.current);
      const url = URL.createObjectURL(blob);
      resultUrlRef.current = url;
      setResult({ url, name: built.job.outputName, size: blob.size, mime: blob.type, blob });
      toast({ variant: "success", title: t.done, description: built.job.outputName });
    } catch (err) {
      if (err instanceof EngineCancelledError) {
        setNotice(t.cancelled);
        setEngineReady(false);
      } else {
        setError(t.errorGeneric);
        toast({ variant: "error", title: t.errorGeneric });
      }
    } finally {
      setRunning(false);
      setProgress(0);
    }
  }

  const engineSizeText = formatBytes(ENGINE_DOWNLOAD_BYTES);
  const largeFile = files.some((f) => isLargeForWasm(f.size));
  const compressLabels: Record<string, string> = {
    light: t.compressLight,
    balanced: t.compressBalanced,
    strong: t.compressStrong,
  };

  return (
    <div aria-busy={running}>
      {!engineReady ? (
        <div className="yt-card" style={{ marginBottom: "1rem" }}>
          <p style={{ fontWeight: 600, margin: "0 0 0.35rem" }}>{t.engineTitle}</p>
          <p className="yt-note" style={{ margin: "0 0 0.75rem" }}>
            {t.engineBody.replace("{size}", engineSizeText)}
          </p>
          <div className="yt-row">
            <button type="button" className="yt-btn" onClick={loadEngine} disabled={engineLoading}>
              {engineLoading ? t.engineLoading : t.engineLoad.replace("{size}", engineSizeText)}
            </button>
            {engineLoading ? <Spinner label={t.engineLoading} /> : null}
          </div>
          {engineError ? (
            <p className="yt-error" role="alert" style={{ margin: "0.5rem 0 0" }}>
              {engineError}
            </p>
          ) : null}
        </div>
      ) : (
        <p className="yt-note">{t.engineReady}</p>
      )}

      <FileDropzone
        multiple={multi}
        label={multi ? t.chooseVideos : t.chooseVideo}
        hint={t.dropHint}
        onFiles={addFiles}
      />

      {files.length > 0 ? (
        <div className="yt-card" style={{ marginBottom: "1rem" }}>
          <p style={{ fontWeight: 600, margin: "0 0 0.35rem" }}>{multi ? t.filesLabel : t.fileLabel}</p>
          <ul className="yt-file-list">
            {files.map((f, i) => (
              <li key={`${f.name}-${i}`}>
                <span>
                  {f.name} <span className="yt-note">({formatBytes(f.size)})</span>
                </span>
                <button type="button" className="yt-btn yt-btn-ghost" onClick={() => removeFile(i)}>
                  {t.remove}
                </button>
              </li>
            ))}
          </ul>
          {kind === "join" ? <p className="yt-note" style={{ margin: "0.5rem 0 0" }}>{t.joinNote}</p> : null}
          {largeFile ? (
            <p role="alert" style={{ margin: "0.5rem 0 0" }}>
              {t.largeFile}
            </p>
          ) : null}
        </div>
      ) : null}

      {previewUrl ? (
        <video
          className="yt-video-preview"
          src={previewUrl}
          controls
          preload="metadata"
          onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
        />
      ) : null}

      {kind === "trim" ? (
        <div>
          {/* UI-5: these were bare native controls — the mode
              select measured 297px wide (16px page overflow at
              320) and 24px tall, the time inputs 25.6px tall. The
              shared .yt-input/.yt-select classes make them fluid
              and 44px+ tall. */}
          <div className="yt-field">
            <label htmlFor="vp-trim-start">{t.startLabel}</label>
            <input id="vp-trim-start" className="yt-input" type="text" value={trimStart} onChange={(e) => setTrimStart(e.target.value)} />
            <span className="yt-note">{t.timeHint}</span>
          </div>
          <div className="yt-field">
            <label htmlFor="vp-trim-end">{t.endLabel}</label>
            <input id="vp-trim-end" className="yt-input" type="text" value={trimEnd} onChange={(e) => setTrimEnd(e.target.value)} />
          </div>
          <div className="yt-field">
            <label htmlFor="vp-trim-mode">{t.trimModeLabel}</label>
            <select id="vp-trim-mode" className="yt-select" value={trimMode} onChange={(e) => setTrimMode(e.target.value as TrimOptions["mode"])}>
              <option value="accurate">{t.trimAccurate}</option>
              <option value="fast">{t.trimFast}</option>
            </select>
          </div>
        </div>
      ) : null}

      {kind === "resize" ? (
        <div>
          <div className="yt-field">
            <label htmlFor="vp-resize-preset">{t.resizePresetLabel}</label>
            <select
              id="vp-resize-preset"
              value={resizePreset}
              onChange={(e) => setResizePreset(e.target.value as (typeof RESIZE_PRESETS)[number])}
            >
              {RESIZE_PRESETS.map((p) => (
                <option key={p} value={p}>
                  {p === "custom" ? t.presetCustom : `${p}p`}
                </option>
              ))}
            </select>
          </div>
          {resizePreset === "custom" ? (
            <div>
              <div className="yt-field">
                <label htmlFor="vp-resize-w">{t.widthLabel}</label>
                <input id="vp-resize-w" type="number" min={2} value={customW} onChange={(e) => setCustomW(e.target.value)} />
              </div>
              <div className="yt-field">
                <label htmlFor="vp-resize-h">{t.heightLabel}</label>
                <input id="vp-resize-h" type="number" min={2} value={customH} onChange={(e) => setCustomH(e.target.value)} />
              </div>
            </div>
          ) : null}
          <div className="yt-field">
            <label>
              <input type="checkbox" checked={keepAspect} onChange={(e) => setKeepAspect(e.target.checked)} />{" "}
              {t.keepAspectLabel}
            </label>
          </div>
        </div>
      ) : null}

      {kind === "rotate" ? (
        <div className="yt-field">
          <label htmlFor="vp-rotate-op">{t.rotateOpLabel}</label>
          <select id="vp-rotate-op" value={rotateOp} onChange={(e) => setRotateOp(e.target.value as RotateOp)}>
            <option value="cw">{t.opCw}</option>
            <option value="ccw">{t.opCcw}</option>
            <option value="180">{t.op180}</option>
            <option value="hflip">{t.opHflip}</option>
            <option value="vflip">{t.opVflip}</option>
          </select>
        </div>
      ) : null}

      {kind === "compress" ? (
        <div className="yt-field">
          <label htmlFor="vp-compress-preset">{t.compressPresetLabel}</label>
          <select id="vp-compress-preset" value={compressPreset} onChange={(e) => setCompressPreset(e.target.value)}>
            {COMPRESS_PRESETS.map((p) => (
              <option key={p.id} value={p.id}>
                {compressLabels[p.id]}
              </option>
            ))}
          </select>
        </div>
      ) : null}

      {kind === "extract-audio" ? (
        <div className="yt-field">
          <label htmlFor="vp-audio-format">{t.audioFormatLabel}</label>
          <select id="vp-audio-format" value={audioFormat} onChange={(e) => setAudioFormat(e.target.value as AudioFormat)}>
            <option value="mp3">MP3</option>
            <option value="m4a">M4A (AAC)</option>
            <option value="wav">WAV</option>
          </select>
        </div>
      ) : null}

      {kind === "convert" ? (
        <div className="yt-field">
          <label htmlFor="vp-convert-target">{t.convertTargetLabel}</label>
          <select id="vp-convert-target" value={convertTarget} onChange={(e) => setConvertTarget(e.target.value as ConvertTarget)}>
            <option value="mp4">MP4 (H.264 + AAC)</option>
            <option value="webm">WebM (VP8 + Opus)</option>
          </select>
        </div>
      ) : null}

      {kind === "gif" ? (
        <div>
          <p role="note" style={{ margin: "0 0 0.75rem" }}>
            {t.gifWarning}
          </p>
          <div className="yt-field">
            <label htmlFor="vp-gif-start">{t.startLabel}</label>
            <input id="vp-gif-start" type="text" value={gifStart} onChange={(e) => setGifStart(e.target.value)} />
            <span className="yt-note">{t.timeHint}</span>
          </div>
          <div className="yt-field">
            <label htmlFor="vp-gif-duration">{t.gifDurationLabel}</label>
            <input id="vp-gif-duration" type="number" min={0.5} step={0.5} value={gifDuration} onChange={(e) => setGifDuration(e.target.value)} />
          </div>
          <div className="yt-field">
            <label htmlFor="vp-gif-fps">{t.gifFpsLabel}</label>
            <select id="vp-gif-fps" value={gifFps} onChange={(e) => setGifFps(Number(e.target.value))}>
              {[8, 10, 12, 15, 20].map((f) => (
                <option key={f} value={f}>
                  {f} fps
                </option>
              ))}
            </select>
          </div>
          <div className="yt-field">
            <label htmlFor="vp-gif-width">{t.gifWidthLabel}</label>
            <select id="vp-gif-width" value={gifWidth} onChange={(e) => setGifWidth(Number(e.target.value))}>
              {[240, 320, 480, 640, 720].map((w) => (
                <option key={w} value={w}>
                  {w}px
                </option>
              ))}
            </select>
          </div>
        </div>
      ) : null}

      <div className="yt-row" style={{ marginTop: "0.75rem" }}>
        <button type="button" className="yt-btn" onClick={run} disabled={!engineReady || running || files.length === 0}>
          {running ? t.running : t.run}
        </button>
        {running ? (
          <button
            type="button"
            className="yt-btn yt-btn-ghost"
            onClick={() => {
              void sharedEngine.cancel();
            }}
          >
            {t.cancel}
          </button>
        ) : null}
      </div>
      {running ? (
        <div style={{ marginTop: "0.5rem" }}>
          <Progress value={progress} max={1} label={t.running} />
        </div>
      ) : null}
      {notice ? (
        <p className="yt-note" role="status" style={{ marginTop: "0.5rem" }}>
          {notice}
        </p>
      ) : null}
      {error ? (
        <p className="yt-error" role="alert" style={{ marginTop: "0.5rem" }}>
          {error}
        </p>
      ) : null}

      {result ? (
        <div className="yt-card" style={{ marginTop: "1rem" }}>
          <p style={{ fontWeight: 600, margin: "0 0 0.35rem" }}>
            {t.resultLabel}: {result.name} <span className="yt-note">({formatBytes(result.size)})</span>
          </p>
          {result.mime.startsWith("video/") ? (
            <video className="yt-video-preview" src={result.url} controls />
          ) : result.mime.startsWith("audio/") ? (
            <audio src={result.url} controls style={{ width: "100%" }} />
          ) : (
            <img src={result.url} alt={result.name} style={{ maxWidth: "100%" }} />
          )}
          <div className="yt-row" style={{ marginTop: "0.5rem" }}>
            <button type="button" className="yt-btn" onClick={() => downloadBlob(result.blob, result.name)}>
              {t.download}
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
