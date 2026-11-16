import { describe, expect, it } from "vitest";
import { createTranslator, localePath, splitLocalePath } from "./index.js";

describe("localePath", () => {
  it("keeps English at the root", () => {
    expect(localePath("en", "/")).toBe("/");
    expect(localePath("en", "/pomodoro")).toBe("/pomodoro/");
  });
  it("prefixes Japanese", () => {
    expect(localePath("ja", "/")).toBe("/ja/");
    expect(localePath("ja", "/pomodoro")).toBe("/ja/pomodoro/");
  });
});

describe("splitLocalePath", () => {
  it("round-trips both locales", () => {
    expect(splitLocalePath("/ja/pomodoro")).toEqual({ locale: "ja", path: "/pomodoro" });
    expect(splitLocalePath("/pomodoro")).toEqual({ locale: "en", path: "/pomodoro" });
    expect(splitLocalePath("/ja/")).toEqual({ locale: "ja", path: "/" });
  });
});

describe("translator", () => {
  it("returns localized strings", () => {
    expect(createTranslator("en")("nav.search")).toBe("Search tools");
    expect(createTranslator("ja")("nav.search")).toBe("ツールを検索");
  });
  it("falls back to the key for unknown entries", () => {
    expect(createTranslator("ja")("no.such.key")).toBe("no.such.key");
  });
});
