import { test, expect } from "@playwright/test";

/**
 * Design regression guards for the two layout defects found by the
 * 5.0 UI-0 baseline capture and fixed in UI-1 (docs/design/UX_AUDIT.md,
 * docs/design/baseline/INDEX.md):
 *
 * - F1: the PDF tools' segmented control was 649px wide, so the media
 *   app overflowed horizontally by 298px at a 390px viewport.
 * - F2: on Arabic (RTL) pages the off-screen skip link and the closed
 *   language menu exposed a ~10,000px-wide scroll region; every `ar`
 *   page scrolled sideways.
 *
 * Both defects are pure layout regressions: the pages load fine and
 * the smoke suite passes while the layout is broken, so they need
 * explicit scroll-geometry assertions. Runs against production URLs,
 * like the rest of this suite.
 */

async function expectNoHorizontalOverflow(page: import("@playwright/test").Page) {
  await page.waitForLoadState("load");
  // Let late personalisation/layout settle before measuring.
  await page.waitForTimeout(600);
  const overflow = await page.evaluate(() => {
    const el = document.documentElement;
    return el.scrollWidth - window.innerWidth;
  });
  expect(overflow, `horizontal overflow of ${overflow}px`).toBeLessThanOrEqual(1);
}

test.describe("design regressions (UI-0 F1/F2)", () => {
  test("pdf tools: no horizontal overflow at 390px (F1)", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("https://pdf.yunedia.com/");
    await expectNoHorizontalOverflow(page);
  });

  test("arabic clock: no horizontal overflow at 390px (F2)", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("https://clock.yunedia.com/ar/");
    await expectNoHorizontalOverflow(page);
  });

  test("arabic clock: no horizontal overflow at 1440px (F2)", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("https://clock.yunedia.com/ar/");
    await expectNoHorizontalOverflow(page);
  });

  test("arabic portal home: no horizontal overflow at 390px (F2)", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("https://tools.yunedia.com/ar/");
    await expectNoHorizontalOverflow(page);
  });
});
