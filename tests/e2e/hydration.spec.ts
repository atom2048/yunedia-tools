import { test, expect } from "@playwright/test";
import { gotoTool } from "./hydration";

/**
 * Hydration determinism regression net (Phase U final;
 * docs/hydration-audit.md). The #418 family came from first renders
 * that depended on the visitor's clock, browser engine, or saved
 * state — none of which the SSR build can know. These tests pin the
 * three shapes that actually broke in production:
 *
 * - CalendarTool anchored its first render to the build machine's
 *   "today" (U2b): every visitor on any later day got #418.
 * - TimeZoneConverter rendered its zone list from the runtime's
 *   Intl data during render (U2b): Firefox/Safari canonicalize zone
 *   names differently from Node/Chromium, so their users got #418.
 * - Saved-state restores ran during render (platform root fix):
 *   covered by the reload tests in state.spec.ts.
 *
 * A React hydration failure surfaces as a page error while the tool
 * still appears to work, so every test here also asserts that the
 * page error list stays empty.
 */

test.describe("calendar under a visitor clock", () => {
  test("opens on the visitor's month days after the build date, just before a month boundary", async ({ page }) => {
    const pageErrors: string[] = [];
    page.on("pageerror", (e) => pageErrors.push(String(e)));
    // page.clock.install pins Date before any page script runs, so
    // the island's first client render sees a "today" that cannot
    // match the SSR build date — the exact U2b failure condition.
    await page.clock.install({ time: new Date("2026-11-30T23:59:00") });
    await page.goto("https://calendar.yunedia.com/");
    await expect(page.locator("strong[aria-live]").first()).toHaveText(
      "November 2026",
      { timeout: 15_000 },
    );
    expect(pageErrors).toEqual([]);
  });

  test("opens on the new month just after a month boundary", async ({ page }) => {
    const pageErrors: string[] = [];
    page.on("pageerror", (e) => pageErrors.push(String(e)));
    await page.clock.install({ time: new Date("2026-12-01T00:01:00") });
    await page.goto("https://calendar.yunedia.com/");
    await expect(page.locator("strong[aria-live]").first()).toHaveText(
      "December 2026",
      { timeout: 15_000 },
    );
    expect(pageErrors).toEqual([]);
  });
});

test.describe("timezone converter across engines", () => {
  test("full zone list after hydration and a known Tokyo→London (UTC-equivalent) conversion, with no page errors", async ({ page }) => {
    const pageErrors: string[] = [];
    page.on("pageerror", (e) => pageErrors.push(String(e)));
    await gotoTool(page, "https://clock.yunedia.com/timezone-converter/");
    // The full IANA list replaces the 4-zone SSR fallback at mount;
    // every supported engine returns well over 400 zones.
    await expect
      .poll(() => page.locator("#yt-tzc-to option").count(), {
        timeout: 15_000,
      })
      .toBeGreaterThan(400);
    await page.locator("#yt-tzc-input").fill("2026-01-15T12:00");
    await page.locator("#yt-tzc-from").selectOption("Asia/Tokyo");
    await page.locator("#yt-tzc-to").selectOption("Europe/London");
    // 12:00 JST (UTC+9, no DST) is 03:00 the same day in London,
    // which is on GMT (UTC+0) in January — the UTC-equivalent leg.
    // Europe/London stands in for a literal "UTC" target because
    // Chromium's Intl zone list contains no "UTC" entry at all (418
    // zones, verified locally; Firefox's 445-zone list has one), so
    // a UTC option cannot be selected in every engine.
    await expect(page.locator(".yt-big-display")).toHaveText(
      "2026-01-15 03:00",
    );
    expect(pageErrors).toEqual([]);
  });
});
