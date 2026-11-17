import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

/**
 * Structural guards for usePersistentState's hydration contract.
 *
 * The hook's behavioral semantics (first render shows the default,
 * the saved value is adopted after mount, the default is never
 * written over the saved entry) are exercised in a real browser by
 * tests/e2e/state.spec.ts and the local probes recorded in
 * docs/hydration-audit.md — no DOM renderer is available to this
 * package's unit tests (react-dom is not a dependency anywhere in
 * packages/*). What CAN regress silently in review is the source
 * shape that makes those semantics hold, so it is pinned here:
 *
 *  1. storage is never read inside the useState initializer (that
 *     was the platform-wide React #418 defect: the first client
 *     render showed the saved value, the server render the default);
 *  2. the restore lives in a mount effect declared BEFORE the write
 *     effect (effect order is what makes restore win);
 *  3. the write effect refuses to run before the restore has run
 *     (otherwise the default would be persisted over the saved
 *     entry in the gap — the Paint data-loss shape).
 */
const source = readFileSync(new URL("./react.ts", import.meta.url), "utf8");

describe("usePersistentState hydration contract (structural)", () => {
  it("does not read storage in the useState initializer", () => {
    const initStart = source.indexOf("useState<T>(()");
    expect(initStart).toBeGreaterThan(-1);
    const initEnd = source.indexOf(");", initStart);
    const initializer = source.slice(initStart, initEnd);
    expect(initializer).not.toContain("loadState");
    expect(initializer).not.toContain("localStorage");
    expect(initializer).not.toContain("sessionStorage");
  });

  it("restores in a mount effect declared before the write effect", () => {
    const restoreAt = source.indexOf("loadState<T>(tool, name, fallbackRef.current");
    expect(restoreAt).toBeGreaterThan(-1);
    // The restore call sits inside a useEffect that starts before it…
    const restoreEffectAt = source.lastIndexOf("useEffect(() => {", restoreAt);
    expect(restoreEffectAt).toBeGreaterThan(-1);
    // …and that effect is declared before the write effect's saveState.
    const writeAt = source.indexOf("saveState(tool, name, value,");
    expect(writeAt).toBeGreaterThan(restoreAt);
    const writeEffectAt = source.lastIndexOf("useEffect(() => {", writeAt);
    expect(writeEffectAt).toBeGreaterThan(restoreEffectAt);
  });

  it("gates the write effect on the restore having run", () => {
    expect(source).toContain("if (!restored.current) return;");
    expect(source).toContain("restored.current = true;");
  });

  it("adopts the saved value only when it is not the fallback reference", () => {
    // loadState returns the fallback itself when no entry exists, so
    // identity is the "nothing saved" signal (covered behaviorally
    // in index.test.ts). The hook must use that signal, not a
    // truthiness or deep-equal check.
    expect(source).toContain("if (loaded !== fallbackRef.current) setValue(loaded);");
  });
});
