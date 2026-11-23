import { describe, expect, it } from "vitest";
import { tools } from "@yunedia/tool-registry";
import { RECENTS_MAP } from "./recents-map";

/**
 * RECENTS_MAP is generated from the Tool Registry
 * (scripts/gen-recents-map.mjs) and drives the "Recently used"
 * recording in BaseLayout: a tool page whose key is missing from
 * the map is silently never recorded, including for visitors who
 * land on it directly from a search result. This test pins the
 * generated file to the registry so a registry addition cannot
 * drift out of the map again (found 2026-11-22: qr-wifi and
 * bmi-calculator were DEPLOYED but missing from the map).
 */
describe("RECENTS_MAP stays in sync with the Tool Registry", () => {
  it("has an entry resolving to the tool id for every registered tool", () => {
    for (const tool of tools) {
      const key = `${tool.subdomain}:${tool.path}`;
      expect(RECENTS_MAP[key], `missing or wrong recents key ${key}`).toBe(
        tool.id,
      );
    }
  });

  it("contains no keys beyond the registered tools", () => {
    const expected = new Set(tools.map((t) => `${t.subdomain}:${t.path}`));
    for (const key of Object.keys(RECENTS_MAP)) {
      expect(expected.has(key), `stale recents key ${key}`).toBe(true);
    }
    expect(Object.keys(RECENTS_MAP).length).toBe(expected.size);
  });
});
