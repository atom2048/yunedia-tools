import { test, expect } from "@playwright/test";
import { readFileSync } from "node:fs";
import path from "node:path";

/**
 * Data-driven smoke coverage: one test per DEPLOYED tool.
 *
 * The tool list comes from the generated portal search index
 * (apps/portal/public/search-index.json), which is built from the Tool
 * Registry — the same source of truth as the production sitemaps, so a
 * tool that ships automatically gains a smoke test here. The index
 * contains all 126 registry tools INCLUDING the 4 BLOCKED ones (each
 * entry carries a `status` field); only DEPLOYED entries get a test,
 * because BLOCKED tools have no production page to load. The index is
 * a generated file: after any registry status change it must be
 * regenerated (`node scripts/gen-search-index.mjs`) or this suite
 * silently tests a stale tool set — see docs/e2e-coverage.md.
 *
 * Each test is deliberately shallow but strict: the canonical English
 * URL (trailing-slash form) must answer 200 directly, the page's H1
 * must render with text, and any uncaught page error fails the test.
 * Deep interaction coverage for key tools lives in functional.spec.ts;
 * state persistence in state.spec.ts; preferences in prefs.spec.ts.
 *
 * Runs against production URLs, like the rest of this suite.
 */

interface SearchIndexEntry {
  id: string;
  subdomain: string;
  path: string;
  status: string;
  name: { en: string };
}

// Resolved from the repository root: the suite is always invoked from
// there (`pnpm test:e2e` locally, `pnpm exec playwright test` in CI).
const indexPath = path.join(
  process.cwd(),
  "apps/portal/public/search-index.json",
);
const entries = JSON.parse(
  readFileSync(indexPath, "utf8"),
) as SearchIndexEntry[];
const deployed = entries.filter((entry) => entry.status === "DEPLOYED");

function canonicalUrl(entry: SearchIndexEntry): string {
  const p =
    entry.path === "/" ? "/" : `${entry.path.replace(/\/+$/, "")}/`;
  return `https://${entry.subdomain}.yunedia.com${p}`;
}

test.describe.configure({ mode: "parallel" });

test.describe("tool smoke (every deployed tool)", () => {
  for (const entry of deployed) {
    test(`${entry.id} (${entry.name.en}) loads cleanly`, async ({ page }) => {
      const pageErrors: string[] = [];
      page.on("pageerror", (err) => pageErrors.push(String(err)));

      const response = await page.goto(canonicalUrl(entry));
      expect(response, "navigation must produce a response").not.toBeNull();
      if (response!.status() !== 200) {
        // Diagnostic capture for the transient-500 investigation
        // (docs/e2e-failure-analysis.md): the Ray ID is the one
        // artefact that lets a header-less 500 be traced on the
        // Cloudflare side. Printed to the job log only; the
        // assertion below still fails the test exactly as before.
        const headers = response!.headers();
        console.log(
          `[smoke-diagnostics] ${entry.id} ${canonicalUrl(entry)} status=${response!.status()} cf-ray=${headers["cf-ray"] ?? "(none)"} cf-cache-status=${headers["cf-cache-status"] ?? "(none)"} server=${headers["server"] ?? "(none)"}`,
        );
      }
      expect(response!.status()).toBe(200);

      const h1 = page.locator("h1").first();
      await expect(h1).toBeVisible();
      expect(((await h1.textContent()) ?? "").trim().length).toBeGreaterThan(0);

      // Let island hydration settle so late uncaught errors (failed
      // dynamic imports, storage exceptions) still surface here.
      await page.waitForTimeout(750);
      expect(pageErrors).toEqual([]);
    });
  }
});
