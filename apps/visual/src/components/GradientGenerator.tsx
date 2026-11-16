import { useMemo, useRef, useState } from "react";
import type { Locale } from "@yunedia/i18n";
import {
  cssGradient,
  gradientStops,
  hexToRgb,
  hslToRgb,
  rgbToHex,
} from "@yunedia/core-color";
import ColorField from "./ColorField";
import { copyText } from "../lib/clipboard";
import { GRADIENT_EXTRA } from "../lib/i18n-extra";

const STR = {
  en: {
    type: "Type",
    linear: "Linear",
    radial: "Radial",
    angle: "Angle (deg)",
    stop: "Stop",
    addStop: "Add stop",
    removeStop: "Remove",
    random: "Random gradient",
    copyCss: "Copy CSS",
    copied: "Copied",
    copyFailed: "Copy failed",
    blend: "Blend steps between the first and last stop",
    preview: "Preview",
  },
  ja: {
    type: "種類",
    linear: "線形（linear）",
    radial: "放射状（radial）",
    angle: "角度（度）",
    stop: "色",
    addStop: "色を追加",
    removeStop: "削除",
    random: "ランダム生成",
    copyCss: "CSSをコピー",
    copied: "コピーしました",
    copyFailed: "コピーに失敗しました",
    blend: "最初と最後の色の間のブレンド段階",
    preview: "プレビュー",
  },
} as const;

type StrShape = Record<keyof (typeof STR)["en"], string>;

const STR_ALL: Partial<Record<Locale, StrShape>> = {
  en: STR.en,
  ja: STR.ja,
  ...(GRADIENT_EXTRA as Partial<Record<Locale, StrShape>>),
};

interface Stop {
  id: number;
  hex: string;
}

let nextId = 3;

function randomHex(): string {
  const buf = new Uint32Array(1);
  crypto.getRandomValues(buf);
  const h = (buf[0] as number) % 360;
  return rgbToHex(hslToRgb({ h, s: 65 + ((buf[0] as number) % 30), l: 45 + ((buf[0] as number) % 20) }));
}

export default function GradientGenerator({ locale }: { locale: Locale }) {
  const s = STR_ALL[locale] ?? STR.en;
  const [stops, setStops] = useState<Stop[]>([
    { id: 1, hex: "#2563eb" },
    { id: 2, hex: "#9333ea" },
  ]);
  const [type, setType] = useState<"linear" | "radial">("linear");
  const [angle, setAngle] = useState(90);
  const [feedback, setFeedback] = useState<string | null>(null);
  const feedbackTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const css = useMemo(() => {
    const parts = stops.map((stop, i) => {
      const pct = stops.length === 1 ? 0 : Math.round((i / (stops.length - 1)) * 100);
      return `${stop.hex} ${pct}%`;
    });
    if (type === "radial") return `radial-gradient(circle, ${parts.join(", ")})`;
    if (stops.length === 2) {
      return cssGradient(stops[0]?.hex ?? "#000000", stops[1]?.hex ?? "#ffffff", angle);
    }
    return `linear-gradient(${angle}deg, ${parts.join(", ")})`;
  }, [stops, type, angle]);

  const blend = useMemo(() => {
    const first = stops[0] ? hexToRgb(stops[0].hex) : null;
    const last = stops[stops.length - 1] ? hexToRgb(stops[stops.length - 1]?.hex ?? "") : null;
    if (!first || !last) return [];
    return gradientStops(first, last, 10);
  }, [stops]);

  const showFeedback = (message: string) => {
    setFeedback(message);
    if (feedbackTimer.current) clearTimeout(feedbackTimer.current);
    feedbackTimer.current = setTimeout(() => setFeedback(null), 1600);
  };

  const doCopy = async () => {
    const ok = await copyText(`background: ${css};`);
    showFeedback(ok ? `${s.copied}: CSS` : s.copyFailed);
  };

  const updateStop = (id: number, hex: string) =>
    setStops((prev) => prev.map((stop) => (stop.id === id ? { ...stop, hex } : stop)));

  const addStop = () => {
    if (stops.length >= 4) return;
    const mid = blend[Math.floor(blend.length / 2)] ?? "#888888";
    setStops((prev) => [...prev, { id: nextId++, hex: mid }]);
  };

  const removeStop = (id: number) => {
    if (stops.length <= 2) return;
    setStops((prev) => prev.filter((stop) => stop.id !== id));
  };

  const randomize = () => {
    const count = 2 + Math.floor(Math.random() * 2);
    setStops(
      Array.from({ length: count }, () => ({ id: nextId++, hex: randomHex() })),
    );
    const buf = new Uint32Array(1);
    crypto.getRandomValues(buf);
    setAngle((buf[0] as number) % 360);
  };

  return (
    <div>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
          gap: "0 20px",
          alignItems: "end",
        }}
      >
        <div>
          <label className="yt-label" htmlFor="yt-gg-type">
            {s.type}
          </label>
          <select
            id="yt-gg-type"
            className="yt-select"
            value={type}
            onChange={(e) => setType(e.target.value as "linear" | "radial")}
          >
            <option value="linear">{s.linear}</option>
            <option value="radial">{s.radial}</option>
          </select>
        </div>
        <div>
          <label className="yt-label" htmlFor="yt-gg-angle">
            {s.angle}: {angle}°
          </label>
          <input
            id="yt-gg-angle"
            type="range"
            min={0}
            max={360}
            value={angle}
            disabled={type === "radial"}
            onChange={(e) => setAngle(e.target.valueAsNumber)}
            style={{ width: "100%" }}
          />
        </div>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
          gap: "0 20px",
        }}
      >
        {stops.map((stop, i) => (
          <div key={stop.id}>
            <ColorField
              id={`yt-gg-stop-${stop.id}`}
              label={`${s.stop} ${i + 1}`}
              value={stop.hex}
              onChange={(hex) => updateStop(stop.id, hex)}
            />
            {stops.length > 2 && (
              <button
                type="button"
                className="yt-btn yt-btn-danger"
                onClick={() => removeStop(stop.id)}
                style={{ marginTop: "6px", padding: "4px 10px", fontSize: "0.85rem" }}
              >
                {s.removeStop}
              </button>
            )}
          </div>
        ))}
      </div>

      <p className="yt-label">{s.preview}</p>
      <div
        aria-hidden="true"
        style={{
          height: "140px",
          borderRadius: "var(--yt-radius)",
          border: "1px solid var(--yt-border)",
          background: css,
        }}
      />

      <label className="yt-label" htmlFor="yt-gg-css">
        CSS
      </label>
      <textarea
        id="yt-gg-css"
        className="yt-textarea"
        readOnly
        value={`background: ${css};`}
        style={{ minHeight: "72px", fontFamily: "var(--yt-font-mono)", fontSize: "0.9rem" }}
      />

      <div className="yt-row" style={{ marginTop: "12px" }}>
        <button type="button" className="yt-btn yt-btn-primary" onClick={doCopy}>
          {s.copyCss}
        </button>
        <button
          type="button"
          className="yt-btn"
          onClick={addStop}
          disabled={stops.length >= 4}
        >
          {s.addStop}
        </button>
        <button type="button" className="yt-btn" onClick={randomize}>
          {s.random}
        </button>
        {feedback && (
          <span role="status" style={{ fontSize: "0.9rem" }}>
            {feedback}
          </span>
        )}
      </div>

      {blend.length > 0 && (
        <>
          <p className="yt-label">{s.blend}</p>
          <div style={{ display: "flex", gap: "4px" }}>
            {blend.map((c, i) => (
              <span
                key={`${c}-${i}`}
                title={c}
                style={{
                  flex: 1,
                  height: "28px",
                  borderRadius: "6px",
                  border: "1px solid var(--yt-border)",
                  background: c,
                }}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
