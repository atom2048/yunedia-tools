import { describe, expect, it } from "vitest";
import {
  RECENT_MAX,
  mergeRecentIds,
  parseIdList,
  parseRecentsCookie,
  parseStoredRecents,
  workflowSummaries,
} from "./my-yunedia";
import type { SavedWorkflow } from "./studio-engine";

describe("parseRecentsCookie", () => {
  it("reads the recents cookie out of a full cookie header", () => {
    const header =
      "yunedia-tools-prefs=%7B%7D; yunedia-tools-recents=" +
      encodeURIComponent(JSON.stringify(["timer", "pdf-tools"])) +
      "; other=1";
    expect(parseRecentsCookie(header)).toEqual(["timer", "pdf-tools"]);
  });

  it("returns [] when the cookie is absent or malformed", () => {
    expect(parseRecentsCookie("")).toEqual([]);
    expect(parseRecentsCookie("yunedia-tools-recents=not-json")).toEqual([]);
    expect(parseRecentsCookie('yunedia-tools-recents={"a":1}')).toEqual([]);
  });

  it("keeps only string entries and caps at RECENT_MAX", () => {
    const ids = Array.from({ length: 12 }, (_, i) => `t${i}`);
    const header =
      "yunedia-tools-recents=" +
      encodeURIComponent(JSON.stringify([1, ...ids, null]));
    expect(parseRecentsCookie(header)).toEqual(ids.slice(0, RECENT_MAX));
  });
});

describe("parseIdList", () => {
  it("parses a JSON string array", () => {
    expect(parseIdList('["a","b"]')).toEqual(["a", "b"]);
  });

  it("returns [] for null, non-arrays and broken JSON", () => {
    expect(parseIdList(null)).toEqual([]);
    expect(parseIdList("{}")).toEqual([]);
    expect(parseIdList("[")).toEqual([]);
  });

  it("drops non-string entries", () => {
    expect(parseIdList('["a", 3, null, "b"]')).toEqual(["a", "b"]);
  });
});

describe("parseStoredRecents", () => {
  it("extracts ids from { id, at } entries in order", () => {
    const raw = JSON.stringify([
      { id: "timer", at: 200 },
      { id: "pdf-tools", at: 100 },
    ]);
    expect(parseStoredRecents(raw)).toEqual(["timer", "pdf-tools"]);
  });

  it("skips malformed entries and survives broken input", () => {
    expect(parseStoredRecents('[{"id":"a"}, {"at":1}, "x", null]')).toEqual([
      "a",
    ]);
    expect(parseStoredRecents(null)).toEqual([]);
    expect(parseStoredRecents("nope")).toEqual([]);
  });
});

describe("mergeRecentIds", () => {
  it("puts primary first, dedupes, and appends new secondary ids", () => {
    expect(mergeRecentIds(["a", "b"], ["b", "c", "a", "d"])).toEqual([
      "a",
      "b",
      "c",
      "d",
    ]);
  });

  it("caps the merged list", () => {
    const primary = Array.from({ length: 6 }, (_, i) => `p${i}`);
    const secondary = Array.from({ length: 6 }, (_, i) => `s${i}`);
    expect(mergeRecentIds(primary, secondary)).toHaveLength(RECENT_MAX);
    expect(mergeRecentIds(primary, secondary, 3)).toEqual(["p0", "p1", "p2"]);
  });

  it("handles empty inputs", () => {
    expect(mergeRecentIds([], [])).toEqual([]);
    expect(mergeRecentIds([], ["x"])).toEqual(["x"]);
  });
});

describe("workflowSummaries", () => {
  it("extracts names and step counts", () => {
    const workflows: SavedWorkflow[] = [
      {
        name: "Clean CSV",
        steps: [
          { stepId: "data.csvClean", config: {} },
          { stepId: "text.count", config: {} },
        ],
      },
      { name: "Empty draft", steps: [] },
    ];
    expect(workflowSummaries(workflows)).toEqual([
      { name: "Clean CSV", stepCount: 2 },
      { name: "Empty draft", stepCount: 0 },
    ]);
  });

  it("returns [] for no workflows", () => {
    expect(workflowSummaries([])).toEqual([]);
  });
});
