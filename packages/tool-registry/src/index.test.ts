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
  it("never allows ads on sensitive tools", () => {
    for (const t of tools) {
      if (t.dataClass === "sensitive") expect(t.ads).toBe(false);
    }
  });
  it("never allows ads on tools that request device permissions", () => {
    // Camera, microphone, geolocation and sensor tools are Group C in the
    // ad placement policy (docs/ADSENSE.md): no ads, regardless of
    // dataClass. This assertion is what the previous combined test's name
    // promised but never checked, which let frequency-analyzer and map
    // ship with ads: true.
    for (const t of tools) {
      if (t.permissions.length > 0) expect(t.ads).toBe(false);
    }
  });
  it("never allows ads on health tools", () => {
    // Health tools (the health.yunedia.com subdomain) carry no ads per
    // docs/ADSENSE.md ("health tools are adults-only by design and carry
    // no ads").
    for (const t of tools) {
      if (t.subdomain === "health") expect(t.ads).toBe(false);
    }
  });
  it("resolves tools by id", () => {
    expect(getTool("stopwatch")?.subdomain).toBe("stopwatch");
    expect(getTool("does-not-exist")).toBeUndefined();
  });
});
