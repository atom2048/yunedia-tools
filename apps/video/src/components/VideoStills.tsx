import { useEffect, useMemo, useRef, useState } from "react";
import type { Locale } from "@yunedia/i18n";
import { captureFrameAt } from "../lib/capture";
import { captureFileName, evenlySpacedTimes, intervalTimes, MAX_CAPTURES } from "../lib/frames";
import { parseTimecode } from "../lib/time";
import { downloadBlob, formatBytes, stripExt } from "../lib/files";
import { buildZip, type ZipEntryInput } from "../lib/zip";
import { useUnsavedGuard } from "../lib/unsaved-guard";
import { useFileDrop } from "../lib/use-file-drop";
import { STILLS_STR } from "./native-strings";

interface Capture {
  url: string;
  blob: Blob;
  name: string;
  time: number;
}

type Mode = "current" | "interval" | "evenly";

/**
 * Browser-native stills extractor: seeks a <video> element and draws
 * frames to a canvas. No engine download and no upload — decoding is
 * done by the browser's own media stack.
 */
export default function VideoStills({ locale }: { locale: Locale }) {
  const t = STILLS_STR[locale] ?? STILLS_STR.en;
  const [file, setFile] = useState<File | null>(null);
  const [duration, setDuration] = useState<number | null>(null);
  const [mode, setMode] = useState<Mode>("current");
  const [atTime, setAtTime] = useState("0");
  const [intervalSec, setIntervalSec] = useState("5");
  const [frameCount, setFrameCount] = useState("10");
  const [format, setFormat] = useState<"png" | "jpeg">("png");
  const [captures, setCaptures] = useState<Capture[]>([]);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const cancelRef = useRef(false);
  const capturesRef = useRef<Capture[]>([]);
  capturesRef.current = captures;

  const videoUrl = useMemo(() => (file ? URL.createObjectURL(file) : null), [file]);
  useEffect(() => {
    return () => {
      if (videoUrl) URL.revokeObjectURL(videoUrl);
    };
  }, [videoUrl]);
  useEffect(() => {
    return () => {
      for (const c of capturesRef.current) URL.revokeObjectURL(c.url);
    };
  }, []);

  useUnsavedGuard(captures.length > 0);
  const dropProps = useFileDrop((list) => {
    const f = Array.from(list).find((x) => x.type.startsWith("video/") || x.type === "");
    if (f) selectFile(f);
  });

  function selectFile(f: File) {
    for (const c of captures) URL.revokeObjectURL(c.url);
    setCaptures([]);
    setFile(f);
    setDuration(null);
    setError(null);
  }

  function planTimes(): number[] | null {
    if (duration == null || !videoRef.current) return null;
    if (mode === "current") {
      const parsed = parseTimecode(atTime);
      const time = parsed ?? videoRef.current.currentTime;
      return [Math.min(Math.max(time, 0), Math.max(duration - 0.05, 0))];
    }
    if (mode === "interval") {
      const every = Number.parseFloat(intervalSec);
      if (!Number.isFinite(every) || every <= 0) return null;
      return intervalTimes(duration, every);
    }
    const count = Number.parseInt(frameCount, 10);
    if (!Number.isFinite(count) || count < 1) return null;
    return evenlySpacedTimes(duration, count);
  }

  async function runCapture() {
    const video = videoRef.current;
    if (!video || !file) return;
    const times = planTimes();
    if (!times || times.length === 0) return;
    setBusy(true);
    setError(null);
    cancelRef.current = false;
    setProgress({ done: 0, total: times.length });
    const mime = format === "png" ? "image/png" : "image/jpeg";
    const ext = format === "png" ? "png" : "jpg";
    const base = stripExt(file.name);
    try {
      for (let i = 0; i < times.length; i++) {
        if (cancelRef.current) break;
        const blob = await captureFrameAt(video, times[i], mime);
        const name = captureFileName(base, i, times[i], ext);
        const url = URL.createObjectURL(blob);
        setCaptures((prev) => [...prev, { url, blob, name, time: times[i] }]);
        setProgress({ done: i + 1, total: times.length });
      }
    } catch {
      setError(t.errorCapture);
    } finally {
      setBusy(false);
      setProgress(null);
    }
  }

  async function downloadAll() {
    if (captures.length === 0 || !file) return;
    const entries: ZipEntryInput[] = [];
    for (const c of captures) {
      entries.push({ name: c.name, data: new Uint8Array(await c.blob.arrayBuffer()) });
    }
    downloadBlob(buildZip(entries), `${stripExt(file.name)}-frames.zip`);
  }

  function clearCaptures() {
    for (const c of captures) URL.revokeObjectURL(c.url);
    setCaptures([]);
  }

  return (
    <div>
      <div className="yt-field" {...dropProps}>
        <label htmlFor="vs-file">{t.chooseVideo}</label>
        <input
          id="vs-file"
          type="file"
          accept="video/*"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) selectFile(f);
            e.target.value = "";
          }}
        />
        <span className="yt-note">{t.dropHint}</span>
      </div>

      {videoUrl ? (
        <video
          ref={videoRef}
          className="yt-video-preview"
          src={videoUrl}
          controls
          preload="metadata"
          onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
          onError={() => setError(t.errorLoad)}
        />
      ) : null}

      <div className="yt-field">
        <label htmlFor="vs-mode">{t.modeLabel}</label>
        <select id="vs-mode" value={mode} onChange={(e) => setMode(e.target.value as Mode)}>
          <option value="current">{t.modeCurrent}</option>
          <option value="interval">{t.modeInterval}</option>
          <option value="evenly">{t.modeEvenly}</option>
        </select>
      </div>
      {mode === "current" ? (
        <div className="yt-field">
          <label htmlFor="vs-at">{t.captureAtLabel}</label>
          <input id="vs-at" type="text" value={atTime} onChange={(e) => setAtTime(e.target.value)} />
        </div>
      ) : null}
      {mode === "interval" ? (
        <div className="yt-field">
          <label htmlFor="vs-interval">{t.everySecondsLabel}</label>
          <input id="vs-interval" type="number" min={0.5} step={0.5} value={intervalSec} onChange={(e) => setIntervalSec(e.target.value)} />
        </div>
      ) : null}
      {mode === "evenly" ? (
        <div className="yt-field">
          <label htmlFor="vs-count">{t.frameCountLabel}</label>
          <input id="vs-count" type="number" min={1} max={MAX_CAPTURES} value={frameCount} onChange={(e) => setFrameCount(e.target.value)} />
        </div>
      ) : null}
      <div className="yt-field">
        <label htmlFor="vs-format">{t.formatLabel}</label>
        <select id="vs-format" value={format} onChange={(e) => setFormat(e.target.value as "png" | "jpeg")}>
          <option value="png">PNG</option>
          <option value="jpeg">JPEG</option>
        </select>
        <span className="yt-note">{t.limitNote}</span>
      </div>

      <div className="yt-row">
        <button type="button" className="yt-btn" onClick={runCapture} disabled={!file || busy || duration == null}>
          {busy ? t.capturing : mode === "current" ? t.captureCurrentButton : t.startButton}
        </button>
        {busy ? (
          <button
            type="button"
            className="yt-btn yt-btn-ghost"
            onClick={() => {
              cancelRef.current = true;
            }}
          >
            {t.cancel}
          </button>
        ) : null}
        {progress ? (
          <span className="yt-note" role="status">
            {progress.done} / {progress.total}
          </span>
        ) : null}
      </div>
      {error ? (
        <p role="alert" style={{ color: "var(--yt-danger, #c0392b)" }}>
          {error}
        </p>
      ) : null}

      {captures.length > 0 ? (
        <div style={{ marginTop: "1rem" }}>
          <p style={{ fontWeight: 600 }}>
            {t.capturedLabel} ({captures.length})
          </p>
          <div className="yt-thumb-grid">
            {captures.map((c) => (
              <figure key={c.url}>
                <img src={c.url} alt={c.name} loading="lazy" />
                <figcaption>
                  {c.name} <span className="yt-note">({formatBytes(c.blob.size)})</span>
                  <br />
                  <button type="button" className="yt-btn yt-btn-ghost" onClick={() => downloadBlob(c.blob, c.name)}>
                    {t.download}
                  </button>
                </figcaption>
              </figure>
            ))}
          </div>
          <div className="yt-row" style={{ marginTop: "0.5rem" }}>
            <button type="button" className="yt-btn" onClick={downloadAll}>
              {t.downloadAll}
            </button>
            <button type="button" className="yt-btn yt-btn-ghost" onClick={clearCaptures}>
              {t.clear}
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
