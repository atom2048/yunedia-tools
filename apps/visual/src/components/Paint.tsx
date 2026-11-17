import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import type { Locale } from "@yunedia/i18n";
import {
  idbDelete,
  idbGet,
  idbPut,
  loadState,
  removeState,
  saveState,
} from "@yunedia/state";
import { PAINT_EXTRA } from "../lib/i18n-extra";

const WIDTH = 960;
const HEIGHT = 600;
const MAX_HISTORY = 30;

const STR = {
  en: {
    pen: "Pen",
    eraser: "Eraser",
    line: "Line",
    rect: "Rectangle",
    ellipse: "Ellipse",
    color: "Color",
    size: "Brush size",
    undo: "Undo",
    redo: "Redo",
    clear: "Clear canvas",
    clearConfirm: "Clear the whole canvas? This can be undone.",
    open: "Open image",
    save: "Save as PNG",
    canvasLabel: "Drawing canvas",
    tools: "Tools",
  },
  ja: {
    pen: "ペン",
    eraser: "消しゴム",
    line: "直線",
    rect: "四角形",
    ellipse: "楕円",
    color: "色",
    size: "ブラシの太さ",
    undo: "元に戻す",
    redo: "やり直す",
    clear: "すべて消去",
    clearConfirm: "キャンバス全体を消去しますか？（元に戻すことはできます）",
    open: "画像を開く",
    save: "PNGで保存",
    canvasLabel: "描画キャンバス",
    tools: "ツール",
  },
} as const;

type StrShape = Record<keyof (typeof STR)["en"], string>;

const STR_ALL: Partial<Record<Locale, StrShape>> = {
  en: STR.en,
  ja: STR.ja,
  ...(PAINT_EXTRA as Partial<Record<Locale, StrShape>>),
};

type Tool = "pen" | "eraser" | "line" | "rect" | "ellipse";

const TOOL_VALUES: Tool[] = ["pen", "eraser", "line", "rect", "ellipse"];

/* Persistence policy — everything stays on this device via
   @yunedia/state; nothing is ever sent anywhere.
   - The canvas snapshot (PNG blob) and the undo/redo stack (JSON) live
     in IndexedDB and are rewritten, debounced, after every committed
     change (stroke end, shape commit, image load, clear, undo, redo).
   - The persisted stack is capped at HISTORY_MAX_ENTRIES entries and
     about HISTORY_MAX_BYTES of JSON. When over a cap, the oldest undo
     entries are dropped first, then the farthest redo entries; the
     current image is never dropped. (The in-memory stack keeps its own
     MAX_HISTORY cap.)
   - Tool settings (tool / color / brush size) live in localStorage.
   - Every save/restore failure is swallowed: without usable storage
     the tool simply keeps working in memory, exactly as before. */
const PERSIST_DEBOUNCE_MS = 400;
const HISTORY_MAX_ENTRIES = 20;
const HISTORY_MAX_BYTES = 8 * 1024 * 1024;

interface PaintSettings {
  tool: Tool;
  color: string;
  size: number;
}

const DEFAULT_SETTINGS: PaintSettings = { tool: "pen", color: "#2563eb", size: 6 };

const PRESETS = [
  "#000000", "#ffffff", "#ef4444", "#f97316", "#facc15", "#22c55e",
  "#2563eb", "#9333ea", "#ec4899", "#78350f", "#6b7280", "#06b6d4",
];

interface Point {
  x: number;
  y: number;
}

export default function Paint({ locale }: { locale: Locale }) {
  const s = STR_ALL[locale] ?? STR.en;
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const ctxRef = useRef<CanvasRenderingContext2D | null>(null);
  const drawingRef = useRef(false);
  const lastRef = useRef<Point | null>(null);
  const startRef = useRef<Point | null>(null);
  const snapshotRef = useRef<ImageData | null>(null);
  const stackRef = useRef<string[]>([]);
  const indexRef = useRef(-1);
  const fileRef = useRef<HTMLInputElement | null>(null);
  const persistTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const userDrewRef = useRef(false);
  const settingsReadyRef = useRef(false);
  const restoreDoneRef = useRef(false);
  const clearedRef = useRef(false);

  const [tool, setTool] = useState<Tool>("pen");
  const [color, setColor] = useState("#2563eb");
  const [size, setSize] = useState(6);
  const [canUndo, setCanUndo] = useState(false);
  const [canRedo, setCanRedo] = useState(false);

  const syncHistoryButtons = () => {
    setCanUndo(indexRef.current > 0);
    setCanRedo(indexRef.current < stackRef.current.length - 1);
  };

  const serializeHistory = (): string => {
    let stack = stackRef.current.slice();
    let index = indexRef.current;
    let payload = JSON.stringify({ stack, index });
    const over = () =>
      stack.length > HISTORY_MAX_ENTRIES || payload.length > HISTORY_MAX_BYTES;
    // Oldest undo entries go first, then the farthest redo entries.
    while (index > 0 && over()) {
      stack = stack.slice(1);
      index -= 1;
      payload = JSON.stringify({ stack, index });
    }
    while (stack.length - 1 > index && over()) {
      stack = stack.slice(0, -1);
      payload = JSON.stringify({ stack, index });
    }
    if (payload.length > HISTORY_MAX_BYTES && stack[index]) {
      // A single oversized snapshot: keep only the current image.
      payload = JSON.stringify({ stack: [stack[index]], index: 0 });
    }
    return payload;
  };

  const persistNow = async (): Promise<void> => {
    // Nothing is written until the initial restore has finished (a
    // pagehide flush must not overwrite saved work with the blank
    // initial canvas) — but a commit that lands while the restore is
    // still in flight must not be dropped either: on a slow device
    // the restore (two IndexedDB reads) can outlast the debounce, and
    // silently losing the write loses the user's first strokes.
    // Re-arm the debounce instead; the write lands once the restore
    // is done. After an explicit clear nothing is written back until
    // the user commits new work (see clear()).
    if (!restoreDoneRef.current) {
      schedulePersist();
      return;
    }
    if (clearedRef.current) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    try {
      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, "image/png"),
      );
      if (blob) await idbPut("paint", "canvas", blob);
    } catch {
      /* persistence must never break drawing */
    }
    try {
      await idbPut("paint", "history", serializeHistory());
    } catch {
      /* persistence must never break drawing */
    }
  };

  const schedulePersist = () => {
    if (persistTimerRef.current) clearTimeout(persistTimerRef.current);
    persistTimerRef.current = setTimeout(() => {
      void persistNow();
    }, PERSIST_DEBOUNCE_MS);
  };

  const commit = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const stack = stackRef.current.slice(0, indexRef.current + 1);
    stack.push(canvas.toDataURL("image/png"));
    while (stack.length > MAX_HISTORY + 1) stack.shift();
    stackRef.current = stack;
    indexRef.current = stack.length - 1;
    syncHistoryButtons();
    clearedRef.current = false;
    schedulePersist();
  };

  const restore = (dataUrl: string) => {
    const canvas = canvasRef.current;
    const ctx = ctxRef.current;
    if (!canvas || !ctx) return;
    const img = new Image();
    img.onload = () => {
      ctx.save();
      ctx.globalCompositeOperation = "source-over";
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, WIDTH, HEIGHT);
      ctx.drawImage(img, 0, 0);
      ctx.restore();
    };
    img.src = dataUrl;
  };

  const drawBlobFitted = async (
    ctx: CanvasRenderingContext2D,
    blob: Blob,
  ): Promise<boolean> => {
    // Saved blobs are produced by this same fixed-size canvas
    // (WIDTH x HEIGHT). If a blob's dimensions ever differ (e.g. a
    // future canvas resize), the image is stretched to fill the whole
    // canvas; the aspect ratio is not preserved.
    const paint = (source: CanvasImageSource) => {
      ctx.save();
      ctx.globalCompositeOperation = "source-over";
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, WIDTH, HEIGHT);
      ctx.drawImage(source, 0, 0, WIDTH, HEIGHT);
      ctx.restore();
    };
    try {
      if (typeof createImageBitmap === "function") {
        const bmp = await createImageBitmap(blob);
        paint(bmp);
        bmp.close();
        return true;
      }
    } catch {
      /* fall through to the <img> path */
    }
    return new Promise((resolve) => {
      const url = URL.createObjectURL(blob);
      const img = new Image();
      img.onload = () => {
        paint(img);
        URL.revokeObjectURL(url);
        resolve(true);
      };
      img.onerror = () => {
        URL.revokeObjectURL(url);
        resolve(false);
      };
      img.src = url;
    });
  };

  const restorePersisted = async (): Promise<void> => {
    try {
      const canvas = canvasRef.current;
      const ctx = ctxRef.current;
      if (!canvas || !ctx) return;
      // 1) Undo/redo stack (JSON in IndexedDB). Corrupt payloads are
      //    ignored; the tool then starts from a blank canvas as before.
      let stack: string[] | null = null;
      let index = 0;
      try {
        const raw = await idbGet<string>("paint", "history");
        if (typeof raw === "string") {
          const parsed = JSON.parse(raw) as { stack?: unknown; index?: unknown };
          if (
            Array.isArray(parsed.stack) &&
            parsed.stack.length > 0 &&
            parsed.stack.every((x) => typeof x === "string")
          ) {
            stack = parsed.stack as string[];
            const idx =
              typeof parsed.index === "number"
                ? Math.floor(parsed.index)
                : stack.length - 1;
            index = Math.min(Math.max(idx, 0), stack.length - 1);
          }
        }
      } catch {
        stack = null;
      }
      // 2) Canvas snapshot (PNG blob in IndexedDB).
      let drew = false;
      try {
        const blob = await idbGet<Blob>("paint", "canvas");
        if (blob instanceof Blob && !userDrewRef.current) {
          drew = await drawBlobFitted(ctx, blob);
        }
      } catch {
        drew = false;
      }
      // The user already started a new drawing: never clobber it.
      if (userDrewRef.current) return;
      if (stack) {
        stackRef.current = stack;
        indexRef.current = index;
        // Snapshot and stack are saved together, so the blob already
        // shows stack[index]; without a blob, draw it from the stack.
        const current = stack[index];
        if (!drew && current) restore(current);
        syncHistoryButtons();
      } else if (drew) {
        // A snapshot without a stack: the restored image becomes the
        // base entry of a fresh undo history.
        stackRef.current = [canvas.toDataURL("image/png")];
        indexRef.current = 0;
        syncHistoryButtons();
      }
    } catch {
      /* a failed restore must never break the tool */
    } finally {
      restoreDoneRef.current = true;
    }
  };

  // Persist tool settings once the saved ones have been restored; the
  // guard stops the defaults from overwriting them on first mount.
  // Declared before the mount effect below so it runs first.
  useEffect(() => {
    if (!settingsReadyRef.current) return;
    saveState("paint", "settings", { tool, color, size });
  }, [tool, color, size]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctxRef.current = ctx;
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, WIDTH, HEIGHT);
    stackRef.current = [canvas.toDataURL("image/png")];
    indexRef.current = 0;
    syncHistoryButtons();
    // Restore the saved tool settings (localStorage via @yunedia/state).
    const saved = loadState<PaintSettings | null>("paint", "settings", DEFAULT_SETTINGS);
    if (saved) {
      if (saved.tool && TOOL_VALUES.includes(saved.tool)) setTool(saved.tool);
      if (typeof saved.color === "string" && saved.color) setColor(saved.color);
      if (typeof saved.size === "number" && Number.isFinite(saved.size)) {
        setSize(Math.min(40, Math.max(1, Math.round(saved.size))));
      }
    }
    settingsReadyRef.current = true;
    // Restore the previous canvas + undo/redo history (IndexedDB).
    void restorePersisted();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Flush a pending debounced write when the page goes away, and drop
  // the timer on unmount.
  useEffect(() => {
    const flush = () => {
      void persistNow();
    };
    window.addEventListener("pagehide", flush);
    return () => {
      window.removeEventListener("pagehide", flush);
      if (persistTimerRef.current) clearTimeout(persistTimerRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const getPos = (e: ReactPointerEvent<HTMLCanvasElement>): Point => {
    const canvas = canvasRef.current as HTMLCanvasElement;
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * WIDTH,
      y: ((e.clientY - rect.top) / rect.height) * HEIGHT,
    };
  };

  const strokeStyle = () => (tool === "eraser" ? "#ffffff" : color);

  const drawSegment = (from: Point, to: Point) => {
    const ctx = ctxRef.current;
    if (!ctx) return;
    ctx.save();
    ctx.strokeStyle = strokeStyle();
    ctx.lineWidth = size;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(from.x, from.y);
    ctx.lineTo(to.x, to.y);
    ctx.stroke();
    ctx.restore();
  };

  const drawShape = (from: Point, to: Point) => {
    const ctx = ctxRef.current;
    if (!ctx) return;
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = size;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    if (tool === "line") {
      ctx.beginPath();
      ctx.moveTo(from.x, from.y);
      ctx.lineTo(to.x, to.y);
      ctx.stroke();
    } else if (tool === "rect") {
      ctx.strokeRect(
        Math.min(from.x, to.x),
        Math.min(from.y, to.y),
        Math.abs(to.x - from.x),
        Math.abs(to.y - from.y),
      );
    } else if (tool === "ellipse") {
      ctx.beginPath();
      ctx.ellipse(
        (from.x + to.x) / 2,
        (from.y + to.y) / 2,
        Math.abs(to.x - from.x) / 2,
        Math.abs(to.y - from.y) / 2,
        0,
        0,
        Math.PI * 2,
      );
      ctx.stroke();
    }
    ctx.restore();
  };

  const isShape = tool === "line" || tool === "rect" || tool === "ellipse";

  const onPointerDown = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    const ctx = ctxRef.current;
    if (!ctx) return;
    userDrewRef.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    const pos = getPos(e);
    drawingRef.current = true;
    if (isShape) {
      startRef.current = pos;
      snapshotRef.current = ctx.getImageData(0, 0, WIDTH, HEIGHT);
    } else {
      lastRef.current = pos;
      drawSegment(pos, pos);
    }
  };

  const onPointerMove = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current) return;
    const ctx = ctxRef.current;
    if (!ctx) return;
    const pos = getPos(e);
    if (isShape) {
      if (snapshotRef.current && startRef.current) {
        ctx.putImageData(snapshotRef.current, 0, 0);
        drawShape(startRef.current, pos);
      }
    } else if (lastRef.current) {
      drawSegment(lastRef.current, pos);
      lastRef.current = pos;
    }
  };

  const onPointerUp = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current) return;
    drawingRef.current = false;
    const ctx = ctxRef.current;
    if (isShape && ctx && snapshotRef.current && startRef.current) {
      const pos = getPos(e);
      ctx.putImageData(snapshotRef.current, 0, 0);
      drawShape(startRef.current, pos);
      snapshotRef.current = null;
      startRef.current = null;
    }
    lastRef.current = null;
    commit();
  };

  const undo = () => {
    if (indexRef.current <= 0) return;
    indexRef.current -= 1;
    const url = stackRef.current[indexRef.current];
    if (url) restore(url);
    syncHistoryButtons();
    schedulePersist();
  };

  const redo = () => {
    if (indexRef.current >= stackRef.current.length - 1) return;
    indexRef.current += 1;
    const url = stackRef.current[indexRef.current];
    if (url) restore(url);
    syncHistoryButtons();
    schedulePersist();
  };

  const clear = () => {
    const ctx = ctxRef.current;
    if (!ctx) return;
    if (!window.confirm(s.clearConfirm)) return;
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, WIDTH, HEIGHT);
    commit();
    // An explicit clear is a wipe: also drop the persisted canvas,
    // history and settings, and stop the pending debounced write (and
    // any pagehide flush, via clearedRef) from resurrecting them.
    // In-session undo still works because the in-memory stack is left
    // untouched; the next committed stroke re-enables persistence.
    clearedRef.current = true;
    if (persistTimerRef.current) {
      clearTimeout(persistTimerRef.current);
      persistTimerRef.current = null;
    }
    void idbDelete("paint", "canvas");
    void idbDelete("paint", "history");
    removeState("paint", "settings");
  };

  const openImage = (file: File) => {
    const ctx = ctxRef.current;
    if (!ctx) return;
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(WIDTH / img.naturalWidth, HEIGHT / img.naturalHeight);
      const w = img.naturalWidth * scale;
      const h = img.naturalHeight * scale;
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, WIDTH, HEIGHT);
      ctx.drawImage(img, (WIDTH - w) / 2, (HEIGHT - h) / 2, w, h);
      URL.revokeObjectURL(url);
      commit();
    };
    img.onerror = () => URL.revokeObjectURL(url);
    img.src = url;
  };

  const save = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.toBlob((blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "yunedia-paint.png";
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 5000);
    }, "image/png");
  };

  const toolButton = (value: Tool, label: string) => (
    <button
      type="button"
      aria-pressed={tool === value}
      onClick={() => setTool(value)}
    >
      {label}
    </button>
  );

  return (
    <div>
      <div className="yt-toolbar">
        <div className="yt-segmented" role="group" aria-label={s.tools}>
          {toolButton("pen", s.pen)}
          {toolButton("eraser", s.eraser)}
          {toolButton("line", s.line)}
          {toolButton("rect", s.rect)}
          {toolButton("ellipse", s.ellipse)}
        </div>

        <span
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "8px",
            flexWrap: "wrap",
          }}
        >
          <label style={{ display: "inline-flex", alignItems: "center", gap: "8px" }}>
            <span style={{ fontSize: "0.9rem", fontWeight: 600 }}>{s.color}</span>
            <input
              type="color"
              value={color}
              onChange={(e) => setColor(e.target.value)}
              style={{
                width: "52px",
                height: "38px",
                padding: "2px",
                border: "1px solid var(--yt-border)",
                borderRadius: "10px",
                background: "var(--yt-surface)",
                cursor: "pointer",
              }}
            />
          </label>
          <span
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "6px",
              flexWrap: "wrap",
            }}
          >
            {PRESETS.map((preset) => (
              <button
                key={preset}
                type="button"
                title={preset}
                aria-label={preset}
                aria-pressed={color === preset}
                onClick={() => setColor(preset)}
                style={{
                  width: "26px",
                  height: "26px",
                  borderRadius: "8px",
                  border: "1px solid var(--yt-border)",
                  background: preset,
                  cursor: "pointer",
                  padding: 0,
                  outline:
                    color === preset ? "2px solid var(--yt-accent)" : undefined,
                  outlineOffset: "2px",
                }}
              />
            ))}
          </span>
        </span>

        <span
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "8px",
            flex: "1 1 220px",
            maxWidth: "380px",
          }}
        >
          <label
            htmlFor="yt-paint-size"
            style={{ fontSize: "0.9rem", fontWeight: 600, whiteSpace: "nowrap" }}
          >
            {s.size}: {size}px
          </label>
          <input
            id="yt-paint-size"
            type="range"
            min={1}
            max={40}
            value={size}
            onChange={(e) => setSize(e.target.valueAsNumber)}
            style={{ flex: "1 1 160px", accentColor: "var(--yt-accent)" }}
          />
        </span>
      </div>

      <div className="yt-surface-frame">
        <canvas
          ref={canvasRef}
          width={WIDTH}
          height={HEIGHT}
          role="img"
          aria-label={s.canvasLabel}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          style={{
            display: "block",
            width: "100%",
            height: "auto",
            cursor: "crosshair",
            touchAction: "none",
          }}
        />
      </div>

      <div className="yt-toolbar" style={{ marginTop: "12px", marginBottom: 0 }}>
        <button type="button" className="yt-btn" onClick={undo} disabled={!canUndo}>
          ↩ {s.undo}
        </button>
        <button type="button" className="yt-btn" onClick={redo} disabled={!canRedo}>
          ↪ {s.redo}
        </button>
        <button type="button" className="yt-btn" onClick={() => fileRef.current?.click()}>
          {s.open}
        </button>
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          hidden
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) openImage(file);
            e.target.value = "";
          }}
        />
        <button type="button" className="yt-btn yt-btn-primary" onClick={save}>
          {s.save}
        </button>
        <button type="button" className="yt-btn yt-btn-danger" onClick={clear}>
          {s.clear}
        </button>
      </div>
    </div>
  );
}
