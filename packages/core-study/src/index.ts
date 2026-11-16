/** Study & science helpers: statistics, matrices, logic, sets, probability,
 * circuits and base conversion. All pure functions. */

/* ------------------------------- Statistics ------------------------------ */

export interface DescriptiveStats {
  count: number;
  sum: number;
  mean: number;
  median: number;
  modes: number[];
  min: number;
  max: number;
  range: number;
  variancePopulation: number;
  varianceSample: number | null;
  stdPopulation: number;
  stdSample: number | null;
  q1: number;
  q3: number;
  iqr: number;
}

function quantile(sorted: number[], q: number): number {
  const pos = (sorted.length - 1) * q;
  const base = Math.floor(pos);
  const rest = pos - base;
  const next = sorted[base + 1];
  return next === undefined
    ? (sorted[base] as number)
    : (sorted[base] as number) + rest * (next - (sorted[base] as number));
}

export function descriptiveStats(values: number[]): DescriptiveStats {
  if (values.length === 0) throw new Error("At least one value is required");
  const sorted = [...values].sort((a, b) => a - b);
  const sum = values.reduce((a, b) => a + b, 0);
  const mean = sum / values.length;
  const freq = new Map<number, number>();
  for (const v of values) freq.set(v, (freq.get(v) ?? 0) + 1);
  const maxFreq = Math.max(...freq.values());
  const modes = maxFreq > 1 ? [...freq.entries()].filter(([, c]) => c === maxFreq).map(([v]) => v) : [];
  const sqDiff = values.reduce((acc, v) => acc + (v - mean) ** 2, 0);
  const variancePopulation = sqDiff / values.length;
  const varianceSample = values.length > 1 ? sqDiff / (values.length - 1) : null;
  const q1 = quantile(sorted, 0.25);
  const q3 = quantile(sorted, 0.75);
  return {
    count: values.length,
    sum,
    mean,
    median: quantile(sorted, 0.5),
    modes,
    min: sorted[0] as number,
    max: sorted[sorted.length - 1] as number,
    range: (sorted[sorted.length - 1] as number) - (sorted[0] as number),
    variancePopulation,
    varianceSample,
    stdPopulation: Math.sqrt(variancePopulation),
    stdSample: varianceSample === null ? null : Math.sqrt(varianceSample),
    q1,
    q3,
    iqr: q3 - q1,
  };
}

export interface RegressionResult {
  slope: number;
  intercept: number;
  r: number;
  rSquared: number;
  predict: (x: number) => number;
}

export function linearRegression(xs: number[], ys: number[]): RegressionResult {
  if (xs.length !== ys.length || xs.length < 2) {
    throw new Error("Two equally sized series of at least 2 points are required");
  }
  const n = xs.length;
  const mx = xs.reduce((a, b) => a + b, 0) / n;
  const my = ys.reduce((a, b) => a + b, 0) / n;
  let sxy = 0;
  let sxx = 0;
  let syy = 0;
  for (let i = 0; i < n; i++) {
    const dx = (xs[i] as number) - mx;
    const dy = (ys[i] as number) - my;
    sxy += dx * dy;
    sxx += dx * dx;
    syy += dy * dy;
  }
  if (sxx === 0) throw new Error("All x values are identical; regression is undefined");
  const slope = sxy / sxx;
  const intercept = my - slope * mx;
  const r = syy === 0 ? 0 : sxy / Math.sqrt(sxx * syy);
  return { slope, intercept, r, rSquared: r * r, predict: (x) => slope * x + intercept };
}

/* -------------------------------- Matrices ------------------------------- */

export type Matrix = number[][];

function shape(m: Matrix): [number, number] {
  const rows = m.length;
  const cols = rows === 0 ? 0 : (m[0] as number[]).length;
  for (const row of m) {
    if (row.length !== cols) throw new Error("Matrix rows must all have the same length");
  }
  return [rows, cols];
}

export function matrixAdd(a: Matrix, b: Matrix, subtract = false): Matrix {
  const [ra, ca] = shape(a);
  const [rb, cb] = shape(b);
  if (ra !== rb || ca !== cb) throw new Error("Matrices must have the same shape to add");
  return a.map((row, i) => row.map((v, j) => (subtract ? v - ((b[i] as number[])[j] as number) : v + ((b[i] as number[])[j] as number))));
}

export function matrixMultiply(a: Matrix, b: Matrix): Matrix {
  const [ra, ca] = shape(a);
  const [rb, cb] = shape(b);
  if (ca !== rb) throw new Error(`Cannot multiply ${ra}x${ca} by ${rb}x${cb}`);
  return Array.from({ length: ra }, (_, i) =>
    Array.from({ length: cb }, (_, j) => {
      let sum = 0;
      for (let k = 0; k < ca; k++) sum += ((a[i] as number[])[k] as number) * ((b[k] as number[])[j] as number);
      return sum;
    }),
  );
}

export function matrixTranspose(m: Matrix): Matrix {
  const [rows, cols] = shape(m);
  return Array.from({ length: cols }, (_, j) =>
    Array.from({ length: rows }, (_, i) => (m[i] as number[])[j] as number),
  );
}

export function matrixScalar(m: Matrix, k: number): Matrix {
  return m.map((row) => row.map((v) => v * k));
}

export function determinant(m: Matrix): number {
  const [rows, cols] = shape(m);
  if (rows !== cols) throw new Error("Determinant requires a square matrix");
  if (rows === 1) return m[0]?.[0] as number;
  if (rows === 2) {
    return ((m[0] as number[])[0] as number) * ((m[1] as number[])[1] as number) -
      ((m[0] as number[])[1] as number) * ((m[1] as number[])[0] as number);
  }
  let det = 0;
  for (let j = 0; j < cols; j++) {
    const minor = m.slice(1).map((row) => row.filter((_, cj) => cj !== j));
    det += (j % 2 === 0 ? 1 : -1) * ((m[0] as number[])[j] as number) * determinant(minor);
  }
  return det;
}

export function matrixInverse(m: Matrix): Matrix {
  const [rows, cols] = shape(m);
  if (rows !== cols) throw new Error("Inverse requires a square matrix");
  const det = determinant(m);
  if (det === 0) throw new Error("Matrix is singular (determinant 0) and has no inverse");
  if (rows === 1) return [[1 / (m[0]?.[0] as number)]];
  const cofactors: Matrix = m.map((row, i) =>
    row.map((_, j) => {
      const minor = m.filter((_, ri) => ri !== i).map((r) => r.filter((_, cj) => cj !== j));
      return ((i + j) % 2 === 0 ? 1 : -1) * determinant(minor);
    }),
  );
  const adjugate = matrixTranspose(cofactors);
  return adjugate.map((row) => row.map((v) => v / det));
}

/* ------------------------------ Truth tables ----------------------------- */

export type LogicOp = "and" | "or" | "not" | "xor" | "implies" | "iff";

export interface TruthTable {
  variables: string[];
  /** One row per assignment, in binary counting order (first variable slowest). */
  rows: { assignment: boolean[]; result: boolean }[];
}

/**
 * Evaluates a propositional formula. Grammar (loosest to tightest):
 * iff (<->) , implies (->) , or (|) , xor (^) , and (&) , not (!) , atoms/parens.
 * Variables are single letters a-z / A-Z.
 */
export function evaluateLogic(formula: string): TruthTable {
  const tokens = tokenizeLogic(formula);
  const variables: string[] = [];
  for (const t of tokens) {
    if (t.type === "var" && !variables.includes(t.value)) variables.push(t.value);
  }
  if (variables.length === 0) throw new Error("The formula contains no variables");
  if (variables.length > 6) throw new Error("At most 6 variables are supported");
  const rows: TruthTable["rows"] = [];
  const total = 1 << variables.length;
  for (let mask = 0; mask < total; mask++) {
    const assignment = variables.map((_, i) => (mask & (1 << (variables.length - 1 - i))) !== 0);
    const env = new Map(variables.map((v, i) => [v, assignment[i] as boolean]));
    rows.push({ assignment, result: parseLogic(tokens, env) });
  }
  return { variables, rows };
}

interface LogicToken {
  type: "var" | "op" | "lparen" | "rparen";
  value: string;
}

function tokenizeLogic(formula: string): LogicToken[] {
  const tokens: LogicToken[] = [];
  let i = 0;
  const text = formula.replace(/\s+/g, "");
  while (i < text.length) {
    const rest = text.slice(i);
    if (rest.startsWith("<->")) {
      tokens.push({ type: "op", value: "iff" });
      i += 3;
    } else if (rest.startsWith("->")) {
      tokens.push({ type: "op", value: "implies" });
      i += 2;
    } else if (rest.startsWith("&&")) {
      tokens.push({ type: "op", value: "and" });
      i += 2;
    } else if (rest.startsWith("||")) {
      tokens.push({ type: "op", value: "or" });
      i += 2;
    } else {
      const ch = text[i] as string;
      if (ch === "&") tokens.push({ type: "op", value: "and" });
      else if (ch === "|") tokens.push({ type: "op", value: "or" });
      else if (ch === "^") tokens.push({ type: "op", value: "xor" });
      else if (ch === "!" || ch === "~" || ch === "¬") tokens.push({ type: "op", value: "not" });
      else if (ch === "(") tokens.push({ type: "lparen", value: "(" });
      else if (ch === ")") tokens.push({ type: "rparen", value: ")" });
      else if (/[a-zA-Z]/.test(ch)) tokens.push({ type: "var", value: ch });
      else throw new Error(`Unexpected character in formula: ${ch}`);
      i += 1;
    }
  }
  return tokens;
}

function parseLogic(tokens: LogicToken[], env: Map<string, boolean>): boolean {
  let pos = 0;
  const peek = () => tokens[pos];
  const eatOp = (op: string): boolean => {
    const t = peek();
    if (t && t.type === "op" && t.value === op) {
      pos++;
      return true;
    }
    return false;
  };
  const parseIff = (): boolean => {
    let left = parseImplies();
    while (eatOp("iff")) {
      const right = parseImplies();
      left = left === right;
    }
    return left;
  };
  const parseImplies = (): boolean => {
    const left = parseOr();
    if (eatOp("implies")) {
      const right = parseImplies();
      return !left || right;
    }
    return left;
  };
  const parseOr = (): boolean => {
    let left = parseXor();
    while (eatOp("or")) {
      // Parse the operand into a variable first: `left || parseXor()` would
      // short-circuit and leave tokens unconsumed when left is true.
      const right = parseXor();
      left = left || right;
    }
    return left;
  };
  const parseXor = (): boolean => {
    let left = parseAnd();
    while (eatOp("xor")) left = left !== parseAnd();
    return left;
  };
  const parseAnd = (): boolean => {
    let left = parseUnary();
    while (eatOp("and")) {
      // Same short-circuit hazard as parseOr: always consume the operand.
      const right = parseUnary();
      left = left && right;
    }
    return left;
  };
  const parseUnary = (): boolean => {
    if (eatOp("not")) return !parseUnary();
    return parseAtom();
  };
  const parseAtom = (): boolean => {
    const t = tokens[pos++];
    if (!t) throw new Error("Unexpected end of formula");
    if (t.type === "var") {
      const v = env.get(t.value);
      if (v === undefined) throw new Error(`Unknown variable: ${t.value}`);
      return v;
    }
    if (t.type === "lparen") {
      const v = parseIff();
      const close = tokens[pos++];
      if (!close || close.type !== "rparen") throw new Error("Missing closing parenthesis");
      return v;
    }
    throw new Error(`Unexpected token: ${t.value}`);
  };
  const result = parseIff();
  if (pos !== tokens.length) throw new Error("Could not parse the whole formula");
  return result;
}

/* ---------------------------------- Sets --------------------------------- */

export function parseSet(text: string): Set<string> {
  return new Set(
    text
      .split(/[,\s]+/)
      .map((s) => s.trim())
      .filter((s) => s !== ""),
  );
}

export const setUnion = (a: Set<string>, b: Set<string>) => new Set([...a, ...b]);
export const setIntersection = (a: Set<string>, b: Set<string>) =>
  new Set([...a].filter((x) => b.has(x)));
export const setDifference = (a: Set<string>, b: Set<string>) =>
  new Set([...a].filter((x) => !b.has(x)));
export const setSymmetricDifference = (a: Set<string>, b: Set<string>) =>
  new Set([...setDifference(a, b), ...setDifference(b, a)]);
export const isSubset = (a: Set<string>, b: Set<string>) => [...a].every((x) => b.has(x));

export function formatSet(set: Set<string>): string {
  const items = [...set].sort((x, y) => {
    const nx = Number(x);
    const ny = Number(y);
    if (!Number.isNaN(nx) && !Number.isNaN(ny)) return nx - ny;
    return x < y ? -1 : x > y ? 1 : 0;
  });
  return `{ ${items.join(", ")} }`;
}

/* ------------------------------- Probability ----------------------------- */

export function factorial(n: number): number {
  if (n < 0 || !Number.isInteger(n)) throw new Error("Factorial needs a non-negative integer");
  let out = 1;
  for (let i = 2; i <= n; i++) out *= i;
  return out;
}

export function permutations(n: number, r: number): number {
  if (r < 0 || r > n) throw new Error("Require 0 <= r <= n");
  let out = 1;
  for (let i = n - r + 1; i <= n; i++) out *= i;
  return out;
}

export function combinations(n: number, r: number): number {
  if (r < 0 || r > n) throw new Error("Require 0 <= r <= n");
  const k = Math.min(r, n - r);
  let out = 1;
  for (let i = 0; i < k; i++) out = (out * (n - i)) / (i + 1);
  return out;
}

/** Binomial probability P(X = k) for X ~ Bin(n, p). */
export function binomialPmf(n: number, k: number, p: number): number {
  if (p < 0 || p > 1) throw new Error("p must be between 0 and 1");
  return combinations(n, k) * Math.pow(p, k) * Math.pow(1 - p, n - k);
}

export function binomialCdf(n: number, k: number, p: number): number {
  let sum = 0;
  for (let i = 0; i <= Math.min(k, n); i++) sum += binomialPmf(n, i, p);
  return sum;
}

/** Normal CDF via the Abramowitz-Stegun approximation (|error| < 7.5e-8). */
export function normalCdf(z: number): number {
  const t = 1 / (1 + 0.2316419 * Math.abs(z));
  const poly =
    t * (0.319381530 + t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429))));
  const cdf = 1 - (Math.exp((-z * z) / 2) / Math.sqrt(2 * Math.PI)) * poly;
  return z >= 0 ? cdf : 1 - cdf;
}

export function diceDistribution(count: number, sides: number): Map<number, number> {
  if (count < 1 || count > 20 || sides < 2) throw new Error("Use 1-20 dice with at least 2 sides");
  let dist = new Map<number, number>([[0, 1]]);
  for (let d = 0; d < count; d++) {
    const next = new Map<number, number>();
    for (const [sum, ways] of dist) {
      for (let face = 1; face <= sides; face++) {
        next.set(sum + face, (next.get(sum + face) ?? 0) + ways);
      }
    }
    dist = next;
  }
  const total = Math.pow(sides, count);
  return new Map([...dist].map(([sum, ways]) => [sum, ways / total]));
}

/* -------------------------------- Circuits ------------------------------- */

export function ohmsLaw(input: { v?: number; i?: number; r?: number; p?: number }): {
  v: number;
  i: number;
  r: number;
  p: number;
} {
  const { v, i, r, p } = input;
  const given = [v, i, r, p].filter((x) => x !== undefined).length;
  if (given !== 2) throw new Error("Provide exactly two of V, I, R, P");
  let V = v;
  let I = i;
  let R = r;
  let P = p;
  if (V === undefined) V = I !== undefined && R !== undefined ? I * R : I !== undefined && P !== undefined ? P / I : Math.sqrt((P as number) * (R as number));
  if (I === undefined) I = V !== undefined && R !== undefined ? V / R : V !== undefined && P !== undefined ? P / V : Math.sqrt((P as number) / (R as number));
  if (R === undefined) R = I !== 0 ? (V as number) / (I as number) : (V as number) ** 2 / (P as number);
  if (P === undefined) P = (V as number) * (I as number);
  return { v: V as number, i: I as number, r: R as number, p: P as number };
}

export function resistorsSeries(values: number[]): number {
  return values.reduce((a, b) => a + b, 0);
}

export function resistorsParallel(values: number[]): number {
  if (values.some((v) => v <= 0)) throw new Error("Resistance values must be positive");
  return 1 / values.reduce((acc, v) => acc + 1 / v, 0);
}

export function voltageDivider(vin: number, r1: number, r2: number): number {
  return (vin * r2) / (r1 + r2);
}

export function rcTimeConstant(rOhms: number, cFarads: number): number {
  return rOhms * cFarads;
}

export function ledResistor(vSupply: number, vForward: number, iAmps: number): number {
  if (iAmps <= 0) throw new Error("Current must be positive");
  if (vSupply <= vForward) throw new Error("Supply voltage must exceed the LED forward voltage");
  return (vSupply - vForward) / iAmps;
}

/* ----------------------------- Base conversion --------------------------- */

export function convertBase(value: string, fromBase: number, toBase: number): string {
  if (fromBase < 2 || fromBase > 36 || toBase < 2 || toBase > 36) {
    throw new Error("Bases must be between 2 and 36");
  }
  const text = value.trim();
  if (text === "") throw new Error("Enter a value");
  const negative = text.startsWith("-");
  const digits = negative ? text.slice(1) : text;
  const digitValue = (ch: string): number => {
    const code = ch.toLowerCase().codePointAt(0) as number;
    if (code >= 48 && code <= 57) return code - 48;
    if (code >= 97 && code <= 122) return code - 87;
    return -1;
  };
  let result = 0n;
  const fb = BigInt(fromBase);
  for (const ch of digits) {
    const d = digitValue(ch);
    if (d < 0 || d >= fromBase) throw new Error(`Digit "${ch}" is not valid in base ${fromBase}`);
    result = result * fb + BigInt(d);
  }
  if (result === 0n) return "0";
  const tb = BigInt(toBase);
  const chars = "0123456789abcdefghijklmnopqrstuvwxyz";
  let out = "";
  let n = result;
  while (n > 0n) {
    out = chars[Number(n % tb)] + out;
    n = n / tb;
  }
  return negative ? `-${out}` : out;
}

/* ------------------------- Spaced repetition (SRS) ------------------------ */

/**
 * Per-card scheduling state for SM-2-style spaced repetition.
 * All timestamps are epoch milliseconds; intervals are whole days.
 */
export interface SrsState {
  /** Consecutive successful recalls (reset to 0 by an "again" grade). */
  repetitions: number;
  /** Current interval in days. 0 means the card has never been graded. */
  intervalDays: number;
  /** Ease factor: starts at 2.5, never drops below 1.3. */
  ease: number;
  /** Epoch ms when the next review is due. 0 means "due now" (new card). */
  dueAt: number;
}

export type SrsGrade = "again" | "good" | "easy";

export const SRS_INITIAL_EASE = 2.5;
export const SRS_MIN_EASE = 1.3;
/** Ease penalty for an "again" grade. */
export const SRS_AGAIN_EASE_PENALTY = 0.2;
/** Ease bonus for an "easy" grade. */
export const SRS_EASY_EASE_BONUS = 0.15;
/** Extra interval multiplier applied on top of the "good" interval for "easy". */
export const SRS_EASY_INTERVAL_BONUS = 1.3;

const DAY_MS = 86_400_000;

/** Scheduling state of a brand-new (never graded) card: due immediately. */
export function createSrsState(): SrsState {
  return { repetitions: 0, intervalDays: 0, ease: SRS_INITIAL_EASE, dueAt: 0 };
}

/**
 * Coerces a possibly missing or partial stored value into a valid SrsState.
 * Records saved before SRS existed have no state at all; they normalize to a
 * new card (due immediately, never graded). Invalid numbers fall back to the
 * new-card defaults and ease is clamped to the minimum, so old or damaged
 * data can never break scheduling.
 */
export function normalizeSrsState(value: Partial<SrsState> | null | undefined): SrsState {
  const fresh = createSrsState();
  if (!value || typeof value !== "object") return fresh;
  const num = (v: unknown, fallback: number): number =>
    typeof v === "number" && Number.isFinite(v) && v >= 0 ? v : fallback;
  return {
    repetitions: Math.floor(num(value.repetitions, fresh.repetitions)),
    intervalDays: Math.floor(num(value.intervalDays, fresh.intervalDays)),
    ease: Math.max(SRS_MIN_EASE, num(value.ease, fresh.ease)),
    dueAt: num(value.dueAt, fresh.dueAt),
  };
}

/**
 * Applies a grade and returns the next scheduling state.
 *
 * - "again": repetitions reset to 0, interval 1 day, ease −0.2 (min 1.3).
 * - "good": repetitions +1; interval 1 day after the 1st success, 6 days
 *   after the 2nd, then previous interval × ease (rounded). Ease unchanged.
 * - "easy": like "good", but ease +0.15 first and the interval gets an
 *   extra ×1.3 bonus (minimum 1 day).
 *
 * dueAt is always `now + intervalDays × 86_400_000`.
 */
export function gradeSrsCard(
  state: Partial<SrsState> | null | undefined,
  grade: SrsGrade,
  now: number,
): SrsState {
  const s = normalizeSrsState(state);
  if (grade === "again") {
    const intervalDays = 1;
    return {
      repetitions: 0,
      intervalDays,
      ease: Math.max(SRS_MIN_EASE, s.ease - SRS_AGAIN_EASE_PENALTY),
      dueAt: now + intervalDays * DAY_MS,
    };
  }
  const ease = grade === "easy" ? s.ease + SRS_EASY_EASE_BONUS : s.ease;
  const repetitions = s.repetitions + 1;
  let intervalDays: number;
  if (repetitions === 1) intervalDays = 1;
  else if (repetitions === 2) intervalDays = 6;
  else intervalDays = Math.max(1, Math.round(s.intervalDays * ease));
  if (grade === "easy") {
    intervalDays = Math.max(1, Math.round(intervalDays * SRS_EASY_INTERVAL_BONUS));
  }
  return { repetitions, intervalDays, ease, dueAt: now + intervalDays * DAY_MS };
}

/** True when the card should be shown in a review session at `now`. */
export function isSrsDue(
  state: Partial<SrsState> | null | undefined,
  now: number,
): boolean {
  return normalizeSrsState(state).dueAt <= now;
}

/** How many of the given card states are due at `now`. */
export function countSrsDue(
  states: (Partial<SrsState> | null | undefined)[],
  now: number,
): number {
  return states.filter((s) => isSrsDue(s, now)).length;
}

/** True when the card has been graded at least once (it carries real state). */
export function isSrsStudied(state: Partial<SrsState> | null | undefined): boolean {
  if (!state || typeof state !== "object") return false;
  const s = normalizeSrsState(state);
  return s.intervalDays > 0 || s.dueAt > 0;
}

/**
 * True when the card counts as "learned": at least one successful recall
 * (repetitions > 0). A card graded "again" was studied but is not learned
 * yet, so this is stricter than isSrsStudied.
 */
export function isSrsLearned(state: Partial<SrsState> | null | undefined): boolean {
  return normalizeSrsState(state).repetitions > 0;
}

/* ------------------------- Flashcard review forecast ---------------------- */

/**
 * Counts how many cards fall due on each of the next 7 days, starting
 * today. Returns an array of exactly 7 counts: index 0 is today (overdue
 * and brand-new cards included, since both are due now), index k is the
 * calendar day k days after today. Cards due 7 or more days out are not
 * counted. Day boundaries are local-midnight based, matching how the
 * due-today count is perceived by the learner.
 */
export function forecastDue(
  cards: { srs?: Partial<SrsState> | null | undefined }[],
  now: number,
): number[] {
  const counts = [0, 0, 0, 0, 0, 0, 0];
  const startOfDayMs = (t: number): number => {
    const d = new Date(t);
    d.setHours(0, 0, 0, 0);
    return d.getTime();
  };
  const startMs = startOfDayMs(now);
  for (const card of cards) {
    const dueAt = normalizeSrsState(card.srs).dueAt;
    // Bucket by the due date's calendar day. New cards (dueAt 0) and
    // overdue cards resolve to a day at or before today, so they clamp
    // into bucket 0. Math.round absorbs the ±1h a DST shift adds to a
    // midnight-to-midnight difference.
    const dayIndex = Math.round((startOfDayMs(dueAt) - startMs) / DAY_MS);
    const bucket = dayIndex < 0 ? 0 : dayIndex;
    if (bucket < 7) counts[bucket] = (counts[bucket] as number) + 1;
  }
  return counts;
}

/* ---------------------------- Flashcard CSV I/O --------------------------- */

export interface FlashcardCsvCard {
  front: string;
  back: string;
}

export interface ParseCardsCsvResult {
  cards: FlashcardCsvCard[];
  /** Data rows that were dropped (missing a front or a back). */
  skipped: number;
}

function escapeCsvField(value: string): string {
  // Formula-injection guard (same rule as core-dev's guardCsvFormula;
  // duplicated because this package has no dependencies): card text is
  // user content, and a front/back starting with =, +, - or @ would be
  // evaluated as a formula when the export is opened in a spreadsheet.
  const guarded =
    /^[=+\-@\t\r]/.test(value) || /^[ \t]+[=+\-@]/.test(value) ? `'${value}` : value;
  return /[",\r\n]/.test(guarded) ? `"${guarded.replace(/"/g, '""')}"` : guarded;
}

/**
 * Serializes cards to CSV with the header row `front,back`. Fields that
 * contain commas, quotes or newlines are quoted per RFC 4180. The output
 * uses LF line endings and carries no BOM; callers writing a file for
 * Excel should prepend "\uFEFF" themselves.
 */
export function formatCardsCsv(cards: FlashcardCsvCard[]): string {
  const lines = ["front,back"];
  for (const card of cards) {
    lines.push(`${escapeCsvField(card.front)},${escapeCsvField(card.back)}`);
  }
  return lines.join("\n") + "\n";
}

/**
 * Splits CSV text into records of fields. Handles quoted fields (commas,
 * doubled quotes and newlines inside quotes) and LF / CRLF / CR line
 * endings. A quote only opens a quoted field at the start of a field;
 * elsewhere it is literal text.
 */
function parseCsvRecords(text: string): string[][] {
  const records: string[][] = [];
  let record: string[] = [];
  let field = "";
  let inQuotes = false;
  let i = 0;
  const endField = () => {
    record.push(field);
    field = "";
  };
  const endRecord = () => {
    endField();
    records.push(record);
    record = [];
  };
  while (i < text.length) {
    const ch = text[i] as string;
    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i += 2;
        } else {
          inQuotes = false;
          i += 1;
        }
      } else {
        field += ch;
        i += 1;
      }
    } else if (ch === '"' && field === "") {
      inQuotes = true;
      i += 1;
    } else if (ch === ",") {
      endField();
      i += 1;
    } else if (ch === "\r") {
      endRecord();
      i += text[i + 1] === "\n" ? 2 : 1;
    } else if (ch === "\n") {
      endRecord();
      i += 1;
    } else {
      field += ch;
      i += 1;
    }
  }
  if (field !== "" || record.length > 0) endRecord();
  return records;
}

/**
 * Parses flashcard CSV text into cards. An optional UTF-8 BOM is stripped.
 * A first row whose first two fields are `front` and `back`
 * (case-insensitive) is treated as the header and dropped without counting
 * as skipped. Blank lines are ignored silently. Every other row needs a
 * non-empty front and back (after trimming) or it counts as skipped;
 * extra columns beyond the first two are ignored.
 */
export function parseCardsCsv(text: string): ParseCardsCsvResult {
  const body = text.startsWith("\uFEFF") ? text.slice(1) : text;
  const records = parseCsvRecords(body);
  const cards: FlashcardCsvCard[] = [];
  let skipped = 0;
  records.forEach((record, index) => {
    if (record.length === 1 && (record[0] as string).trim() === "") return;
    const front = (record[0] ?? "").trim();
    const back = (record[1] ?? "").trim();
    if (
      index === 0 &&
      front.toLowerCase() === "front" &&
      back.toLowerCase() === "back"
    ) {
      return;
    }
    if (front === "" || back === "") {
      skipped += 1;
      return;
    }
    cards.push({ front, back });
  });
  return { cards, skipped };
}
