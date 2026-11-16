import { describe, expect, it } from "vitest";
import {
  addTax,
  amortizationSchedule,
  applyDiscounts,
  convertUnit,
  evaluateExpression,
  fireProjection,
  monthlyLoanPayment,
  percentChange,
  percentOf,
  removeTax,
  splitBill,
  whatPercent,
} from "./index.js";

describe("percentages", () => {
  it("computes percent of", () => {
    expect(percentOf(20, 150).toNumber()).toBe(30);
  });
  it("computes what percent", () => {
    expect(whatPercent(30, 150).toNumber()).toBe(20);
  });
  it("computes percent change", () => {
    expect(percentChange(80, 100).toNumber()).toBe(25);
    expect(percentChange(100, 80).toNumber()).toBe(-20);
  });
});

describe("discount and tax", () => {
  it("stacks discounts multiplicatively", () => {
    const r = applyDiscounts(1000, [20, 10]);
    expect(r.finalPrice.toNumber()).toBe(720);
    expect(r.effectivePercentOff.toNumber()).toBe(28);
  });
  it("adds and removes tax symmetrically", () => {
    const added = addTax(1000, 10);
    expect(added.gross.toNumber()).toBe(1100);
    const removed = removeTax(1100, 10);
    expect(removed.net.toNumber()).toBe(1000);
  });
});

describe("split bill", () => {
  it("reports the remainder instead of hiding it", () => {
    const r = splitBill(1000, 3);
    expect(r.perPerson.toNumber()).toBe(333);
    expect(r.remainder.toNumber()).toBe(1);
  });
});

describe("unit conversion", () => {
  it("converts length", () => {
    expect(convertUnit("length", "mile", "kilometer", 1)).toBeCloseTo(1.609344);
    expect(convertUnit("length", "inch", "centimeter", 1)).toBeCloseTo(2.54);
  });
  it("converts temperature", () => {
    expect(convertUnit("temperature", "celsius", "fahrenheit", 100)).toBe(212);
    expect(convertUnit("temperature", "fahrenheit", "celsius", 32)).toBe(0);
    expect(convertUnit("temperature", "celsius", "kelvin", 0)).toBe(273.15);
  });
  it("distinguishes KB and KiB", () => {
    expect(convertUnit("data", "kibibyte", "byte", 1)).toBe(1024);
    expect(convertUnit("data", "kilobyte", "byte", 1)).toBe(1000);
  });
});

describe("expression evaluator", () => {
  it("respects precedence and parentheses", () => {
    expect(evaluateExpression("2+3*4")).toBe(14);
    expect(evaluateExpression("(2+3)*4")).toBe(20);
    expect(evaluateExpression("2^10")).toBe(1024);
    expect(evaluateExpression("-3+5")).toBe(2);
  });
  it("supports functions, constants and factorial", () => {
    expect(evaluateExpression("sqrt(16)")).toBe(4);
    expect(evaluateExpression("5!")).toBe(120);
    expect(evaluateExpression("sin(90)", "deg")).toBeCloseTo(1);
    expect(evaluateExpression("log(1000)")).toBeCloseTo(3);
  });
  it("rejects invalid input without eval", () => {
    expect(() => evaluateExpression("1/0")).toThrow();
    expect(() => evaluateExpression("2+")).toThrow();
    expect(() => evaluateExpression("alert(1)")).toThrow();
  });
});

describe("loans and FIRE", () => {
  it("computes a zero-interest payment", () => {
    expect(monthlyLoanPayment(120000, 0, 1)).toBe(10000);
  });
  it("amortizes to zero with consistent totals", () => {
    const s = amortizationSchedule(1000000, 1.0, 10);
    expect(s.months).toBe(120);
    expect(s.rows[s.rows.length - 1]?.balance).toBe(0);
    expect(s.totalPayment).toBeCloseTo(1000000 + s.totalInterest, 0);
    expect(s.totalInterest).toBeGreaterThan(0);
  });
  it("extra payments shorten the loan", () => {
    const base = amortizationSchedule(1000000, 1.0, 10);
    const extra = amortizationSchedule(1000000, 1.0, 10, 5000);
    expect(extra.months).toBeLessThan(base.months);
    expect(extra.totalInterest).toBeLessThan(base.totalInterest);
  });
  it("projects FIRE", () => {
    const f = fireProjection({
      currentAssets: 0,
      monthlyContribution: 100000,
      annualReturnPct: 5,
      annualSpending: 3000000,
    });
    expect(f.fireNumber).toBe(75000000);
    expect(f.yearsToFire).not.toBeNull();
    const never = fireProjection({
      currentAssets: 0,
      monthlyContribution: 0,
      annualReturnPct: 0,
      annualSpending: 3000000,
      maxYears: 10,
    });
    expect(never.yearsToFire).toBeNull();
  });
});
