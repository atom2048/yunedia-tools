import { test, expect, type Page } from "@playwright/test";
import { waitForHydration } from "./hydration";

/**
 * Offline behavior of the six service-worker apps (Phase C, extended
 * in Phase J3): clock (time app), calc, text (qr-text app), memo
 * (notes app), flashcards (study app) and paint (visual app).
 *
 * Flow per app: load the tool online, wait until the service worker is
 * active AND controlling the page, cut the network with
 * context.setOffline(true), reload, and require the app shell and the
 * tool's primary control to still render from cache. The worker serves
 * navigations network-first with a cache fallback, so the offline
 * reload is exactly the path a real user on a lost connection hits.
 *
 * WebKit is skipped: Playwright's BrowserContext.setOffline has no
 * WebKit implementation, so the offline step cannot be simulated
 * there. Chromium, Firefox and the Chromium-based mobile project run
 * the full flow.
 *
 * These tests do several full page loads against production, so the
 * describe gets a longer timeout than the suite default.
 */

test.describe("offline (service worker apps)", () => {
  test.skip(
    ({ browserName }) => browserName === "webkit",
    "context.setOffline is not supported by Playwright's WebKit",
  );
  test.describe.configure({ timeout: 120_000 });

  async function goOfflineAndReload(page: Page) {
    // Wait until the worker is active and actually controlling this
    // page (activation ends with clients.claim, so control follows
    // readiness without a manual reload).
    await page.evaluate(async () => {
      await navigator.serviceWorker.ready;
    });
    await page.waitForFunction(() => navigator.serviceWorker.controller !== null);
    await page.context().setOffline(true);
    await page.reload();
  }

  test("clock renders offline", async ({ page }) => {
    await page.goto("https://clock.yunedia.com/");
    await goOfflineAndReload(page);
    await expect(page.locator("h1").first()).toBeVisible();
    await expect(page.locator(".yt-big-display").first()).toBeVisible();
    await page.context().setOffline(false);
  });

  test("calculator renders offline", async ({ page }) => {
    await page.goto("https://calc.yunedia.com/");
    await goOfflineAndReload(page);
    await expect(page.locator("h1").first()).toBeVisible();
    await expect(page.locator(".yt-big-display").first()).toBeVisible();
    await expect(
      page.getByRole("button", { name: "7", exact: true }),
    ).toBeVisible();
    await page.context().setOffline(false);
  });

  test("character counter renders offline", async ({ page }) => {
    await page.goto("https://text.yunedia.com/");
    await goOfflineAndReload(page);
    await expect(page.locator("h1").first()).toBeVisible();
    await expect(page.locator("#tc-input")).toBeVisible();
    await page.context().setOffline(false);
  });

  test("memo renders offline", async ({ page }) => {
    await page.goto("https://memo.yunedia.com/");
    // The memo app opens on the note list; its editor (the tool's
    // primary control) exists only once a note is open. Create a note
    // while online so the offline reload must restore the open editor
    // - with its content - from the cache and IndexedDB.
    await waitForHydration(page);
    const marker = `offline-e2e-${Date.now()}`;
    await page.getByRole("button", { name: "New note", exact: true }).click();
    await page.locator("#memo-body").fill(marker);
    await page.waitForTimeout(900); // debounced IndexedDB save
    await goOfflineAndReload(page);
    await expect(page.locator("h1").first()).toBeVisible();
    await expect(page.locator("#memo-body")).toBeVisible();
    await expect(page.locator("#memo-body")).toHaveValue(marker);
    await page.context().setOffline(false);
  });

  test("flashcards renders offline", async ({ page }) => {
    await page.goto("https://study.yunedia.com/flashcards/");
    await goOfflineAndReload(page);
    await expect(page.locator("h1").first()).toBeVisible();
    await expect(page.locator("#fc-deck-name")).toBeVisible();
    await page.context().setOffline(false);
  });

  test("paint renders offline", async ({ page }) => {
    await page.goto("https://paint.yunedia.com/");
    await goOfflineAndReload(page);
    await expect(page.locator("h1").first()).toBeVisible();
    await expect(page.locator("canvas").first()).toBeVisible();
    await page.context().setOffline(false);
  });
});
