import { useMemo, useRef, useState } from "react";
import type { Locale } from "@yunedia/i18n";
import {
  generatePalette,
  hexToRgb,
  type PaletteKind,
  type Rgb,
} from "@yunedia/core-color";
import ColorField from "./ColorField";
import { copyText } from "../lib/clipboard";
import { PALETTE_EXTRA } from "../lib/i18n-extra";

const STR = {
  en: {
    base: "Base color",
    scheme: "Scheme",
    count: "Colors",
    copied: "Copied",
    copyFailed: "Copy failed",
    copyCss: "Copy as CSS variables",
    copyList: "Copy hex list",
    clickHint: "Click a swatch to copy its hex value.",
    schemes: {
      complementary: "Complementary",
      analogous: "Analogous",
      triadic: "Triadic",
      "split-complementary": "Split complementary",
      tetradic: "Tetradic (square)",
      shades: "Shades",
      tints: "Tints",
    } as Record<PaletteKind, string>,
  },
  ja: {
    base: "ベースカラー",
    scheme: "配色方式",
    count: "色数",
    copied: "コピーしました",
    copyFailed: "コピーに失敗しました",
    copyCss: "CSS変数としてコピー",
    copyList: "HEX一覧をコピー",
    clickHint: "スウォッチをクリックするとHEX値をコピーできます。",
    schemes: {
      complementary: "補色",
      analogous: "類似色",
      triadic: "三色配色",
      "split-complementary": "分裂補色",
      tetradic: "四色配色（正方形）",
      shades: "シェード（暗く）",
      tints: "ティント（明るく）",
    } as Record<PaletteKind, string>,
  },
} as const;

interface StrShape {
  base: string;
  scheme: string;
  count: string;
  copied: string;
  copyFailed: string;
  copyCss: string;
  copyList: string;
  clickHint: string;
  schemes: Record<PaletteKind, string>;
}

const STR_ALL: Partial<Record<Locale, StrShape>> = {
  en: STR.en,
  ja: STR.ja,
  ...(PALETTE_EXTRA as Partial<Record<Locale, StrShape>>),
};

const SCHEMES: PaletteKind[] = [
  "complementary",
  "analogous",
  "triadic",
  "split-complementary",
  "tetradic",
  "shades",
  "tints",
];

/** Schemes whose size is fixed by the hue geometry, so count does not apply. */
const FIXED_COUNT: ReadonlySet<PaletteKind> = new Set([
  "complementary",
  "triadic",
  "split-complementary",
  "tetradic",
]);

export default function PaletteGenerator({ locale }: { locale: Locale }) {
  const s = STR_ALL[locale] ?? STR.en;
  const [baseHex, setBaseHex] = useState("#2563eb");
  const [scheme, setScheme] = useState<PaletteKind>("analogous");
  const [count, setCount] = useState(5);
  const [feedback, setFeedback] = useState<string | null>(null);
  const feedbackTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const base: Rgb = useMemo(
    () => hexToRgb(baseHex) ?? { r: 37, g: 99, b: 235 },
    [baseHex],
  );
  const palette = useMemo(
    () => generatePalette(base, scheme, count),
    [base, scheme, count],
  );

  const showFeedback = (message: string) => {
    setFeedback(message);
    if (feedbackTimer.current) clearTimeout(feedbackTimer.current);
    feedbackTimer.current = setTimeout(() => setFeedback(null), 1600);
  };

  const doCopy = async (text: string, label: string) => {
    const ok = await copyText(text);
    showFeedback(ok ? `${s.copied}: ${label}` : s.copyFailed);
  };

  const cssVariables = `:root {\n${palette.map((c, i) => `  --color-${i + 1}: ${c};`).join("\n")}\n}`;
  const hexList = palette.join("\n");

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
        <ColorField id="yt-pg-base" label={s.base} value={baseHex} onChange={setBaseHex} />
        <div>
          <label className="yt-label" htmlFor="yt-pg-scheme">
            {s.scheme}
          </label>
          <select
            id="yt-pg-scheme"
            className="yt-select"
            value={scheme}
            onChange={(e) => setScheme(e.target.value as PaletteKind)}
          >
            {SCHEMES.map((kind) => (
              <option key={kind} value={kind}>
                {s.schemes[kind]}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="yt-label" htmlFor="yt-pg-count">
            {s.count}
          </label>
          <select
            id="yt-pg-count"
            className="yt-select"
            value={count}
            disabled={FIXED_COUNT.has(scheme)}
            onChange={(e) => setCount(Number(e.target.value))}
          >
            {[3, 4, 5, 6, 7, 8].map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
        </div>
      </div>

      <p className="yt-muted" style={{ margin: "14px 0 8px", fontSize: "0.9rem" }}>
        {s.clickHint}
      </p>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(110px, 1fr))",
          gap: "10px",
        }}
      >
        {palette.map((c, i) => (
          <button
            key={`${c}-${i}`}
            type="button"
            onClick={() => doCopy(c, c)}
            title={c}
            style={{
              border: "1px solid var(--yt-border)",
              borderRadius: "var(--yt-radius)",
              padding: 0,
              overflow: "hidden",
              cursor: "pointer",
              background: "var(--yt-surface)",
              textAlign: "center",
            }}
          >
            <span style={{ display: "block", height: "64px", background: c }} />
            <span
              style={{
                display: "block",
                padding: "6px 4px",
                fontFamily: "var(--yt-font-mono)",
                fontSize: "0.85rem",
                color: "var(--yt-text)",
              }}
            >
              {c}
            </span>
          </button>
        ))}
      </div>

      <div className="yt-row" style={{ marginTop: "16px" }}>
        <button type="button" className="yt-btn" onClick={() => doCopy(cssVariables, "CSS")}>
          {s.copyCss}
        </button>
        <button type="button" className="yt-btn" onClick={() => doCopy(hexList, "HEX")}>
          {s.copyList}
        </button>
        {feedback && (
          <span role="status" style={{ fontSize: "0.9rem" }}>
            {feedback}
          </span>
        )}
      </div>

      <label className="yt-label" htmlFor="yt-pg-css-out">
        CSS
      </label>
      <textarea
        id="yt-pg-css-out"
        className="yt-textarea"
        readOnly
        value={cssVariables}
        style={{ minHeight: "120px", fontFamily: "var(--yt-font-mono)", fontSize: "0.9rem" }}
      />
    </div>
  );
}
