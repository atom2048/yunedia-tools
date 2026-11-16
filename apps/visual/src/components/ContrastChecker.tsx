import { useMemo, useState } from "react";
import type { Locale } from "@yunedia/i18n";
import {
  contrastRatio,
  hexToRgb,
  hslToRgb,
  relativeLuminance,
  rgbToHex,
  rgbToHsl,
  wcagCheck,
  type Rgb,
} from "@yunedia/core-color";
import ColorField from "./ColorField";
import { CONTRAST_EXTRA } from "../lib/i18n-extra";

const STR = {
  en: {
    foreground: "Text color (foreground)",
    background: "Background color",
    swap: "Swap colors",
    ratio: "Contrast ratio",
    preview: "Preview",
    sampleNormal: "Normal text: the quick brown fox jumps over the lazy dog.",
    sampleLarge: "Large text sample",
    level: "Level",
    required: "Required ratio",
    result: "Result",
    pass: "Pass",
    fail: "Fail",
    aaNormal: "AA · normal text",
    aaLarge: "AA · large text",
    aaaNormal: "AAA · normal text",
    aaaLarge: "AAA · large text",
    adjust: "Adjust text color to pass AA",
    adjusted: (hex: string, ratio: number) =>
      `Adjusted the text color to ${hex}, which reaches ${ratio}:1 against this background.`,
    alreadyPassing: (ratio: number) =>
      `The current pair already passes AA for normal text at ${ratio}:1.`,
    impossible:
      "No lightness adjustment of the text color reaches 4.5:1 against this background. Try changing the hue or the background color instead.",
    luminance: "Relative luminance",
  },
  ja: {
    foreground: "文字色（前景）",
    background: "背景色",
    swap: "色を入れ替える",
    ratio: "コントラスト比",
    preview: "プレビュー",
    sampleNormal: "通常テキスト：吾輩は猫である。名前はまだ無い。",
    sampleLarge: "大きなテキストの見本",
    level: "基準",
    required: "必要な比",
    result: "結果",
    pass: "合格",
    fail: "不合格",
    aaNormal: "AA・通常テキスト",
    aaLarge: "AA・大きなテキスト",
    aaaNormal: "AAA・通常テキスト",
    aaaLarge: "AAA・大きなテキスト",
    adjust: "文字色を調整してAAに合格させる",
    adjusted: (hex: string, ratio: number) =>
      `文字色を ${hex} に調整しました。この背景に対して ${ratio}:1 を達成します。`,
    alreadyPassing: (ratio: number) =>
      `現在の組み合わせは通常テキストのAAをすでに満たしています（${ratio}:1）。`,
    impossible:
      "文字色の明度調整だけでは、この背景に対して 4.5:1 に到達できません。色相か背景色の変更を試してください。",
    luminance: "相対輝度",
  },
} as const;

interface StrShape {
  foreground: string;
  background: string;
  swap: string;
  ratio: string;
  preview: string;
  sampleNormal: string;
  sampleLarge: string;
  level: string;
  required: string;
  result: string;
  pass: string;
  fail: string;
  aaNormal: string;
  aaLarge: string;
  aaaNormal: string;
  aaaLarge: string;
  adjust: string;
  adjusted: (hex: string, ratio: number) => string;
  alreadyPassing: (ratio: number) => string;
  impossible: string;
  luminance: string;
}

const STR_ALL: Partial<Record<Locale, StrShape>> = {
  en: STR.en,
  ja: STR.ja,
  ...(CONTRAST_EXTRA as Partial<Record<Locale, StrShape>>),
};

const AA_TARGET = 4.5;

/**
 * Finds the closest lightness step of `fg` (in HSL space, hue and
 * saturation unchanged) whose contrast against `bg` reaches AA_TARGET.
 * Searches both directions and keeps the one with fewer steps.
 */
function adjustToPass(fg: Rgb, bg: Rgb): { rgb: Rgb; ratio: number } | null {
  const hsl = rgbToHsl(fg);
  const passes = (l: number) => contrastRatio(hslToRgb({ h: hsl.h, s: hsl.s, l }), bg) >= AA_TARGET;
  let downSteps = -1;
  for (let l = Math.floor(hsl.l); l >= 0; l--) {
    if (passes(l)) {
      downSteps = Math.round(hsl.l) - l;
      break;
    }
  }
  let upSteps = -1;
  for (let l = Math.ceil(hsl.l); l <= 100; l++) {
    if (passes(l)) {
      upSteps = l - Math.round(hsl.l);
      break;
    }
  }
  if (downSteps === -1 && upSteps === -1) return null;
  const goDown = upSteps === -1 || (downSteps !== -1 && downSteps <= upSteps);
  const targetL = goDown ? Math.round(hsl.l) - downSteps : Math.round(hsl.l) + upSteps;
  const rgb = hslToRgb({ h: hsl.h, s: hsl.s, l: Math.min(100, Math.max(0, targetL)) });
  return { rgb, ratio: contrastRatio(rgb, bg) };
}

export default function ContrastChecker({ locale }: { locale: Locale }) {
  const s = STR_ALL[locale] ?? STR.en;
  const [fgHex, setFgHex] = useState("#1f2937");
  const [bgHex, setBgHex] = useState("#ffffff");
  const [message, setMessage] = useState<string | null>(null);

  const fg: Rgb = useMemo(() => hexToRgb(fgHex) ?? { r: 0, g: 0, b: 0 }, [fgHex]);
  const bg: Rgb = useMemo(() => hexToRgb(bgHex) ?? { r: 255, g: 255, b: 255 }, [bgHex]);
  const check = useMemo(() => wcagCheck(fg, bg), [fg, bg]);

  const rows = [
    { label: s.aaNormal, required: "4.5:1", ok: check.aaNormal },
    { label: s.aaLarge, required: "3:1", ok: check.aaLarge },
    { label: s.aaaNormal, required: "7:1", ok: check.aaaNormal },
    { label: s.aaaLarge, required: "4.5:1", ok: check.aaaLarge },
  ];

  const badge = (ok: boolean) => (
    <span
      style={{
        display: "inline-block",
        padding: "1px 10px",
        borderRadius: "999px",
        fontSize: "0.82rem",
        fontWeight: 600,
        color: "#fff",
        background: ok ? "var(--yt-success)" : "var(--yt-danger)",
      }}
    >
      {ok ? s.pass : s.fail}
    </span>
  );

  const handleAdjust = () => {
    if (check.aaNormal) {
      setMessage(s.alreadyPassing(check.ratio));
      return;
    }
    const result = adjustToPass(fg, bg);
    if (!result) {
      setMessage(s.impossible);
      return;
    }
    const newHex = rgbToHex(result.rgb);
    setFgHex(newHex);
    setMessage(s.adjusted(newHex, result.ratio));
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
        <ColorField
          id="yt-cc-fg"
          label={s.foreground}
          value={fgHex}
          onChange={(hex) => {
            setFgHex(hex);
            setMessage(null);
          }}
        />
        <ColorField
          id="yt-cc-bg"
          label={s.background}
          value={bgHex}
          onChange={(hex) => {
            setBgHex(hex);
            setMessage(null);
          }}
        />
        <div style={{ paddingBottom: "2px" }}>
          <button
            type="button"
            className="yt-btn"
            onClick={() => {
              setFgHex(bgHex);
              setBgHex(fgHex);
              setMessage(null);
            }}
          >
            ⇄ {s.swap}
          </button>
        </div>
      </div>

      <p className="yt-label">{s.ratio}</p>
      <p className="yt-big-display">{check.ratio}:1</p>
      <p className="yt-muted" style={{ margin: 0, fontSize: "0.9rem" }}>
        {s.luminance}: {fgHex} = {relativeLuminance(fg).toFixed(4)} · {bgHex} ={" "}
        {relativeLuminance(bg).toFixed(4)}
      </p>

      <p className="yt-label">{s.preview}</p>
      <div
        style={{
          border: "1px solid var(--yt-border)",
          borderRadius: "var(--yt-radius)",
          background: bgHex,
          color: fgHex,
          padding: "16px",
        }}
      >
        <p style={{ margin: "0 0 8px", fontSize: "1rem" }}>{s.sampleNormal}</p>
        <p style={{ margin: 0, fontSize: "1.5rem", fontWeight: 700 }}>{s.sampleLarge}</p>
      </div>

      <table className="yt-table" style={{ marginTop: "16px" }}>
        <thead>
          <tr>
            <th>{s.level}</th>
            <th>{s.required}</th>
            <th>{s.result}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.label}>
              <td>{row.label}</td>
              <td>{row.required}</td>
              <td>{badge(row.ok)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="yt-row" style={{ marginTop: "16px" }}>
        <button type="button" className="yt-btn yt-btn-primary" onClick={handleAdjust}>
          {s.adjust}
        </button>
        {message && (
          <span role="status" style={{ fontSize: "0.9rem" }}>
            {message}
          </span>
        )}
      </div>
    </div>
  );
}
