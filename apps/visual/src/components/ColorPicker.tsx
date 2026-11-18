import { useEffect, useMemo, useRef, useState } from "react";
import type { Locale } from "@yunedia/i18n";
import { Button, Input } from "@yunedia/ui/react";
import {
  formatHsl,
  formatRgb,
  hexToRgb,
  hslToRgb,
  hsvToRgb,
  parseColor,
  rgbToHex,
  rgbToHsl,
  rgbToHsv,
  type Rgb,
} from "@yunedia/core-color";
import { copyText } from "../lib/clipboard";
import { COLOR_PICKER_EXTRA } from "../lib/i18n-extra";

const STORAGE_KEY = "yt-recent-colors";
const MAX_RECENTS = 12;

const STR = {
  en: {
    preview: "Preview",
    hex: "HEX",
    rgb: "RGB",
    hsl: "HSL",
    hsv: "HSV",
    freeText: "Any CSS color",
    freeTextHint: "Try #3b82f6, rgb(59, 130, 246), hsl(217, 91%, 60%) or a name like teal.",
    invalidColor: "That color could not be parsed.",
    copyHex: "Copy HEX",
    copyRgb: "Copy RGB",
    copyHsl: "Copy HSL",
    copied: "Copied",
    copyFailed: "Copy failed",
    recents: "Recent colors",
    saveCurrent: "Save current color",
    clearRecents: "Clear",
    noRecents: "No saved colors yet. Save the current color or copy a value to start the list.",
    red: "R",
    green: "G",
    blue: "B",
    hue: "H",
    saturation: "S",
    lightness: "L",
    value: "V",
  },
  ja: {
    preview: "プレビュー",
    hex: "HEX",
    rgb: "RGB",
    hsl: "HSL",
    hsv: "HSV",
    freeText: "CSSカラーを自由入力",
    freeTextHint: "#3b82f6、rgb(59, 130, 246)、hsl(217, 91%, 60%)、teal のような色名が使える。",
    invalidColor: "その色は解釈できませんでした。",
    copyHex: "HEXをコピー",
    copyRgb: "RGBをコピー",
    copyHsl: "HSLをコピー",
    copied: "コピーしました",
    copyFailed: "コピーに失敗しました",
    recents: "最近使った色",
    saveCurrent: "現在の色を保存",
    clearRecents: "クリア",
    noRecents: "保存された色はまだありません。現在の色を保存するか、値をコピーすると一覧が始まります。",
    red: "R",
    green: "G",
    blue: "B",
    hue: "H",
    saturation: "S",
    lightness: "L",
    value: "V",
  },
} as const;

type StrShape = Record<keyof (typeof STR)["en"], string>;

const STR_ALL: Partial<Record<Locale, StrShape>> = {
  en: STR.en,
  ja: STR.ja,
  ...(COLOR_PICKER_EXTRA as Partial<Record<Locale, StrShape>>),
};

const clamp255 = (v: number) => Math.min(255, Math.max(0, Math.round(v)));
const clamp100 = (v: number) => Math.min(100, Math.max(0, v));
const clamp360 = (v: number) => Math.min(360, Math.max(0, v));

export default function ColorPicker({ locale }: { locale: Locale }) {
  const s = STR_ALL[locale] ?? STR.en;
  const [rgb, setRgb] = useState<Rgb>({ r: 37, g: 99, b: 235 });
  const [hexText, setHexText] = useState("#2563eb");
  const [hexInvalid, setHexInvalid] = useState(false);
  const [hexFocused, setHexFocused] = useState(false);
  const [freeText, setFreeText] = useState("");
  const [freeInvalid, setFreeInvalid] = useState(false);
  const [recents, setRecents] = useState<string[]>([]);
  const [feedback, setFeedback] = useState<string | null>(null);
  const feedbackTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const hex = useMemo(() => rgbToHex(rgb), [rgb]);
  const hsl = useMemo(() => rgbToHsl(rgb), [rgb]);
  const hsv = useMemo(() => rgbToHsv(rgb), [rgb]);

  // Do not overwrite the hex text while the user is typing in it: a valid
  // partial value normalizes to a different string and would corrupt input.
  useEffect(() => {
    if (!hexFocused) {
      setHexText(hex);
      setHexInvalid(false);
    }
  }, [hex, hexFocused]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed: unknown = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          setRecents(parsed.filter((x): x is string => typeof x === "string").slice(0, MAX_RECENTS));
        }
      }
    } catch {
      // Storage unavailable: recents simply stay empty for this session.
    }
  }, []);

  const showFeedback = (message: string) => {
    setFeedback(message);
    if (feedbackTimer.current) clearTimeout(feedbackTimer.current);
    feedbackTimer.current = setTimeout(() => setFeedback(null), 1600);
  };

  const persistRecents = (next: string[]) => {
    setRecents(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore: the in-memory list still works for this session.
    }
  };

  const addRecent = (value: string) => {
    persistRecents([value, ...recents.filter((c) => c !== value)].slice(0, MAX_RECENTS));
  };

  const doCopy = async (text: string, label: string) => {
    const ok = await copyText(text);
    showFeedback(ok ? `${s.copied}: ${label}` : s.copyFailed);
    if (ok) addRecent(hex);
  };

  const commitHexText = (raw: string) => {
    setHexText(raw);
    const parsed = hexToRgb(raw);
    if (parsed) {
      setHexInvalid(false);
      setRgb({ r: parsed.r, g: parsed.g, b: parsed.b });
    } else {
      setHexInvalid(raw.trim() !== "");
    }
  };

  const commitFreeText = (raw: string) => {
    setFreeText(raw);
    if (raw.trim() === "") {
      setFreeInvalid(false);
      return;
    }
    const parsed = parseColor(raw);
    if (parsed) {
      setFreeInvalid(false);
      setRgb({ r: parsed.r, g: parsed.g, b: parsed.b });
    } else {
      setFreeInvalid(true);
    }
  };

  const setChannel = (channel: "r" | "g" | "b", v: number) => {
    if (Number.isNaN(v)) return;
    setRgb((prev) => ({ ...prev, [channel]: clamp255(v) }));
  };

  const setHsl = (patch: Partial<{ h: number; s: number; l: number }>) => {
    const next = {
      h: clamp360(patch.h ?? hsl.h),
      s: clamp100(patch.s ?? hsl.s),
      l: clamp100(patch.l ?? hsl.l),
    };
    const converted = hslToRgb(next);
    setRgb({ r: converted.r, g: converted.g, b: converted.b });
  };

  const setHsv = (patch: Partial<{ h: number; s: number; v: number }>) => {
    const next = {
      h: clamp360(patch.h ?? hsv.h),
      s: clamp100(patch.s ?? hsv.s),
      v: clamp100(patch.v ?? hsv.v),
    };
    const converted = hsvToRgb(next);
    setRgb({ r: converted.r, g: converted.g, b: converted.b });
  };

  const numberField = (
    id: string,
    label: string,
    value: number,
    max: number,
    onChange: (v: number) => void,
  ) => (
    <Input
      id={id}
      label={label}
      type="number"
      min={0}
      max={max}
      step={1}
      value={Math.round(value)}
      onChange={(e) => onChange(e.target.valueAsNumber)}
    />
  );

  return (
    <div>
      <p className="yt-label">{s.preview}</p>
      <div
        aria-hidden="true"
        style={{
          height: "120px",
          borderRadius: "var(--yt-radius)",
          border: "1px solid var(--yt-border)",
          background: hex,
        }}
      />
      <p style={{ fontFamily: "var(--yt-font-mono)", fontSize: "1.1rem", margin: "8px 0 0" }}>
        {hex} · {formatRgb(rgb)} · {formatHsl(hsl)}
      </p>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
          gap: "0 20px",
        }}
      >
        <div>
          <label className="yt-label" htmlFor="yt-cp-native">
            {s.preview}
          </label>
          <div className="yt-row" style={{ flexWrap: "nowrap" }}>
            <input
              id="yt-cp-native"
              type="color"
              value={hex}
              onChange={(e) => {
                const parsed = hexToRgb(e.target.value);
                if (parsed) setRgb({ r: parsed.r, g: parsed.g, b: parsed.b });
              }}
              style={{
                width: "52px",
                /* UI-5: measured 52x42 — 2px under the target floor. */
                height: "44px",
                padding: "2px",
                border: "1px solid var(--yt-border)",
                borderRadius: "8px",
                background: "var(--yt-surface)",
                cursor: "pointer",
                flexShrink: 0,
              }}
            />
            <div style={{ flex: 1 }}>
              <input
                className="yt-input"
                type="text"
                value={hexText}
                spellCheck={false}
                autoComplete="off"
                aria-label={s.hex}
                onChange={(e) => commitHexText(e.target.value)}
                onFocus={() => setHexFocused(true)}
                onBlur={() => {
                  setHexFocused(false);
                  setHexText(hex);
                  setHexInvalid(false);
                }}
                style={{ fontFamily: "var(--yt-font-mono)" }}
              />
            </div>
          </div>
          {hexInvalid && (
            <p className="yt-error" role="alert" style={{ margin: "4px 0 0", fontSize: "0.85rem" }}>
              {s.invalidColor}
            </p>
          )}
        </div>

        <div>
          <Input
            id="yt-cp-free"
            label={s.freeText}
            type="text"
            value={freeText}
            spellCheck={false}
            autoComplete="off"
            placeholder="rgb(59, 130, 246)"
            hint={freeInvalid ? undefined : s.freeTextHint}
            error={freeInvalid ? s.invalidColor : undefined}
            onChange={(e) => commitFreeText(e.target.value)}
            style={{ fontFamily: "var(--yt-font-mono)" }}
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
        <fieldset style={{ border: "none", padding: 0, margin: 0 }}>
          <legend className="yt-label">{s.rgb}</legend>
          <div className="yt-row" style={{ flexWrap: "nowrap" }}>
            {numberField("yt-cp-r", s.red, rgb.r, 255, (v) => setChannel("r", v))}
            {numberField("yt-cp-g", s.green, rgb.g, 255, (v) => setChannel("g", v))}
            {numberField("yt-cp-b", s.blue, rgb.b, 255, (v) => setChannel("b", v))}
          </div>
        </fieldset>

        <fieldset style={{ border: "none", padding: 0, margin: 0 }}>
          <legend className="yt-label">{s.hsv}</legend>
          <div className="yt-row" style={{ flexWrap: "nowrap" }}>
            {numberField("yt-cp-hsv-h", s.hue, hsv.h, 360, (v) => setHsv({ h: v }))}
            {numberField("yt-cp-hsv-s", s.saturation, hsv.s, 100, (v) => setHsv({ s: v }))}
            {numberField("yt-cp-hsv-v", s.value, hsv.v, 100, (v) => setHsv({ v: v }))}
          </div>
        </fieldset>
      </div>

      {/* UI-5: minWidth 0 on the fieldset is load-bearing — a
          fieldset's UA min-width is min-content, which held this
          fieldset at 303px on a 320px viewport (22px overflow)
          no matter how far the row inside shrank. Together with
          the slider's minWidth 0 the row now fits (measured). */}
      <fieldset style={{ border: "none", padding: 0, margin: 0, minWidth: 0 }}>
        <legend className="yt-label">{s.hsl}</legend>
        {(
          [
            { key: "h", label: s.hue, max: 360, value: hsl.h },
            { key: "s", label: s.saturation, max: 100, value: hsl.s },
            { key: "l", label: s.lightness, max: 100, value: hsl.l },
          ] as const
        ).map((row) => (
          <div key={row.key} className="yt-row" style={{ flexWrap: "nowrap", marginTop: "6px" }}>
            <span style={{ width: "70px", fontSize: "0.9rem" }}>{row.label}</span>
            <input
              type="range"
              min={0}
              max={row.max}
              value={Math.round(row.value)}
              aria-label={row.label}
              onChange={(e) => setHsl({ [row.key]: e.target.valueAsNumber })}
              /* UI-5: minWidth 0 lets the slider shrink below its
                 intrinsic ~129px floor; with the 70px label and
                 84px number field fixed, that floor alone pushed
                 the row 22px past a 320px viewport. */
              style={{ flex: 1, minWidth: 0 }}
            />
            <input
              className="yt-input"
              type="number"
              min={0}
              max={row.max}
              value={Math.round(row.value)}
              aria-label={row.label}
              onChange={(e) => setHsl({ [row.key]: e.target.valueAsNumber })}
              style={{ width: "84px" }}
            />
          </div>
        ))}
      </fieldset>

      <div className="yt-row" style={{ marginTop: "16px" }}>
        <Button onClick={() => doCopy(hex, "HEX")}>
          {s.copyHex}
        </Button>
        <Button onClick={() => doCopy(formatRgb(rgb), "RGB")}>
          {s.copyRgb}
        </Button>
        <Button onClick={() => doCopy(formatHsl(hsl), "HSL")}>
          {s.copyHsl}
        </Button>
        <Button variant="primary" onClick={() => addRecent(hex)}>
          {s.saveCurrent}
        </Button>
        {feedback && (
          <span role="status" style={{ fontSize: "0.9rem" }}>
            {feedback}
          </span>
        )}
      </div>

      <p className="yt-label">{s.recents}</p>
      {recents.length === 0 ? (
        <p className="yt-muted" style={{ margin: 0 }}>
          {s.noRecents}
        </p>
      ) : (
        <div className="yt-row">
          {recents.map((c) => (
            <button
              key={c}
              type="button"
              title={c}
              aria-label={c}
              onClick={() => {
                const parsed = hexToRgb(c);
                if (parsed) setRgb({ r: parsed.r, g: parsed.g, b: parsed.b });
              }}
              style={{
                width: "36px",
                height: "36px",
                borderRadius: "8px",
                border: "1px solid var(--yt-border)",
                background: c,
                cursor: "pointer",
                padding: 0,
              }}
            />
          ))}
          <Button onClick={() => persistRecents([])}>
            {s.clearRecents}
          </Button>
        </div>
      )}
    </div>
  );
}
