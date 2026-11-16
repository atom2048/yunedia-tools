/**
 * Core math for Yunedia Tools calculators.
 *
 * Money and percentage math uses decimal.js so results are exact and
 * reproducible. The expression evaluator is a hand-written parser; it
 * never uses eval or Function.
 */
import Decimal from "decimal.js";

Decimal.set({ precision: 34, rounding: Decimal.ROUND_HALF_UP });

export { Decimal };

// ---------- Percentages ----------

export function percentOf(percent: number, base: number): Decimal {
  return new Decimal(percent).div(100).mul(base);
}

export function whatPercent(part: number, whole: number): Decimal {
  if (whole === 0) throw new Error("Whole must not be zero");
  return new Decimal(part).div(whole).mul(100);
}

export function percentChange(from: number, to: number): Decimal {
  if (from === 0) throw new Error("Start value must not be zero");
  return new Decimal(to).minus(from).div(from).mul(100);
}

// ---------- Discount & tax ----------

export interface DiscountResult {
  finalPrice: Decimal;
  saved: Decimal;
  effectivePercentOff: Decimal;
}

/** Apply discounts in sequence (e.g. 20% then 10% is not 30%). */
export function applyDiscounts(price: number, percentsOff: number[]): DiscountResult {
  let current = new Decimal(price);
  for (const p of percentsOff) {
    current = current.mul(new Decimal(100).minus(p).div(100));
  }
  const saved = new Decimal(price).minus(current);
  return {
    finalPrice: current,
    saved,
    effectivePercentOff:
      price === 0 ? new Decimal(0) : saved.div(price).mul(100),
  };
}

export interface TaxResult {
  net: Decimal;
  tax: Decimal;
  gross: Decimal;
}

export function addTax(net: number, ratePercent: number): TaxResult {
  const netD = new Decimal(net);
  const tax = netD.mul(ratePercent).div(100);
  return { net: netD, tax, gross: netD.plus(tax) };
}

export function removeTax(gross: number, ratePercent: number): TaxResult {
  const grossD = new Decimal(gross);
  const net = grossD.div(new Decimal(100).plus(ratePercent)).mul(100);
  return { net, tax: grossD.minus(net), gross: grossD };
}

// ---------- Split bill ----------

export interface SplitResult {
  perPerson: Decimal;
  remainder: Decimal;
  total: Decimal;
  people: number;
}

/** Split into whole-yen shares; the remainder is reported, never hidden. */
export function splitBill(total: number, people: number): SplitResult {
  if (!Number.isInteger(people) || people < 1) throw new Error("People must be a positive integer");
  const totalD = new Decimal(total);
  const per = totalD.div(people).floor();
  const remainder = totalD.minus(per.mul(people));
  return { perPerson: per, remainder, total: totalD, people };
}

// ---------- Compound interest & loans (used from Phase 4, shared here) ----------

export function compoundInterest(
  principal: number,
  annualRatePercent: number,
  years: number,
  compoundsPerYear = 1,
  monthlyContribution = 0,
): Decimal {
  const r = new Decimal(annualRatePercent).div(100).div(compoundsPerYear);
  const n = compoundsPerYear * years;
  let balance = new Decimal(principal);
  const contributionPerPeriod = new Decimal(monthlyContribution).mul(12).div(compoundsPerYear);
  for (let i = 0; i < n; i += 1) {
    balance = balance.mul(new Decimal(1).plus(r)).plus(contributionPerPeriod);
  }
  return balance;
}

// ---------- Unit conversion ----------

export interface UnitDef {
  id: string;
  /** Multiplier to the category base unit. Temperature is special-cased. */
  toBase: number;
}

export interface UnitCategory {
  id: string;
  base: string;
  units: UnitDef[];
}

export const unitCategories: UnitCategory[] = [
  {
    id: "length",
    base: "meter",
    units: [
      { id: "millimeter", toBase: 0.001 },
      { id: "centimeter", toBase: 0.01 },
      { id: "meter", toBase: 1 },
      { id: "kilometer", toBase: 1000 },
      { id: "inch", toBase: 0.0254 },
      { id: "foot", toBase: 0.3048 },
      { id: "yard", toBase: 0.9144 },
      { id: "mile", toBase: 1609.344 },
      { id: "nautical-mile", toBase: 1852 },
    ],
  },
  {
    id: "weight",
    base: "kilogram",
    units: [
      { id: "milligram", toBase: 0.000001 },
      { id: "gram", toBase: 0.001 },
      { id: "kilogram", toBase: 1 },
      { id: "tonne", toBase: 1000 },
      { id: "ounce", toBase: 0.028349523125 },
      { id: "pound", toBase: 0.45359237 },
    ],
  },
  {
    id: "temperature",
    base: "celsius",
    units: [
      { id: "celsius", toBase: 1 },
      { id: "fahrenheit", toBase: 1 },
      { id: "kelvin", toBase: 1 },
    ],
  },
  {
    id: "area",
    base: "square-meter",
    units: [
      { id: "square-meter", toBase: 1 },
      { id: "square-kilometer", toBase: 1_000_000 },
      { id: "hectare", toBase: 10_000 },
      { id: "acre", toBase: 4046.8564224 },
      { id: "tsubo", toBase: 3.305785 },
      { id: "tatami", toBase: 1.62 },
    ],
  },
  {
    id: "volume",
    base: "liter",
    units: [
      { id: "milliliter", toBase: 0.001 },
      { id: "liter", toBase: 1 },
      { id: "cubic-meter", toBase: 1000 },
      { id: "us-gallon", toBase: 3.785411784 },
      { id: "us-cup", toBase: 0.2365882365 },
    ],
  },
  {
    id: "speed",
    base: "meter-per-second",
    units: [
      { id: "meter-per-second", toBase: 1 },
      { id: "kilometer-per-hour", toBase: 1 / 3.6 },
      { id: "mile-per-hour", toBase: 0.44704 },
      { id: "knot", toBase: 0.514444 },
    ],
  },
  {
    id: "time",
    base: "second",
    units: [
      { id: "millisecond", toBase: 0.001 },
      { id: "second", toBase: 1 },
      { id: "minute", toBase: 60 },
      { id: "hour", toBase: 3600 },
      { id: "day", toBase: 86400 },
      { id: "week", toBase: 604800 },
    ],
  },
  {
    id: "data",
    base: "byte",
    units: [
      { id: "bit", toBase: 0.125 },
      { id: "byte", toBase: 1 },
      { id: "kilobyte", toBase: 1000 },
      { id: "kibibyte", toBase: 1024 },
      { id: "megabyte", toBase: 1_000_000 },
      { id: "mebibyte", toBase: 1_048_576 },
      { id: "gigabyte", toBase: 1_000_000_000 },
      { id: "gibibyte", toBase: 1_073_741_824 },
      { id: "terabyte", toBase: 1_000_000_000_000 },
    ],
  },
];

export function convertUnit(categoryId: string, fromId: string, toId: string, value: number): number {
  const category = unitCategories.find((c) => c.id === categoryId);
  if (!category) throw new Error(`Unknown category: ${categoryId}`);
  const from = category.units.find((u) => u.id === fromId);
  const to = category.units.find((u) => u.id === toId);
  if (!from || !to) throw new Error(`Unknown unit in ${categoryId}`);
  if (categoryId === "temperature") return convertTemperature(fromId, toId, value);
  return (value * from.toBase) / to.toBase;
}

function convertTemperature(fromId: string, toId: string, value: number): number {
  let celsius: number;
  switch (fromId) {
    case "celsius":
      celsius = value;
      break;
    case "fahrenheit":
      celsius = ((value - 32) * 5) / 9;
      break;
    case "kelvin":
      celsius = value - 273.15;
      break;
    default:
      throw new Error(`Unknown temperature unit: ${fromId}`);
  }
  switch (toId) {
    case "celsius":
      return celsius;
    case "fahrenheit":
      return (celsius * 9) / 5 + 32;
    case "kelvin":
      return celsius + 273.15;
    default:
      throw new Error(`Unknown temperature unit: ${toId}`);
  }
}

// ---------- Expression evaluator (calculator) ----------

type Token =
  | { kind: "num"; value: number }
  | { kind: "op"; value: string }
  | { kind: "fn"; value: string }
  | { kind: "lparen" }
  | { kind: "rparen" };

const FUNCTIONS: Record<string, (x: number) => number> = {
  sin: Math.sin,
  cos: Math.cos,
  tan: Math.tan,
  asin: Math.asin,
  acos: Math.acos,
  atan: Math.atan,
  sqrt: Math.sqrt,
  cbrt: Math.cbrt,
  ln: Math.log,
  log: Math.log10,
  abs: Math.abs,
  exp: Math.exp,
};

const CONSTANTS: Record<string, number> = {
  pi: Math.PI,
  e: Math.E,
  tau: Math.PI * 2,
};

function tokenize(input: string): Token[] {
  const tokens: Token[] = [];
  let i = 0;
  while (i < input.length) {
    const ch = input[i]!;
    if (ch === " " || ch === "\t") {
      i += 1;
      continue;
    }
    if (/[0-9.]/.test(ch)) {
      let num = "";
      while (i < input.length && /[0-9.]/.test(input[i]!)) {
        num += input[i];
        i += 1;
      }
      const value = Number(num);
      if (Number.isNaN(value)) throw new Error(`Invalid number: ${num}`);
      tokens.push({ kind: "num", value });
      continue;
    }
    if (/[a-zA-Z]/.test(ch)) {
      let name = "";
      while (i < input.length && /[a-zA-Z]/.test(input[i]!)) {
        name += input[i];
        i += 1;
      }
      if (name in CONSTANTS) tokens.push({ kind: "num", value: CONSTANTS[name]! });
      else if (name in FUNCTIONS) tokens.push({ kind: "fn", value: name });
      else throw new Error(`Unknown name: ${name}`);
      continue;
    }
    if ("+-*/%^".includes(ch)) {
      tokens.push({ kind: "op", value: ch });
      i += 1;
      continue;
    }
    if (ch === "(") {
      tokens.push({ kind: "lparen" });
      i += 1;
      continue;
    }
    if (ch === ")") {
      tokens.push({ kind: "rparen" });
      i += 1;
      continue;
    }
    if (ch === "!") {
      tokens.push({ kind: "op", value: "!" });
      i += 1;
      continue;
    }
    throw new Error(`Unexpected character: ${ch}`);
  }
  return tokens;
}

function factorial(n: number): number {
  if (n < 0 || !Number.isInteger(n)) throw new Error("Factorial needs a non-negative integer");
  if (n > 170) throw new Error("Factorial is too large");
  let r = 1;
  for (let i = 2; i <= n; i += 1) r *= i;
  return r;
}

/**
 * Evaluate an arithmetic expression with + - * / % ^, parentheses,
 * unary minus, postfix factorial and the functions in FUNCTIONS.
 * Angle unit applies to trig functions ("deg" converts input degrees).
 */
export function evaluateExpression(input: string, angleUnit: "rad" | "deg" = "rad"): number {
  const tokens = tokenize(input);
  let pos = 0;

  const peek = (): Token | undefined => tokens[pos];
  const next = (): Token => {
    const t = tokens[pos];
    if (!t) throw new Error("Unexpected end of expression");
    pos += 1;
    return t;
  };

  function parseExpression(): number {
    let value = parseTerm();
    for (;;) {
      const t = peek();
      if (t?.kind === "op" && (t.value === "+" || t.value === "-")) {
        next();
        const rhs = parseTerm();
        value = t.value === "+" ? value + rhs : value - rhs;
      } else return value;
    }
  }

  function parseTerm(): number {
    let value = parsePower();
    for (;;) {
      const t = peek();
      if (t?.kind === "op" && (t.value === "*" || t.value === "/" || t.value === "%")) {
        next();
        const rhs = parsePower();
        if (t.value === "*") value *= rhs;
        else if (t.value === "/") {
          if (rhs === 0) throw new Error("Division by zero");
          value /= rhs;
        } else value %= rhs;
      } else return value;
    }
  }

  function parsePower(): number {
    const base = parseUnary();
    const t = peek();
    if (t?.kind === "op" && t.value === "^") {
      next();
      const exponent = parsePower();
      return Math.pow(base, exponent);
    }
    return base;
  }

  function parseUnary(): number {
    const t = peek();
    if (t?.kind === "op" && t.value === "-") {
      next();
      return -parseUnary();
    }
    if (t?.kind === "op" && t.value === "+") {
      next();
      return parseUnary();
    }
    return parsePostfix();
  }

  function parsePostfix(): number {
    let value = parsePrimary();
    for (;;) {
      const t = peek();
      if (t?.kind === "op" && t.value === "!") {
        next();
        value = factorial(value);
      } else return value;
    }
  }

  function parsePrimary(): number {
    const t = next();
    if (t.kind === "num") return t.value;
    if (t.kind === "lparen") {
      const value = parseExpression();
      const close = next();
      if (close.kind !== "rparen") throw new Error("Missing closing parenthesis");
      return value;
    }
    if (t.kind === "fn") {
      const open = next();
      if (open.kind !== "lparen") throw new Error(`Function ${t.value} needs parentheses`);
      let arg = parseExpression();
      const close = next();
      if (close.kind !== "rparen") throw new Error("Missing closing parenthesis");
      const fn = FUNCTIONS[t.value]!;
      if (angleUnit === "deg" && ["sin", "cos", "tan"].includes(t.value)) {
        arg = (arg * Math.PI) / 180;
      }
      let result = fn(arg);
      if (angleUnit === "deg" && ["asin", "acos", "atan"].includes(t.value)) {
        result = (result * 180) / Math.PI;
      }
      return result;
    }
    throw new Error("Unexpected token");
  }

  const result = parseExpression();
  if (pos !== tokens.length) throw new Error("Unexpected trailing input");
  if (!Number.isFinite(result)) throw new Error("Result is not finite");
  return result;
}

/** Format a number for display: trims float noise, keeps up to 12 significant digits. */
export function formatNumber(value: number): string {
  if (Object.is(value, -0)) return "0";
  const rounded = Number.parseFloat(value.toPrecision(12));
  return String(rounded);
}

/* --------------------------- Loans and FIRE ------------------------------ */

export interface AmortizationRow {
  month: number;
  payment: number;
  principal: number;
  interest: number;
  balance: number;
}

export interface AmortizationResult {
  monthlyPayment: number;
  totalPayment: number;
  totalInterest: number;
  months: number;
  rows: AmortizationRow[];
}

/** Level monthly payment for an amortizing loan. Rate is a yearly percent. */
export function monthlyLoanPayment(
  principal: number,
  annualRatePct: number,
  years: number,
): number {
  const months = Math.round(years * 12);
  const r = annualRatePct / 100 / 12;
  if (months <= 0) throw new Error("Term must be positive");
  if (r === 0) return principal / months;
  return (principal * r) / (1 - Math.pow(1 + r, -months));
}

export function amortizationSchedule(
  principal: number,
  annualRatePct: number,
  years: number,
  extraMonthly = 0,
): AmortizationResult {
  const r = annualRatePct / 100 / 12;
  const base = monthlyLoanPayment(principal, annualRatePct, years);
  const rows: AmortizationRow[] = [];
  let balance = principal;
  let totalPayment = 0;
  let totalInterest = 0;
  let month = 0;
  const maxMonths = Math.round(years * 12) + 600;
  while (balance > 0.005 && month < maxMonths) {
    month++;
    const interest = balance * r;
    let payment = base + extraMonthly;
    let principalPart = payment - interest;
    if (principalPart > balance) {
      principalPart = balance;
      payment = balance + interest;
    }
    balance -= principalPart;
    totalPayment += payment;
    totalInterest += interest;
    rows.push({ month, payment, principal: principalPart, interest, balance: Math.max(0, balance) });
  }
  return { monthlyPayment: base, totalPayment, totalInterest, months: month, rows };
}

export interface FireYearRow {
  year: number;
  assets: number;
  contributed: number;
}

export interface FireResult {
  fireNumber: number;
  /** Years until assets reach the FIRE number, or null if not within maxYears. */
  yearsToFire: number | null;
  rows: FireYearRow[];
}

/**
 * Simple FIRE projection: assets grow at a constant annual return while a
 * fixed monthly amount is contributed. The target is annual spending times
 * the multiplier (25 by default, the "4% rule" inverse). This is a plain
 * arithmetic projection, not financial advice.
 */
export function fireProjection(input: {
  currentAssets: number;
  monthlyContribution: number;
  annualReturnPct: number;
  annualSpending: number;
  multiplier?: number;
  maxYears?: number;
}): FireResult {
  const multiplier = input.multiplier ?? 25;
  const maxYears = input.maxYears ?? 60;
  const fireNumber = input.annualSpending * multiplier;
  const rows: FireYearRow[] = [];
  let assets = input.currentAssets;
  let yearsToFire: number | null = assets >= fireNumber ? 0 : null;
  rows.push({ year: 0, assets, contributed: 0 });
  for (let year = 1; year <= maxYears; year++) {
    assets = assets * (1 + input.annualReturnPct / 100) + input.monthlyContribution * 12;
    rows.push({ year, assets, contributed: input.monthlyContribution * 12 * year });
    if (yearsToFire === null && assets >= fireNumber) {
      yearsToFire = year;
      break;
    }
  }
  return { fireNumber, yearsToFire, rows };
}
