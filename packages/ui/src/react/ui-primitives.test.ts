import { describe, expect, it } from "vitest";
import { iconNames, iconPathData } from "./Icon";
import { segmentedIndexFromKey } from "./Segmented";
import { fileMatchesAccept } from "./FileDropzone";

/**
 * Node-environment tests for the pure logic inside the component
 * layer. DOM behaviour (Dialog focus trap, CopyButton state
 * transitions) is intentionally NOT faked here: the workspace has
 * no DOM test environment (no jsdom / happy-dom / testing-library
 * in any package), so that behaviour is exercised in the Component
 * Gallery (apps/portal /design-system) in a real browser instead.
 */

describe("icon set", () => {
  it("has unique names and path data for every name", () => {
    expect(new Set(iconNames).size).toBe(iconNames.length);
    for (const name of iconNames) {
      expect(iconPathData[name]).toBeTruthy();
    }
  });

  it("covers the chrome the audit found rendered as emoji (F4)", () => {
    for (const required of [
      "search",
      "sun",
      "moon",
      "monitor",
      "star",
      "star-filled",
      "copy",
      "check",
      "x",
    ] as const) {
      expect(iconNames).toContain(required);
    }
  });
});

describe("segmentedIndexFromKey", () => {
  const none = [false, false, false];

  it("moves with arrow keys and wraps at both ends", () => {
    expect(segmentedIndexFromKey(0, "ArrowRight", none, false)).toBe(1);
    expect(segmentedIndexFromKey(2, "ArrowRight", none, false)).toBe(0);
    expect(segmentedIndexFromKey(0, "ArrowLeft", none, false)).toBe(2);
  });

  it("reverses arrows in RTL (visual direction, not DOM order)", () => {
    expect(segmentedIndexFromKey(0, "ArrowRight", none, true)).toBe(2);
    expect(segmentedIndexFromKey(2, "ArrowLeft", none, true)).toBe(0);
  });

  it("skips disabled options", () => {
    const disabled = [false, true, false, true];
    expect(segmentedIndexFromKey(0, "ArrowRight", disabled, false)).toBe(2);
    expect(segmentedIndexFromKey(2, "ArrowRight", disabled, false)).toBe(0);
    expect(segmentedIndexFromKey(2, "Home", disabled, false)).toBe(0);
    expect(segmentedIndexFromKey(0, "End", disabled, false)).toBe(2);
  });

  it("ignores unrelated keys", () => {
    expect(segmentedIndexFromKey(1, "a", none, false)).toBe(1);
    expect(segmentedIndexFromKey(1, "Tab", none, false)).toBe(1);
  });
});

describe("fileMatchesAccept", () => {
  const pdf = { name: "Report.PDF", type: "application/pdf" };
  const png = { name: "photo.png", type: "image/png" };

  it("accepts everything when the list is empty", () => {
    expect(fileMatchesAccept(pdf, "")).toBe(true);
  });

  it("matches extensions case-insensitively", () => {
    expect(fileMatchesAccept(pdf, ".pdf")).toBe(true);
    expect(fileMatchesAccept(png, ".pdf")).toBe(false);
  });

  it("matches wildcard and exact media types", () => {
    expect(fileMatchesAccept(png, "image/*")).toBe(true);
    expect(fileMatchesAccept(pdf, "image/*")).toBe(false);
    expect(fileMatchesAccept(pdf, "application/pdf")).toBe(true);
  });

  it("matches any token in a mixed list", () => {
    expect(fileMatchesAccept(png, ".pdf, image/*")).toBe(true);
    expect(fileMatchesAccept(pdf, "image/*,.txt")).toBe(false);
  });
});
