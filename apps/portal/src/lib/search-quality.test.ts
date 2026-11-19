/**
 * Search-quality regression suite (Phase P1).
 *
 * Runs the curated case set (search-quality-cases.ts) against the
 * real registry data through the production search implementation.
 * Targets, measured before/after in docs/search-quality.md:
 * aggregate Top-1 >= 90% and Top-3 = 100% over the curated set,
 * with every case satisfying its declared level.
 */
import { beforeAll, describe, expect, it } from "vitest";
import { tools } from "@yunedia/tool-registry";
import { buildQualityCases, QUALITY_LOCALES } from "./search-quality-cases";
import { foldForMatch, searchTools, suggestTools } from "./search";

const cases = buildQualityCases(tools);

/** Rank of the expected tool per case, computed once for all tests. */
const ranks: number[] = [];

beforeAll(() => {
  for (const c of cases) {
    const results = searchTools(tools, c.query, c.locale);
    ranks.push(results.findIndex((tool) => tool.id === c.expect));
  }
}, 120_000);

describe("search quality regression (curated set, real registry)", () => {
  it("covers all 12 locales", () => {
    for (const locale of QUALITY_LOCALES) {
      const count = cases.filter((c) => c.locale === locale).length;
      expect(count, `locale ${locale} has cases`).toBeGreaterThan(0);
    }
    expect(cases.length).toBeGreaterThan(300);
  });

  it("every case satisfies its declared level (top1 = rank 1, top3 = rank <= 3)", () => {
    const failures: string[] = [];
    cases.forEach((c, i) => {
      const rank = ranks[i] ?? -1;
      const ok = c.level === "top1" ? rank === 0 : rank >= 0 && rank < 3;
      if (!ok) {
        failures.push(
          `${c.locale} [${c.kind}/${c.level}] "${c.query}" -> ${c.expect} at rank ${rank}`,
        );
      }
    });
    expect(failures).toEqual([]);
  });

  it("aggregate Top-1 >= 90% and Top-3 = 100%", () => {
    let top1 = 0;
    let top3 = 0;
    for (const rank of ranks) {
      if (rank === 0) top1 += 1;
      if (rank >= 0 && rank < 3) top3 += 1;
    }
    expect(top1 / cases.length).toBeGreaterThanOrEqual(0.9);
    expect(top3 / cases.length).toBe(1);
  });
});

describe("P1 behavior guards", () => {
  it("keeps AND semantics: an unrelated token pair finds nothing", () => {
    expect(searchTools(tools, "json timer", "en")).toEqual([]);
  });

  it("an exact localized name beats a synonym rescue for another tool", () => {
    const results = searchTools(tools, "QR-Code-Scanner", "de");
    expect(results[0]?.id).toBe("qr-scanner");
  });

  it("zero-result queries stay zero-result and suggestions stay available", () => {
    expect(searchTools(tools, "zxqvbnm", "en")).toEqual([]);
    expect(Array.isArray(suggestTools("zxqvbnm", tools))).toBe(true);
  });

  it("a natural English task phrase finds its tool", () => {
    expect(searchTools(tools, "split the dinner bill with friends", "en")[0]?.id).toBe(
      "split-bill",
    );
    expect(searchTools(tools, "count words in my essay", "en")[0]?.id).toBe(
      "text-counter",
    );
  });
});

describe("foldForMatch", () => {
  it("strips Latin accents without lowercasing", () => {
    expect(foldForMatch("Cronómetro")).toBe("Cronometro");
    expect(foldForMatch("chronomètre")).toBe("chronometre");
  });

  it("normalizes Arabic vocalization and letter variants", () => {
    expect(foldForMatch("مؤقّت")).toBe("موقت");
    expect(foldForMatch("آلة حاسبة")).toBe("اله حاسبه");
  });

  it("normalizes Arabic hamza carriers on both sides of a match", () => {
    expect(foldForMatch("قارئ")).toBe("قاري");
    expect(foldForMatch("مؤقت")).toBe("موقت");
    // The field side can mix Arabic with Latin ("قارئ رمز qr"); its
    // folded form must still contain the folded pure-Arabic token —
    // the NFD step used to decompose ئ there and break the match.
    expect(foldForMatch("قارئ رمز qr")).toContain(foldForMatch("قارئ"));
  });

  it("leaves scripts with load-bearing combining marks untouched", () => {
    expect(foldForMatch("पासवर्ड")).toBe("पासवर्ड");
    expect(foldForMatch("タイマー")).toBe("タイマー");
    expect(foldForMatch("비밀번호")).toBe("비밀번호");
  });
});
