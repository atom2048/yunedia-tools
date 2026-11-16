import { describe, expect, it } from "vitest";
import { categories, getTool, tools, toolUrl } from "./index.js";

describe("registry integrity", () => {
  it("has unique tool ids", () => {
    const ids = tools.map((t) => t.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
  it("has unique canonical URLs", () => {
    const urls = tools.map((t) => toolUrl(t));
    expect(new Set(urls).size).toBe(urls.length);
  });
  it("references only known categories", () => {
    const known = new Set(categories.map((c) => c.id));
    for (const t of tools) expect(known.has(t.category)).toBe(true);
  });
  it("never allows ads on sensitive or permission-heavy tools", () => {
    for (const t of tools) {
      if (t.dataClass === "sensitive") expect(t.ads).toBe(false);
    }
  });
  it("resolves tools by id", () => {
    expect(getTool("stopwatch")?.subdomain).toBe("stopwatch");
    expect(getTool("does-not-exist")).toBeUndefined();
  });
});
