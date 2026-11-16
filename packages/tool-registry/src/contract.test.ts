import { describe, expect, it } from "vitest";
import { tools } from "./index.js";
import {
  contractCoverage,
  getToolContract,
  toolContracts,
} from "./contract.js";

describe("tool contract", () => {
  it("has exactly one contract per registry tool", () => {
    expect(toolContracts.length).toBe(tools.length);
    expect(new Set(toolContracts.map((c) => c.id)).size).toBe(tools.length);
    for (const t of tools) expect(getToolContract(t.id)).toBeDefined();
  });

  it("declares input/output kinds for every implemented tool and no BLOCKED tool", () => {
    for (const t of tools) {
      const c = getToolContract(t.id)!;
      if (t.status === "BLOCKED") {
        expect(c.inputs, t.id).toBeUndefined();
        expect(c.outputs, t.id).toBeUndefined();
      } else if (t.status !== "NOT_STARTED") {
        expect(c.inputs, t.id).toBeDefined();
        expect(c.outputs, t.id).toBeDefined();
        expect(c.inputs!.length).toBeGreaterThan(0);
        expect(c.outputs!.length).toBeGreaterThan(0);
      }
    }
  });

  it("keeps contract permissions identical to the registry", () => {
    for (const t of tools) {
      expect(getToolContract(t.id)!.permissions).toEqual(t.permissions);
    }
  });

  it("derives offline support from the owning app's service worker", () => {
    // time app ships a service worker; the video app does not.
    expect(getToolContract("stopwatch")!.offline).toBe("service-worker");
    expect(getToolContract("calculator")!.offline).toBe("service-worker");
    expect(getToolContract("video-trim")!.offline).toBe("none");
    expect(getToolContract("pdf-tools")!.offline).toBe("none");
  });

  it("declares file limits only where the code enforces them", () => {
    expect(getToolContract("pdf-tools")!.fileLimit).toContain("50 MB");
    expect(getToolContract("document-scan")!.fileLimit).toContain("50 MB");
    expect(getToolContract("base64")!.fileLimit).toContain("10 MB");
    expect(getToolContract("image-tools")!.fileLimit).toBeUndefined();
  });

  it("points every contract at the conventional spec doc path", () => {
    for (const c of toolContracts) {
      expect(c.specDoc).toBe(`docs/tools/${c.id}.md`);
    }
  });

  it("reports full IO coverage for the current registry", () => {
    const cov = contractCoverage();
    expect(cov.ioDeclared).toBe(cov.ioExpected);
    expect(cov.total).toBe(tools.length);
  });
});
