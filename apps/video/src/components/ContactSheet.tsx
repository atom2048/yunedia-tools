import { useEffect, useMemo, useRef, useState } from "react";
import type { Locale } from "@yunedia/i18n";
import { canvasToBlob, seekTo } from "../lib/capture";
import { contactSheetLayout, evenlySpacedTimes } from "../lib/frames";
import { downloadBlob, stripExt } from "../lib/files";
import { useUnsavedGuard } from "../lib/unsaved-guard";
import { useFileDrop } from "../lib/use-file-drop";
import { SHEET_STR } from "./native-strings";

/**
 * Contact sheet: evenly spaced frames drawn into one grid canvas and
 * exported as a single PNG. Browser-native decoding only.
 */
export default function ContactSheet({ locale }: { locale: Locale }) {
  const t = SHEET_STR[locale] ?? SHEET_STR.en;
  const [file, setFile] = useState<File | null>(null);
  const [duration, setDuration] = useState<number | null>(null);
  const [dims, setDims] = useState<{ w: number; h: number } | null>(null);
  const [count, setCount] = useState("12");
  const [columns, setColumns] = useState("4");
  const [cellWidth, setCellWidth] = useState("320");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{ url: string; blob: Blob } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const resultUrlRef = useRef<string | null>(null);

  const videoUrl = useMemo(() => (file ? URL.createObjectURL(file) : null), [file]);
  useEffect(() => {
    return () => {
      if (videoUrl) URL.revokeObjectURL(videoUrl);
    };
  }, [videoUrl]);
  useEffect(() => {
    return () => {
      if (resultUrlRef.current) URL.revokeObjectURL(resultUrlRef.current);
    };
  }, []);

  useUnsavedGuard(result !== null);
  const dropProps = useFileDrop((list) => {
    const f = Array.from(list).find((x) => x.type.startsWith("video/") || x.type === "");
    if (f) selectFile(f);
  });

  function selectFile(f: File) {
    setFile(f);
    setDuration(null);
    setDims(null);
    setResult(null);
    setError(null);
  }

  async function generate() {
    const video = videoRef.current;
    if (!video || !file || duration == null || !dims) return;
    const n = Number.parseInt(count, 10);
    const cols = Number.parseInt(columns, 10);
    const cw = Number.parseInt(cellWidth, 10);
    if (!Number.isFinite(n) || n < 1 || !Number.isFinite(cols) || cols < 1 || !Number.isFinite(cw) || cw < 16) return;
    const cellHeight = Math.max(1, Math.round((cw * dims.h) / dims.w));
    const frameTotal = Math.min(n, 200);
    const layout = contactSheetLayout(frameTotal, cw, cellHeight, cols);
    setBusy(true);
    setError(null);
    try {
      const canvas = document.createElement("canvas");
      canvas.width = layout.width;
      canvas.height = layout.height;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("canvas unavailable");
      ctx.fillStyle = "#000";
      ctx.fillRect(0, 0, layout.width, layout.height);
      const times = evenlySpacedTimes(duration, frameTotal);
      for (let i = 0; i < times.length; i++) {
        await seekTo(video, times[i]);
        const x = (i % layout.cols) * cw;
        const y = Math.floor(i / layout.cols) * cellHeight;
        ctx.drawImage(video, x, y, cw, cellHeight);
      }
      const blob = await canvasToBlob(canvas, "image/png");
      if (resultUrlRef.current) URL.revokeObjectURL(resultUrlRef.current);
      const url = URL.createObjectURL(blob);
      resultUrlRef.current = url;
      setResult({ url, blob });
    } catch {
      setError(t.errorCapture);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <div className="yt-field" {...dropProps}>
        <label htmlFor="cs-file">{t.chooseVideo}</label>
        <input
          id="cs-file"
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
          onLoadedMetadata={(e) => {
            setDuration(e.currentTarget.duration);
            setDims({ w: e.currentTarget.videoWidth, h: e.currentTarget.videoHeight });
          }}
          onError={() => setError(t.errorLoad)}
        />
      ) : null}

      <div className="yt-field">
        <label htmlFor="cs-count">{t.frameCountLabel}</label>
        <input id="cs-count" type="number" min={1} max={200} value={count} onChange={(e) => setCount(e.target.value)} />
      </div>
      <div className="yt-field">
        <label htmlFor="cs-cols">{t.columnsLabel}</label>
        <input id="cs-cols" type="number" min={1} max={20} value={columns} onChange={(e) => setColumns(e.target.value)} />
      </div>
      <div className="yt-field">
        <label htmlFor="cs-cellw">{t.cellWidthLabel}</label>
        <input id="cs-cellw" type="number" min={16} step={8} value={cellWidth} onChange={(e) => setCellWidth(e.target.value)} />
      </div>

      <button type="button" className="yt-btn" onClick={generate} disabled={!file || busy || duration == null}>
        {busy ? t.generating : t.generateButton}
      </button>
      {error ? (
        <p role="alert" style={{ color: "var(--yt-danger, #c0392b)" }}>
          {error}
        </p>
      ) : null}

      {result ? (
        <div style={{ marginTop: "1rem" }}>
          <img src={result.url} alt="contact sheet" style={{ maxWidth: "100%" }} />
          <div className="yt-row" style={{ marginTop: "0.5rem" }}>
            <button
              type="button"
              className="yt-btn"
              onClick={() => file && downloadBlob(result.blob, `${stripExt(file.name)}-contact-sheet.png`)}
            >
              {t.download}
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
