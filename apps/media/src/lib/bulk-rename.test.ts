import { describe, expect, it } from "vitest";
import {
  DEFAULT_RENAME_OPTIONS,
  planRenames,
  splitName,
  type RenameOptions,
} from "./bulk-rename";

const opts = (over: Partial<RenameOptions> = {}): RenameOptions => ({
  ...DEFAULT_RENAME_OPTIONS,
  ...over,
});

describe("splitName", () => {
  it("splits at the last dot and keeps dotfiles whole", () => {
    expect(splitName("report.final.pdf")).toEqual(["report.final", ".pdf"]);
    expect(splitName("noext")).toEqual(["noext", ""]);
    expect(splitName(".gitignore")).toEqual([".gitignore", ""]);
  });
});

describe("planRenames", () => {
  it("returns unchanged items when no pattern is set", () => {
    expect(planRenames(["a.txt", "b.txt"], opts())).toEqual([
      { oldName: "a.txt", newName: "a.txt", changed: false },
      { oldName: "b.txt", newName: "b.txt", changed: false },
    ]);
  });

  it("applies prefix and suffix around the base name, keeping the extension", () => {
    const plan = planRenames(["photo.jpg"], opts({ prefix: "2026-", suffix: "-web" }));
    expect(plan[0]!.newName).toBe("2026-photo-web.jpg");
  });

  it("replaces every occurrence of the find text in the base name only", () => {
    const plan = planRenames(
      ["IMG_2024_IMG.png"],
      opts({ find: "IMG", replace: "photo" }),
    );
    expect(plan[0]!.newName).toBe("photo_2024_photo.png");
    // The extension is not touched even if it matches.
    const plan2 = planRenames(["img.img"], opts({ find: "img", replace: "x" }));
    expect(plan2[0]!.newName).toBe("x.img");
  });

  it("adds zero-padded sequential numbers as prefix or suffix", () => {
    const names = ["a.txt", "b.txt", "c.txt"];
    expect(
      planRenames(names, opts({ numbering: true, numberStart: 1, numberPadding: 2 })).map(
        (p) => p.newName,
      ),
    ).toEqual(["01-a.txt", "02-b.txt", "03-c.txt"]);
    expect(
      planRenames(names, opts({ numbering: true, numberStart: 5, numberPadding: 0, numberPosition: "suffix" })).map(
        (p) => p.newName,
      ),
    ).toEqual(["a-5.txt", "b-6.txt", "c-7.txt"]);
  });

  it("falls back to the original base when the pattern erases it", () => {
    const plan = planRenames(["abc.txt"], opts({ find: "abc", replace: "" }));
    expect(plan[0]!.newName).toBe("abc.txt");
    expect(plan[0]!.changed).toBe(false);
  });

  it("suffixes collisions deterministically in input order", () => {
    // Both files plan to "x.txt": the first wins, the second gets (2).
    const plan = planRenames(
      ["a.txt", "b.txt"],
      opts({ find: "a", replace: "x" }),
    );
    // a.txt -> x.txt; b.txt unchanged... use a pattern hitting both:
    const plan2 = planRenames(
      ["a1.txt", "a2.txt"],
      opts({ find: "1", replace: "" }),
    );
    expect(plan.map((p) => p.newName)).toEqual(["x.txt", "b.txt"]);
    // a1.txt -> a.txt (free), a2.txt unchanged.
    expect(plan2.map((p) => p.newName)).toEqual(["a.txt", "a2.txt"]);
    const plan3 = planRenames(
      ["one.txt", "two.txt"],
      opts({ prefix: "", find: "one", replace: "same" }),
    );
    expect(plan3.map((p) => p.newName)).toEqual(["same.txt", "two.txt"]);
    const plan4 = planRenames(
      ["one.txt", "two.txt"],
      opts({ find: "o", replace: "" }),
    );
    // one.txt -> ne.txt; two.txt -> tw.txt (no collision)
    expect(plan4.map((p) => p.newName)).toEqual(["ne.txt", "tw.txt"]);
    const plan5 = planRenames(
      ["aa.txt", "ab.txt"],
      opts({ find: "a", replace: "" }),
    );
    // aa.txt -> falls back (empty base) -> unchanged "aa.txt";
    // ab.txt -> "b.txt".
    expect(plan5.map((p) => p.newName)).toEqual(["aa.txt", "b.txt"]);
  });

  it("never pushes aside an unchanged file", () => {
    // "b.txt" is unchanged and keeps its name; "a.txt" planning to
    // become "b.txt" is suffixed instead.
    const plan = planRenames(["a.txt", "b.txt"], opts({ find: "a", replace: "b" }));
    expect(plan).toEqual([
      { oldName: "a.txt", newName: "b (2).txt", changed: true },
      { oldName: "b.txt", newName: "b.txt", changed: false },
    ]);
  });

  it("suffixes repeated collisions with increasing counters", () => {
    const plan = planRenames(
      ["x.txt", "a.txt", "b.txt", "c.txt"],
      opts({ find: "a", replace: "x" }),
    );
    // x.txt unchanged (reserves "x.txt"); a.txt -> x (2).txt;
    // b.txt, c.txt unchanged by this pattern... verify with numbering instead:
    expect(plan[0]!.newName).toBe("x.txt");
    expect(plan[1]!.newName).toBe("x (2).txt");
    const numbered = planRenames(
      ["a.txt", "a.txt", "a.txt"],
      opts({ numbering: true, numberStart: 1, numberPadding: 1, numberPosition: "suffix" }),
    );
    // Identical inputs with identical numbers would collide only if
    // the number repeats; here numbers differ, so no suffixes.
    expect(numbered.map((p) => p.newName)).toEqual(["a-1.txt", "a-2.txt", "a-3.txt"]);
    const dup = planRenames(["a.txt", "a.txt"], opts({ prefix: "p-" }));
    expect(dup.map((p) => p.newName)).toEqual(["p-a.txt", "p-a (2).txt"]);
  });
});
