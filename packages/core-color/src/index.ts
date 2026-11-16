/** Color math: parsing, conversion, WCAG contrast, palette generation. */

export interface Rgb {
  r: number;
  g: number;
  b: number;
  a?: number;
}
export interface Hsl {
  h: number;
  s: number;
  l: number;
  a?: number;
}
export interface Hsv {
  h: number;
  s: number;
  v: number;
  a?: number;
}

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));
const round2 = (v: number) => Math.round(v * 100) / 100;

export function hexToRgb(hex: string): Rgb | null {
  const m = /^#?([0-9a-fA-F]{3,4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/.exec(hex.trim());
  if (!m) return null;
  let h = m[1] as string;
  if (h.length === 3 || h.length === 4) {
    h = h
      .split("")
      .map((c) => c + c)
      .join("");
  }
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  const a = h.length === 8 ? round2(parseInt(h.slice(6, 8), 16) / 255) : undefined;
  return a === undefined ? { r, g, b } : { r, g, b, a };
}

export function rgbToHex({ r, g, b, a }: Rgb): string {
  const p = (v: number) => clamp(Math.round(v), 0, 255).toString(16).padStart(2, "0");
  const base = `#${p(r)}${p(g)}${p(b)}`;
  return a === undefined || a >= 1 ? base : base + p(a * 255);
}

export function rgbToHsl({ r, g, b, a }: Rgb): Hsl {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;
  let h = 0;
  let s = 0;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    if (max === rn) h = ((gn - bn) / d + (gn < bn ? 6 : 0)) * 60;
    else if (max === gn) h = ((bn - rn) / d + 2) * 60;
    else h = ((rn - gn) / d + 4) * 60;
  }
  const out: Hsl = { h: round2(h), s: round2(s * 100), l: round2(l * 100) };
  return a === undefined ? out : { ...out, a };
}

export function hslToRgb({ h, s, l, a }: Hsl): Rgb {
  const hn = ((h % 360) + 360) % 360;
  const sn = clamp(s, 0, 100) / 100;
  const ln = clamp(l, 0, 100) / 100;
  const c = (1 - Math.abs(2 * ln - 1)) * sn;
  const x = c * (1 - Math.abs(((hn / 60) % 2) - 1));
  const m = ln - c / 2;
  let rp: number;
  let gp: number;
  let bp: number;
  if (hn < 60) [rp, gp, bp] = [c, x, 0];
  else if (hn < 120) [rp, gp, bp] = [x, c, 0];
  else if (hn < 180) [rp, gp, bp] = [0, c, x];
  else if (hn < 240) [rp, gp, bp] = [0, x, c];
  else if (hn < 300) [rp, gp, bp] = [x, 0, c];
  else [rp, gp, bp] = [c, 0, x];
  const out: Rgb = {
    r: Math.round((rp + m) * 255),
    g: Math.round((gp + m) * 255),
    b: Math.round((bp + m) * 255),
  };
  return a === undefined ? out : { ...out, a };
}

export function rgbToHsv({ r, g, b, a }: Rgb): Hsv {
  const hsl = rgbToHsl({ r, g, b });
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const s = max === 0 ? 0 : ((max - min) / max) * 100;
  const out: Hsv = { h: hsl.h, s: round2(s), v: round2(max * 100) };
  return a === undefined ? out : { ...out, a };
}

export function hsvToRgb({ h, s, v, a }: Hsv): Rgb {
  const hn = ((h % 360) + 360) % 360;
  const sn = clamp(s, 0, 100) / 100;
  const vn = clamp(v, 0, 100) / 100;
  const c = vn * sn;
  const x = c * (1 - Math.abs(((hn / 60) % 2) - 1));
  const m = vn - c;
  let rp: number;
  let gp: number;
  let bp: number;
  if (hn < 60) [rp, gp, bp] = [c, x, 0];
  else if (hn < 120) [rp, gp, bp] = [x, c, 0];
  else if (hn < 180) [rp, gp, bp] = [0, c, x];
  else if (hn < 240) [rp, gp, bp] = [0, x, c];
  else if (hn < 300) [rp, gp, bp] = [x, 0, c];
  else [rp, gp, bp] = [c, 0, x];
  const out: Rgb = {
    r: Math.round((rp + m) * 255),
    g: Math.round((gp + m) * 255),
    b: Math.round((bp + m) * 255),
  };
  return a === undefined ? out : { ...out, a };
}

/** Parses #hex, rgb()/rgba(), hsl()/hsla() and a small set of named colors. */
export function parseColor(input: string): Rgb | null {
  const text = input.trim().toLowerCase();
  const fromHex = hexToRgb(text);
  if (fromHex) return fromHex;
  const rgb = /^rgba?\(\s*(\d+(?:\.\d+)?)\s*,\s*(\d+(?:\.\d+)?)\s*,\s*(\d+(?:\.\d+)?)\s*(?:,\s*(\d+(?:\.\d+)?)\s*)?\)$/.exec(text);
  if (rgb) {
    const out: Rgb = { r: Number(rgb[1]), g: Number(rgb[2]), b: Number(rgb[3]) };
    return rgb[4] === undefined ? out : { ...out, a: Number(rgb[4]) };
  }
  const hsl = /^hsla?\(\s*(-?\d+(?:\.\d+)?)(?:deg)?\s*,\s*(\d+(?:\.\d+)?)%\s*,\s*(\d+(?:\.\d+)?)%\s*(?:,\s*(\d+(?:\.\d+)?)\s*)?\)$/.exec(text);
  if (hsl) {
    const parsed: Hsl = { h: Number(hsl[1]), s: Number(hsl[2]), l: Number(hsl[3]) };
    if (hsl[4] !== undefined) parsed.a = Number(hsl[4]);
    return hslToRgb(parsed);
  }
  const named: Record<string, string> = {
    black: "#000000", white: "#ffffff", red: "#ff0000", green: "#008000",
    blue: "#0000ff", yellow: "#ffff00", cyan: "#00ffff", magenta: "#ff00ff",
    gray: "#808080", grey: "#808080", orange: "#ffa500", purple: "#800080",
    pink: "#ffc0cb", brown: "#a52a2a", lime: "#00ff00", navy: "#000080",
    teal: "#008080", olive: "#808000", maroon: "#800000", silver: "#c0c0c0",
  };
  const hex = named[text];
  return hex ? hexToRgb(hex) : null;
}

export function formatRgb({ r, g, b, a }: Rgb): string {
  return a === undefined || a >= 1
    ? `rgb(${Math.round(r)}, ${Math.round(g)}, ${Math.round(b)})`
    : `rgba(${Math.round(r)}, ${Math.round(g)}, ${Math.round(b)}, ${round2(a)})`;
}

export function formatHsl({ h, s, l, a }: Hsl): string {
  return a === undefined || a >= 1
    ? `hsl(${round2(h)}, ${round2(s)}%, ${round2(l)}%)`
    : `hsla(${round2(h)}, ${round2(s)}%, ${round2(l)}%, ${round2(a)})`;
}

/** WCAG relative luminance. */
export function relativeLuminance({ r, g, b }: Rgb): number {
  const f = (v: number) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
}

export function contrastRatio(a: Rgb, b: Rgb): number {
  const la = relativeLuminance(a);
  const lb = relativeLuminance(b);
  const hi = Math.max(la, lb);
  const lo = Math.min(la, lb);
  return round2((hi + 0.05) / (lo + 0.05));
}

export interface WcagResult {
  ratio: number;
  aaNormal: boolean;
  aaLarge: boolean;
  aaaNormal: boolean;
  aaaLarge: boolean;
}

export function wcagCheck(foreground: Rgb, background: Rgb): WcagResult {
  const ratio = contrastRatio(foreground, background);
  return {
    ratio,
    aaNormal: ratio >= 4.5,
    aaLarge: ratio >= 3,
    aaaNormal: ratio >= 7,
    aaaLarge: ratio >= 4.5,
  };
}

export type PaletteKind =
  | "complementary"
  | "analogous"
  | "triadic"
  | "split-complementary"
  | "tetradic"
  | "shades"
  | "tints";

/** Generates hex palettes from a base color. */
export function generatePalette(base: Rgb, kind: PaletteKind, count = 5): string[] {
  const hsl = rgbToHsl(base);
  const hex = (h: number, s: number, l: number) => rgbToHex(hslToRgb({ h, s, l }));
  switch (kind) {
    case "complementary":
      return [rgbToHex(base), hex(hsl.h + 180, hsl.s, hsl.l)];
    case "analogous":
      return [-40, -20, 0, 20, 40].slice(0, count).map((d) => hex(hsl.h + d, hsl.s, hsl.l));
    case "triadic":
      return [0, 120, 240].map((d) => hex(hsl.h + d, hsl.s, hsl.l));
    case "split-complementary":
      return [0, 150, 210].map((d) => hex(hsl.h + d, hsl.s, hsl.l));
    case "tetradic":
      return [0, 90, 180, 270].map((d) => hex(hsl.h + d, hsl.s, hsl.l));
    case "shades":
      return Array.from({ length: count }, (_, i) =>
        hex(hsl.h, hsl.s, clamp(hsl.l * (1 - (i + 1) / (count + 1)) + 4, 2, 96)),
      );
    case "tints":
      return Array.from({ length: count }, (_, i) =>
        hex(hsl.h, hsl.s, clamp(hsl.l + (100 - hsl.l) * ((i + 1) / (count + 1)), 2, 98)),
      );
  }
}

/** Interpolates `stops` hex colors evenly between two colors. */
export function gradientStops(from: Rgb, to: Rgb, stops: number): string[] {
  if (stops < 2) return [rgbToHex(from)];
  return Array.from({ length: stops }, (_, i) => {
    const t = i / (stops - 1);
    return rgbToHex({
      r: from.r + (to.r - from.r) * t,
      g: from.g + (to.g - from.g) * t,
      b: from.b + (to.b - from.b) * t,
    });
  });
}

export function cssGradient(from: string, to: string, angleDeg: number): string {
  return `linear-gradient(${angleDeg}deg, ${from}, ${to})`;
}
