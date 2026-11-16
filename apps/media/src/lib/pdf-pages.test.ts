import { describe, expect, it } from "vitest";
import {
  deletePageAt,
  initialPageOrder,
  isReordered,
  movePage,
  movePageTo,
  splitKeywords,
  validatePageOrder,
} from "./pdf-pages";

describe("initialPageOrder", () => {
  it("builds the identity order", () => {
    expect(initialPageOrder(4)).toEqual([0, 1, 2, 3]);
    expect(initialPageOrder(1)).toEqual([0]);
    expect(initialPageOrder(0)).toEqual([]);
  });

  it("rejects invalid counts", () => {
    expect(() => initialPageOrder(-1)).toThrow();
    expect(() => initialPageOrder(2.5)).toThrow();
  });
});

describe("deletePageAt", () => {
  it("removes the entry at the position", () => {
    expect(deletePageAt([0, 1, 2, 3], 1)).toEqual([0, 2, 3]);
    expect(deletePageAt([2, 0, 1], 0)).toEqual([0, 1]);
  });

  it("does not mutate the input", () => {
    const order = [0, 1, 2];
    deletePageAt(order, 0);
    expect(order).toEqual([0, 1, 2]);
  });

  it("refuses to delete the last remaining page", () => {
    expect(() => deletePageAt([0], 0)).toThrow(/only remaining/);
  });

  it("rejects out-of-range positions", () => {
    expect(() => deletePageAt([0, 1], 2)).toThrow();
    expect(() => deletePageAt([0, 1], -1)).toThrow();
  });
});

describe("movePage", () => {
  it("swaps with the neighbour in both directions", () => {
    expect(movePage([0, 1, 2], 0, 1)).toEqual([1, 0, 2]);
    expect(movePage([0, 1, 2], 2, -1)).toEqual([0, 2, 1]);
  });

  it("is a no-op copy at the edges", () => {
    const order = [0, 1, 2];
    const moved = movePage(order, 0, -1);
    expect(moved).toEqual([0, 1, 2]);
    expect(moved).not.toBe(order);
    expect(movePage(order, 2, 1)).toEqual([0, 1, 2]);
  });

  it("rejects out-of-range positions", () => {
    expect(() => movePage([0, 1], 5, 1)).toThrow();
  });
});

describe("movePageTo", () => {
  it("moves an entry across the list", () => {
    expect(movePageTo([0, 1, 2, 3], 0, 2)).toEqual([1, 2, 0, 3]);
    expect(movePageTo([0, 1, 2, 3], 3, 0)).toEqual([3, 0, 1, 2]);
    expect(movePageTo([0, 1, 2], 1, 1)).toEqual([0, 1, 2]);
  });

  it("rejects out-of-range positions", () => {
    expect(() => movePageTo([0, 1], 0, 2)).toThrow();
    expect(() => movePageTo([0, 1], -1, 0)).toThrow();
  });
});

describe("validatePageOrder", () => {
  it("accepts full and partial orders", () => {
    expect(validatePageOrder([0, 1, 2], 3)).toBeNull();
    expect(validatePageOrder([2, 0], 3)).toBeNull();
  });

  it("reports each failure kind", () => {
    expect(validatePageOrder([], 3)).toBe("empty");
    expect(validatePageOrder([0, 3], 3)).toBe("out-of-range");
    expect(validatePageOrder([0, -1], 3)).toBe("out-of-range");
    expect(validatePageOrder([0, 0], 3)).toBe("duplicate");
    expect(validatePageOrder([0, 1.5], 3)).toBe("not-integer");
  });
});

describe("isReordered", () => {
  it("detects identity vs changed orders", () => {
    expect(isReordered([0, 1, 2])).toBe(false);
    expect(isReordered([1, 0, 2])).toBe(true);
    expect(isReordered([0, 2])).toBe(true);
  });
});

describe("splitKeywords", () => {
  it("splits on commas and semicolons, trimming and dropping empties", () => {
    expect(splitKeywords("report, 2026; draft ,, final")).toEqual([
      "report",
      "2026",
      "draft",
      "final",
    ]);
    expect(splitKeywords("")).toEqual([]);
    expect(splitKeywords("single")).toEqual(["single"]);
  });
});
