import { test, expect } from "@playwright/test";
import { gotoTool } from "./hydration";

/**
 * Working-state persistence against the PRODUCTION URLs.
 * Covers the Phase A guarantee: reloads and language switches must not
 * lose the user's in-progress work, because state is saved on-device
 * (localStorage / sessionStorage / IndexedDB) per tool.
 */

test.describe("working-state persistence", () => {
  test("stopwatch keeps counting across a reload and a language switch", async ({ page }) => {
    await gotoTool(page, "https://stopwatch.yunedia.com/");
    await page.getByRole("button", { name: /start/i }).first().click();
    await page.waitForTimeout(1500);
    const before = await page.locator(".yt-big-display").first().textContent();

    await page.reload();
    // The saved session is restored right after hydration (restoring
    // during render broke hydration for returning users), so poll for
    // the restored, still-counting display instead of reading once
    // after a fixed delay.
    await expect
      .poll(
        async () => page.locator(".yt-big-display").first().textContent(),
        { timeout: 10_000 },
      )
      .not.toMatch(/^00:00/);
    const afterReload = await page.locator(".yt-big-display").first().textContent();
    expect(afterReload).not.toBe(before); // still counting, not reset

    // Language switch remounts the same tool at its /ja/ URL: the run
    // must be restored there too.
    await page.locator(".yt-lang summary").first().click();
    await page.locator('[data-yt-lang="ja"]').click();
    await expect(page).toHaveURL(/stopwatch\.yunedia\.com\/ja\//);
    await expect
      .poll(
        async () => page.locator(".yt-big-display").first().textContent(),
        { timeout: 10_000 },
      )
      .not.toMatch(/^00:00/);
  });

  test("JSON formatter input survives a reload (session state)", async ({ page }) => {
    await gotoTool(page, "https://dev.yunedia.com/json");
    const marker = `{"persistence":${Date.now()}}`;
    await page.locator("#json-input").fill(marker);
    await page.waitForTimeout(600); // debounce + flush window
    await page.reload();
    await expect(page.locator("#json-input")).toHaveValue(marker);
  });

  test("paint restores the canvas after a reload", async ({ page }) => {
    await gotoTool(page, "https://paint.yunedia.com/");
    const canvas = page.locator("canvas").first();
    const box = await canvas.boundingBox();
    expect(box).toBeTruthy();
    // Draw a stroke.
    await page.mouse.move(box!.x + 60, box!.y + 60);
    await page.mouse.down();
    await page.mouse.move(box!.x + 220, box!.y + 160, { steps: 12 });
    await page.mouse.up();
    // Wait until the debounced IndexedDB save has actually landed
    // (the canvas blob key exists) instead of assuming a fixed
    // 900 ms is always enough under CI load: reloading earlier can
    // outrun the write and the test would measure nothing.
    await expect
      .poll(
        () =>
          page.evaluate(
            () =>
              new Promise<boolean>((resolve) => {
                const req = indexedDB.open("yunedia-tools-state", 1);
                req.onsuccess = () => {
                  const db = req.result;
                  if (!db.objectStoreNames.contains("blobs")) {
                    return resolve(false);
                  }
                  const get = db
                    .transaction("blobs", "readonly")
                    .objectStore("blobs")
                    .get("yt-state:paint:canvas");
                  get.onsuccess = () => resolve(get.result?.value instanceof Blob);
                  get.onerror = () => resolve(false);
                };
                req.onerror = () => resolve(false);
              }),
          ),
        { timeout: 15_000 },
      )
      .toBe(true);

    const countNonBlank = () =>
      page.evaluate(() => {
        const c = document.querySelector("canvas") as HTMLCanvasElement;
        const ctx = c.getContext("2d")!;
        const data = ctx.getImageData(0, 0, c.width, c.height).data;
        let n = 0;
        for (let i = 0; i < data.length; i += 4 * 97) {
          const r = data[i] ?? 0;
          const g = data[i + 1] ?? 0;
          const b = data[i + 2] ?? 0;
          if (!(r > 245 && g > 245 && b > 245)) n++;
        }
        return n;
      });
    expect(await countNonBlank()).toBeGreaterThan(0);
    await page.reload();
    // The restore is async (IndexedDB reads + PNG decode) and its
    // latency under CI load varies well beyond the old fixed 800 ms
    // wait; poll for the restored canvas instead. The assertion is
    // unchanged: the canvas must end up non-blank.
    await expect
      .poll(() => countNonBlank(), { timeout: 15_000 })
      .toBeGreaterThan(0);
  });

  test("memo content persists across a reload (existing IndexedDB notes)", async ({ page }) => {
    await gotoTool(page, "https://memo.yunedia.com/");
    const marker = `e2e-${Date.now()}`;
    // The memo app opens on the note list; the editor exists only
    // after a note is created or opened.
    await page.getByRole("button", { name: "New note", exact: true }).click();
    const editor = page.locator("#memo-body");
    await editor.click();
    await editor.pressSequentially(marker, { delay: 10 });
    await page.waitForTimeout(900);
    await page.reload();
    await page.waitForTimeout(600);
    await expect(page.locator("body")).toContainText(marker);
  });
});
