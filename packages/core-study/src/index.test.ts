import { describe, expect, it } from "vitest";
import {
  binomialCdf,
  binomialPmf,
  combinations,
  convertBase,
  descriptiveStats,
  determinant,
  diceDistribution,
  evaluateLogic,
  formatSet,
  ledResistor,
  linearRegression,
  matrixInverse,
  matrixMultiply,
  normalCdf,
  ohmsLaw,
  parseSet,
  permutations,
  resistorsParallel,
  resistorsSeries,
  setIntersection,
  setUnion,
  voltageDivider,
  countSrsDue,
  createSrsState,
  forecastDue,
  formatCardsCsv,
  gradeSrsCard,
  isSrsDue,
  isSrsLearned,
  isSrsStudied,
  normalizeSrsState,
  parseCardsCsv,
} from "./index.js";

describe("statistics", () => {
  it("computes descriptive stats", () => {
    const s = descriptiveStats([1, 2, 3, 4, 5]);
    expect(s.mean).toBe(3);
    expect(s.median).toBe(3);
    expect(s.variancePopulation).toBe(2);
    expect(s.varianceSample).toBe(2.5);
    expect(s.q1).toBe(2);
    expect(s.q3).toBe(4);
  });
  it("regresses a perfect line", () => {
    const r = linearRegression([1, 2, 3], [2, 4, 6]);
    expect(r.slope).toBe(2);
    expect(r.intercept).toBe(0);
    expect(r.r).toBeCloseTo(1);
    expect(r.predict(4)).toBe(8);
  });
});

describe("matrices", () => {
  it("multiplies, determinants, inverses", () => {
    const a = [
      [1, 2],
      [3, 4],
    ];
    const b = [
      [5, 6],
      [7, 8],
    ];
    expect(matrixMultiply(a, b)).toEqual([
      [19, 22],
      [43, 50],
    ]);
    expect(determinant(a)).toBe(-2);
    const inv = matrixInverse(a);
    const product = matrixMultiply(a, inv);
    expect(product[0]?.[0]).toBeCloseTo(1);
    expect(product[0]?.[1]).toBeCloseTo(0);
    expect(product[1]?.[1]).toBeCloseTo(1);
    expect(() => matrixInverse([[1, 2], [2, 4]])).toThrow();
  });
});

describe("logic", () => {
  it("builds truth tables", () => {
    const t = evaluateLogic("A & B");
    expect(t.variables).toEqual(["A", "B"]);
    expect(t.rows.map((r) => r.result)).toEqual([false, false, false, true]);
    const impl = evaluateLogic("A -> B");
    expect(impl.rows.map((r) => r.result)).toEqual([true, true, false, true]);
    const tautology = evaluateLogic("A | !A");
    expect(tautology.rows.every((r) => r.result)).toBe(true);
    expect(() => evaluateLogic("A &")).toThrow();
  });
});

describe("sets", () => {
  it("operates on parsed sets", () => {
    const a = parseSet("1, 2, 3");
    const b = parseSet("2,3,4");
    expect(formatSet(setUnion(a, b))).toBe("{ 1, 2, 3, 4 }");
    expect(formatSet(setIntersection(a, b))).toBe("{ 2, 3 }");
  });
});

describe("probability", () => {
  it("combinatorics and distributions", () => {
    expect(permutations(5, 2)).toBe(20);
    expect(combinations(5, 2)).toBe(10);
    expect(binomialPmf(4, 2, 0.5)).toBeCloseTo(0.375);
    expect(binomialCdf(4, 4, 0.5)).toBeCloseTo(1);
    expect(normalCdf(0)).toBeCloseTo(0.5, 4);
    expect(normalCdf(1.96)).toBeCloseTo(0.975, 3);
    const dist = diceDistribution(2, 6);
    expect(dist.get(7)).toBeCloseTo(6 / 36);
    const total = [...dist.values()].reduce((x, y) => x + y, 0);
    expect(total).toBeCloseTo(1);
  });
});

describe("circuits", () => {
  it("solves Ohm's law from any pair", () => {
    expect(ohmsLaw({ v: 12, r: 4 })).toEqual({ v: 12, i: 3, r: 4, p: 36 });
    expect(ohmsLaw({ i: 2, p: 100 }).v).toBe(50);
  });
  it("resistors and dividers", () => {
    expect(resistorsSeries([10, 20])).toBe(30);
    expect(resistorsParallel([10, 10])).toBe(5);
    expect(voltageDivider(10, 1000, 1000)).toBe(5);
    expect(ledResistor(5, 2, 0.02)).toBe(150);
  });
});

describe("base conversion", () => {
  it("converts with BigInt precision", () => {
    expect(convertBase("ff", 16, 10)).toBe("255");
    expect(convertBase("255", 10, 2)).toBe("11111111");
    expect(convertBase("-1010", 2, 16)).toBe("-a");
    expect(convertBase("9007199254740993", 10, 16)).toBe("20000000000001");
    expect(() => convertBase("2", 2, 10)).toThrow();
  });
});

describe("spaced repetition", () => {
  const DAY = 86_400_000;
  const t0 = 1_700_000_000_000;

  it("treats new and legacy cards as due and unstudied", () => {
    expect(createSrsState()).toEqual({ repetitions: 0, intervalDays: 0, ease: 2.5, dueAt: 0 });
    expect(isSrsDue(undefined, t0)).toBe(true);
    expect(isSrsDue(null, t0)).toBe(true);
    expect(isSrsStudied(undefined)).toBe(false);
    expect(isSrsStudied(createSrsState())).toBe(false);
  });

  it("normalizes missing, partial and damaged state", () => {
    expect(normalizeSrsState(undefined)).toEqual(createSrsState());
    expect(normalizeSrsState({ repetitions: 3 })).toEqual({
      repetitions: 3,
      intervalDays: 0,
      ease: 2.5,
      dueAt: 0,
    });
    expect(normalizeSrsState({ ease: 0.5 }).ease).toBe(1.3);
    expect(
      normalizeSrsState({ repetitions: Number.NaN, intervalDays: -2, dueAt: -1 }),
    ).toEqual(createSrsState());
  });

  it("walks the 1d -> 6d -> interval x ease ladder on good grades", () => {
    let s = gradeSrsCard(undefined, "good", t0);
    expect(s).toEqual({ repetitions: 1, intervalDays: 1, ease: 2.5, dueAt: t0 + DAY });
    s = gradeSrsCard(s, "good", s.dueAt);
    expect(s.repetitions).toBe(2);
    expect(s.intervalDays).toBe(6);
    expect(s.dueAt).toBe(t0 + DAY + 6 * DAY);
    s = gradeSrsCard(s, "good", s.dueAt);
    expect(s.repetitions).toBe(3);
    expect(s.intervalDays).toBe(15); // round(6 * 2.5)
    s = gradeSrsCard(s, "good", s.dueAt);
    expect(s.intervalDays).toBe(38); // round(15 * 2.5)
  });

  it("resets repetitions and penalizes ease on again, floored at 1.3", () => {
    const learned = { repetitions: 4, intervalDays: 38, ease: 2.5, dueAt: t0 };
    const failed = gradeSrsCard(learned, "again", t0);
    expect(failed).toEqual({ repetitions: 0, intervalDays: 1, ease: 2.3, dueAt: t0 + DAY });
    let s = failed;
    for (let i = 0; i < 10; i++) s = gradeSrsCard(s, "again", t0);
    expect(s.ease).toBe(1.3);
    expect(s.intervalDays).toBe(1);
  });

  it("rewards easy grades with ease growth and a longer interval", () => {
    let s = gradeSrsCard(undefined, "easy", t0);
    expect(s.repetitions).toBe(1);
    expect(s.ease).toBeCloseTo(2.65);
    expect(s.intervalDays).toBe(1); // round(1 * 1.3) = 1
    s = gradeSrsCard(s, "easy", s.dueAt);
    expect(s.repetitions).toBe(2);
    expect(s.intervalDays).toBe(8); // round(6 * 1.3)
    s = gradeSrsCard(s, "easy", s.dueAt);
    expect(s.ease).toBeCloseTo(2.95);
    expect(s.intervalDays).toBe(31); // round(round(8 * 2.95) * 1.3) = round(24 * 1.3)
  });

  it("reports due-ness against the clock", () => {
    const s = gradeSrsCard(undefined, "good", t0);
    expect(isSrsDue(s, t0)).toBe(false);
    expect(isSrsDue(s, t0 + DAY - 1)).toBe(false);
    expect(isSrsDue(s, t0 + DAY)).toBe(true);
    expect(isSrsStudied(s)).toBe(true);
    expect(countSrsDue([undefined, s, { dueAt: t0 - 1 }], t0)).toBe(2);
  });

  it("counts a card as learned only after a successful recall", () => {
    expect(isSrsLearned(undefined)).toBe(false);
    expect(isSrsLearned(createSrsState())).toBe(false);
    // Graded "again": studied, but repetitions are 0, so not learned.
    const failed = gradeSrsCard({ repetitions: 3 }, "again", t0);
    expect(isSrsStudied(failed)).toBe(true);
    expect(isSrsLearned(failed)).toBe(false);
    expect(isSrsLearned(gradeSrsCard(undefined, "good", t0))).toBe(true);
  });
});

describe("flashcard review forecast", () => {
  const DAY = 86_400_000;
  // Local noon on 2026-01-15, so calendar-day buckets are unambiguous.
  const now = new Date(2026, 0, 15, 12, 0, 0).getTime();
  const dueInDays = (days: number, extraMs = 0) => ({
    srs: { repetitions: 1, intervalDays: 1, ease: 2.5, dueAt: now + days * DAY + extraMs },
  });

  it("returns seven zero counts for an empty deck", () => {
    expect(forecastDue([], now)).toEqual([0, 0, 0, 0, 0, 0, 0]);
  });

  it("puts new, overdue and later-today cards in today's bucket", () => {
    const cards = [
      {}, // no srs at all: brand-new card
      { srs: undefined },
      dueInDays(-3), // overdue
      dueInDays(0, 5 * 3_600_000), // due this afternoon
      dueInDays(0, -11 * 3_600_000), // due earlier today (01:00)
    ];
    expect(forecastDue(cards, now)).toEqual([5, 0, 0, 0, 0, 0, 0]);
  });

  it("spreads future due dates over their calendar days", () => {
    const cards = [
      dueInDays(1),
      dueInDays(1, 3 * 3_600_000),
      dueInDays(3),
      dueInDays(6),
      dueInDays(6, 11 * 3_600_000), // 23:00 on day 6: still day 6
    ];
    expect(forecastDue(cards, now)).toEqual([0, 2, 0, 1, 0, 0, 2]);
  });

  it("ignores cards due a week or more out", () => {
    const cards = [dueInDays(7), dueInDays(30)];
    expect(forecastDue(cards, now)).toEqual([0, 0, 0, 0, 0, 0, 0]);
  });
});

describe("flashcard CSV", () => {
  it("parses plain rows and drops the header without counting it skipped", () => {
    const { cards, skipped } = parseCardsCsv("front,back\napple,りんご\ncat,ねこ\n");
    expect(cards).toEqual([
      { front: "apple", back: "りんご" },
      { front: "cat", back: "ねこ" },
    ]);
    expect(skipped).toBe(0);
  });

  it("parses a file without a header row", () => {
    const { cards, skipped } = parseCardsCsv("dog,いぬ");
    expect(cards).toEqual([{ front: "dog", back: "いぬ" }]);
    expect(skipped).toBe(0);
  });

  it("handles quoted commas, escaped quotes and newlines inside quotes", () => {
    const text =
      'front,back\n"hello, world","say ""hi"""\n"line one\nline two",back side\n';
    const { cards, skipped } = parseCardsCsv(text);
    expect(cards).toEqual([
      { front: "hello, world", back: 'say "hi"' },
      { front: "line one\nline two", back: "back side" },
    ]);
    expect(skipped).toBe(0);
  });

  it("handles CRLF endings and a UTF-8 BOM", () => {
    const { cards, skipped } = parseCardsCsv(
      "\uFEFFfront,back\r\none,いち\r\ntwo,に\r\n",
    );
    expect(cards).toEqual([
      { front: "one", back: "いち" },
      { front: "two", back: "に" },
    ]);
    expect(skipped).toBe(0);
  });

  it("counts rows missing a front or a back as skipped and ignores blank lines", () => {
    const text = "front,back\nonly-front\n,back-only\nok,fine\n\n   \n";
    const { cards, skipped } = parseCardsCsv(text);
    expect(cards).toEqual([{ front: "ok", back: "fine" }]);
    expect(skipped).toBe(2);
  });

  it("ignores extra columns beyond front and back", () => {
    const { cards, skipped } = parseCardsCsv("a,b,extra,columns\n");
    expect(cards).toEqual([{ front: "a", back: "b" }]);
    expect(skipped).toBe(0);
  });

  it("formats cards with RFC 4180 quoting", () => {
    expect(formatCardsCsv([{ front: "plain", back: "simple" }])).toBe(
      "front,back\nplain,simple\n",
    );
    expect(
      formatCardsCsv([{ front: 'has,comma', back: 'has "quote"\nand newline' }]),
    ).toBe('front,back\n"has,comma","has ""quote""\nand newline"\n');
  });

  it("guards formula-leading card text against spreadsheet injection", () => {
    expect(formatCardsCsv([{ front: "=2+5", back: "@SUM(1+1)" }])).toBe(
      "front,back\n'=2+5,'@SUM(1+1)\n",
    );
    expect(formatCardsCsv([{ front: " -5 (text)", back: "ok" }])).toBe(
      "front,back\n' -5 (text),ok\n",
    );
  });

  it("round-trips through format and parse unchanged", () => {
    const original = [
      { front: "comma, here", back: 'quote "here"' },
      { front: "multi\nline", back: "日本語の裏面" },
      { front: "plain", back: "simple" },
    ];
    const { cards, skipped } = parseCardsCsv(formatCardsCsv(original));
    expect(cards).toEqual(original);
    expect(skipped).toBe(0);
  });
});
