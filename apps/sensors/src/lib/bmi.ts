/**
 * Pure BMI math for the standalone BMI Calculator page (the Health
 * Calculators bundle computes the same value inline; this module is the
 * shared, unit-tested form used by the dedicated page).
 *
 * Categories are the WHO adult bands: underweight < 18.5, normal
 * 18.5–24.9, overweight 25.0–29.9, obesity >= 30. The "healthy weight
 * range" for a height is the weight band whose BMI falls in 18.5–24.9 —
 * it is a restatement of the same bands, not personalised advice.
 */

export type BmiCategory = "underweight" | "normal" | "overweight" | "obese";

export const BMI_NORMAL_LOW = 18.5;
export const BMI_NORMAL_HIGH = 24.9;

/** BMI from metric measurements: weight (kg) / height (m)^2. */
export function bmiValue(weightKg: number, heightCm: number): number {
  const m = heightCm / 100;
  return weightKg / (m * m);
}

/** WHO adult category for a BMI value. Boundaries belong to the higher band. */
export function bmiCategory(bmi: number): BmiCategory {
  if (bmi < 18.5) return "underweight";
  if (bmi < 25) return "normal";
  if (bmi < 30) return "overweight";
  return "obese";
}

/** Weight range (kg) whose BMI is 18.5–24.9 at the given height (cm). */
export function healthyWeightRangeKg(heightCm: number): { low: number; high: number } {
  const m2 = (heightCm / 100) ** 2;
  return { low: BMI_NORMAL_LOW * m2, high: BMI_NORMAL_HIGH * m2 };
}

/** Exact imperial → metric conversion (1 lb = 0.45359237 kg, 1 in = 2.54 cm). */
export function imperialToMetric(
  weightLb: number,
  heightFt: number,
  heightIn: number,
): { weightKg: number; heightCm: number } {
  return {
    weightKg: weightLb * 0.45359237,
    heightCm: (heightFt * 12 + heightIn) * 2.54,
  };
}

/**
 * Plausibility ranges, mirroring the Health Calculators bundle: results
 * are only shown for measurements inside them, and the page is gated to
 * adults by age (18–120) before any of this is used.
 */
export function isPlausibleMetric(heightCm: number, weightKg: number): boolean {
  return heightCm >= 100 && heightCm <= 250 && weightKg >= 25 && weightKg <= 400;
}
