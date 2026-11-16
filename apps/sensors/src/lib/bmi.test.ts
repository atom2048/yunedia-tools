import { describe, expect, it } from "vitest";
import {
  bmiCategory,
  bmiValue,
  healthyWeightRangeKg,
  imperialToMetric,
  isPlausibleMetric,
} from "./bmi";

describe("bmiValue", () => {
  it("matches the long-standing reference case 170 cm / 65 kg = 22.5", () => {
    expect(bmiValue(65, 170)).toBeCloseTo(22.49, 2);
    expect(Math.round(bmiValue(65, 170) * 10) / 10).toBe(22.5);
  });

  it("computes a second known case", () => {
    // 70 kg at 175 cm: 70 / 1.75^2 = 22.857…
    expect(bmiValue(70, 175)).toBeCloseTo(22.857, 3);
  });
});

describe("bmiCategory", () => {
  it("assigns WHO band boundaries to the higher band", () => {
    expect(bmiCategory(18.49)).toBe("underweight");
    expect(bmiCategory(18.5)).toBe("normal");
    expect(bmiCategory(24.99)).toBe("normal");
    expect(bmiCategory(25)).toBe("overweight");
    expect(bmiCategory(29.99)).toBe("overweight");
    expect(bmiCategory(30)).toBe("obese");
  });

  it("classifies extremes", () => {
    expect(bmiCategory(12)).toBe("underweight");
    expect(bmiCategory(45)).toBe("obese");
  });
});

describe("healthyWeightRangeKg", () => {
  it("returns the 18.5–24.9 band for 170 cm", () => {
    const r = healthyWeightRangeKg(170);
    expect(r.low).toBeCloseTo(53.465, 3);
    expect(r.high).toBeCloseTo(71.961, 3);
  });

  it("round-trips: both ends land on the band edges", () => {
    const r = healthyWeightRangeKg(182);
    expect(bmiValue(r.low, 182)).toBeCloseTo(18.5, 6);
    expect(bmiValue(r.high, 182)).toBeCloseTo(24.9, 6);
  });
});

describe("imperialToMetric", () => {
  it("converts 154 lb, 5 ft 9 in exactly", () => {
    const m = imperialToMetric(154, 5, 9);
    expect(m.weightKg).toBeCloseTo(69.853, 3);
    expect(m.heightCm).toBeCloseTo(175.26, 2);
    expect(Math.round(bmiValue(m.weightKg, m.heightCm) * 10) / 10).toBe(22.7);
  });

  it("handles zero inches", () => {
    const m = imperialToMetric(200, 6, 0);
    expect(m.heightCm).toBeCloseTo(182.88, 2);
  });
});

describe("isPlausibleMetric", () => {
  it("accepts the bundle's ranges and rejects outside them", () => {
    expect(isPlausibleMetric(170, 65)).toBe(true);
    expect(isPlausibleMetric(100, 25)).toBe(true);
    expect(isPlausibleMetric(250, 400)).toBe(true);
    expect(isPlausibleMetric(99, 65)).toBe(false);
    expect(isPlausibleMetric(251, 65)).toBe(false);
    expect(isPlausibleMetric(170, 24)).toBe(false);
    expect(isPlausibleMetric(170, 401)).toBe(false);
  });
});
