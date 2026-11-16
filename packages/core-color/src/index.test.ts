import { describe, expect, it } from "vitest";
import {
  contrastRatio,
  generatePalette,
  gradientStops,
  hexToRgb,
  hslToRgb,
  hsvToRgb,
  parseColor,
  rgbToHex,
  rgbToHsl,
  rgbToHsv,
  wcagCheck,
} from "./index.js";

describe("hex conversion", () => {
  it("round-trips 6-digit hex", () => {
    expect(hexToRgb("#ff8000")).toEqual({ r: 255, g: 128, b: 0 });
    expect(rgbToHex({ r: 255, g: 128, b: 0 })).toBe("#ff8000");
  });
  it("expands shorthand and alpha", () => {
    expect(hexToRgb("#f80")).toEqual({ r: 255, g: 136, b: 0 });
    expect(hexToRgb("#ff800080")?.a).toBeCloseTo(0.5, 1);
  });
  it("rejects invalid hex", () => {
    expect(hexToRgb("#zzzzzz")).toBeNull();
  });
});

describe("hsl/hsv conversion", () => {
  it("red converts correctly", () => {
    expect(rgbToHsl({ r: 255, g: 0, b: 0 })).toEqual({ h: 0, s: 100, l: 50 });
    expect(hslToRgb({ h: 0, s: 100, l: 50 })).toEqual({ r: 255, g: 0, b: 0 });
    expect(rgbToHsv({ r: 255, g: 0, b: 0 })).toEqual({ h: 0, s: 100, v: 100 });
    expect(hsvToRgb({ h: 240, s: 100, v: 100 })).toEqual({ r: 0, g: 0, b: 255 });
  });
  it("wraps hue", () => {
    expect(hslToRgb({ h: 480, s: 100, l: 50 })).toEqual({ r: 0, g: 255, b: 0 });
  });
});

describe("parseColor", () => {
  it("parses functional notation and names", () => {
    expect(parseColor("rgb(10, 20, 30)")).toEqual({ r: 10, g: 20, b: 30 });
    expect(parseColor("hsl(240, 100%, 50%)")).toEqual({ r: 0, g: 0, b: 255 });
    expect(parseColor("teal")).toEqual({ r: 0, g: 128, b: 128 });
    expect(parseColor("not-a-color")).toBeNull();
  });
});

describe("wcag", () => {
  it("black on white is 21:1 and passes everything", () => {
    const black = { r: 0, g: 0, b: 0 };
    const white = { r: 255, g: 255, b: 255 };
    expect(contrastRatio(black, white)).toBe(21);
    const res = wcagCheck(black, white);
    expect(res.aaNormal && res.aaaNormal).toBe(true);
  });
  it("same color is 1:1 and fails", () => {
    const c = { r: 120, g: 120, b: 120 };
    expect(contrastRatio(c, c)).toBe(1);
    expect(wcagCheck(c, c).aaNormal).toBe(false);
  });
});

describe("palettes and gradients", () => {
  it("complementary of red is cyan", () => {
    expect(generatePalette({ r: 255, g: 0, b: 0 }, "complementary")).toEqual(["#ff0000", "#00ffff"]);
  });
  it("triadic has 3 colors, shades darken monotonically", () => {
    expect(generatePalette({ r: 60, g: 120, b: 200 }, "triadic")).toHaveLength(3);
    const shades = generatePalette({ r: 200, g: 200, b: 200 }, "shades");
    const ls = shades.map((hex) => rgbToHsl(hexToRgb(hex) as { r: number; g: number; b: number }).l);
    expect(ls.every((v, i) => i === 0 || v < (ls[i - 1] as number))).toBe(true);
  });
  it("gradient endpoints match", () => {
    const stops = gradientStops({ r: 0, g: 0, b: 0 }, { r: 255, g: 255, b: 255 }, 3);
    expect(stops[0]).toBe("#000000");
    expect(stops[2]).toBe("#ffffff");
    expect(stops[1]).toBe("#808080");
  });
});
