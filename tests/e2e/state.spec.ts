import { test, expect } from "@playwright/test";
import { gotoTool, waitForHydration } from "./hydration";

/**
 * Working-state persistence against the PRODUCTION URLs.
 * Covers the Phase A guarantee: reloads and language switches must not
 * lose the user's in-progress work, because state is saved on-device
 * (localStorage / sessionStorage / IndexedDB) per tool.
 */

test.describe("working-state persistence", () => {
  test("stopwatch keeps counting across a reload and a language switch", async ({ page }) => {
    // A saved-state reload must also be error-free: React #418 (the
    // hydration mismatch this suite's fixes removed) surfaces as a
    // page error while the tool still "works", so value assertions
    // alone cannot catch it. Collected in every reload test below.
    const pageErrors: string[] = [];
    page.on("pageerror", (e) => pageErrors.push(String(e)));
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
    expect(pageErrors).toEqual([]);
  });

  test("JSON formatter input survives a reload (session state)", async ({ page }) => {
    const pageErrors: string[] = [];
    page.on("pageerror", (e) => pageErrors.push(String(e)));
    await gotoTool(page, "https://dev.yunedia.com/json");
    const marker = `{"persistence":${Date.now()}}`;
    await page.locator("#json-input").fill(marker);
    await page.waitForTimeout(600); // debounce + flush window
    await page.reload();
    await expect(page.locator("#json-input")).toHaveValue(marker);
    // The JSON formatter persists through usePersistentState; before
    // the Phase U root fix this exact reload threw React #418 for
    // every returning user (docs/hydration-audit.md).
    expect(pageErrors).toEqual([]);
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
                  // @yunedia/state stores a Blob as an ArrayBuffer with
                  // a blobType field on WebKit (a Blob nested in an
                  // object cannot be structured-cloned there); accept
                  // either stored form as "the save landed".
                  get.onsuccess = () => {
                    const v = get.result?.value;
                    resolve(v instanceof Blob || v instanceof ArrayBuffer);
                  };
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
          const a = data[i + 3] ?? 0;
          // Alpha matters: a not-yet-initialized canvas reads back as
          // transparent (0,0,0,0), which must count as blank, not ink —
          // otherwise the post-reload poll can pass before the restore
          // has even started.
          if (a > 0 && !(r > 245 && g > 245 && b > 245)) n++;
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

  test("counter restores saved counts across a reload with no page errors", async ({ page }) => {
    const pageErrors: string[] = [];
    page.on("pageerror", (e) => pageErrors.push(String(e)));
    await gotoTool(page, "https://count.yunedia.com/");
    const total = page.locator(".yt-big-display").first();
    const increment = page
      .getByRole("button", { name: "+1", exact: true })
      .first();
    await increment.click();
    await increment.click();
    await increment.click();
    await expect(total).toHaveText(/Total:\s*3/);
    // Wait until the save has actually landed in localStorage (the
    // counter writes plain JSON under "yt-counters") instead of
    // sleeping a fixed debounce window.
    await expect
      .poll(
        () =>
          page.evaluate(() => {
            try {
              const parsed = JSON.parse(
                localStorage.getItem("yt-counters") ?? "null",
              ) as { counters?: { value: number }[] } | null;
              return (parsed?.counters ?? []).reduce(
                (sum, c) => sum + c.value,
                0,
              );
            } catch {
              return -1;
            }
          }),
        { timeout: 10_000 },
      )
      .toBe(3);
    await page.reload();
    await expect(total).toHaveText(/Total:\s*3/, { timeout: 10_000 });
    expect(pageErrors).toEqual([]);
  });

  test("pomodoro restores a running session across a reload with no page errors", async ({ page }) => {
    const pageErrors: string[] = [];
    page.on("pageerror", (e) => pageErrors.push(String(e)));
    await gotoTool(page, "https://timer.yunedia.com/pomodoro/");
    await page.getByRole("button", { name: /start/i }).first().click();
    // The running session is persisted under yt-state:pomodoro:session;
    // wait for that write before reloading.
    await expect
      .poll(
        () =>
          page.evaluate(
            () => localStorage.getItem("yt-state:pomodoro:session") !== null,
          ),
        { timeout: 10_000 },
      )
      .toBe(true);
    await page.reload();
    // Restored and still counting: the display leaves the idle 25:00
    // and the Pause control is back. Before the Phase U boot fix this
    // reload threw React #418 (the boot ran during render).
    await expect
      .poll(
        async () => page.locator(".yt-big-display").first().textContent(),
        { timeout: 10_000 },
      )
      .not.toMatch(/^25:00/);
    await expect(
      page.getByRole("button", { name: /pause/i }).first(),
    ).toBeVisible();
    expect(pageErrors).toEqual([]);
  });

  test("paint: stroke drawn while a restore is in flight survives; undo/redo state persists", async ({ page }) => {
    const pageErrors: string[] = [];
    page.on("pageerror", (e) => pageErrors.push(String(e)));
    // The canvas is taller than the default viewport; a taller
    // viewport keeps every stroke's mouse coordinates on-screen
    // (off-viewport coordinates never reach the canvas).
    await page.setViewportSize({ width: 1280, height: 1000 });
    await gotoTool(page, "https://paint.yunedia.com/");
    const canvas = page.locator("canvas").first();

    const savedBlobHasInk = (fx: number, fy: number, fw: number, fh: number) =>
      page.evaluate(
        ({ fx, fy, fw, fh }) =>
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
              get.onsuccess = async () => {
                // Stored form differs by engine (see @yunedia/state
                // idbPut): a Blob, or an ArrayBuffer + blobType record
                // on WebKit. Normalize to a Blob before decoding.
                const rec = get.result as
                  | { value?: unknown; blobType?: string }
                  | undefined;
                let blob: Blob | null = null;
                if (rec?.value instanceof Blob) blob = rec.value;
                else if (rec?.value instanceof ArrayBuffer)
                  blob = new Blob([rec.value], {
                    type: rec.blobType ?? "image/png",
                  });
                if (!blob) return resolve(false);
                try {
                  const bmp = await createImageBitmap(blob);
                  const off = document.createElement("canvas");
                  off.width = bmp.width;
                  off.height = bmp.height;
                  const ctx = off.getContext("2d")!;
                  ctx.drawImage(bmp, 0, 0);
                  const x0 = Math.floor(bmp.width * fx);
                  const y0 = Math.floor(bmp.height * fy);
                  const w = Math.max(1, Math.floor(bmp.width * fw));
                  const h = Math.max(1, Math.floor(bmp.height * fh));
                  const data = ctx.getImageData(x0, y0, w, h).data;
                  let ink = false;
                  for (let i = 0; i < data.length; i += 4 * 31) {
                    if (
                      (data[i + 3] ?? 0) > 0 &&
                      !(
                        (data[i] ?? 0) > 245 &&
                        (data[i + 1] ?? 0) > 245 &&
                        (data[i + 2] ?? 0) > 245
                      )
                    ) {
                      ink = true;
                      break;
                    }
                  }
                  resolve(ink);
                } catch {
                  resolve(false);
                }
              };
              get.onerror = () => resolve(false);
            };
            req.onerror = () => resolve(false);
          }),
        { fx, fy, fw, fh },
      );

    const canvasRegionInk = (fx: number, fy: number, fw: number, fh: number) =>
      page.evaluate(
        ({ fx, fy, fw, fh }) => {
          const c = document.querySelector("canvas") as HTMLCanvasElement;
          const ctx = c.getContext("2d")!;
          const x0 = Math.floor(c.width * fx);
          const y0 = Math.floor(c.height * fy);
          const w = Math.max(1, Math.floor(c.width * fw));
          const h = Math.max(1, Math.floor(c.height * fh));
          const data = ctx.getImageData(x0, y0, w, h).data;
          let n = 0;
          for (let i = 0; i < data.length; i += 4 * 31) {
            if (
              (data[i + 3] ?? 0) > 0 &&
              !(
                (data[i] ?? 0) > 245 &&
                (data[i + 1] ?? 0) > 245 &&
                (data[i + 2] ?? 0) > 245
              )
            ) {
              n++;
            }
          }
          return n;
        },
        { fx, fy, fw, fh },
      );

    const drawStroke = async (
      x0: number,
      y0: number,
      x1: number,
      y1: number,
    ) => {
      await page.mouse.move(x0, y0);
      await page.mouse.down();
      await page.mouse.move(x1, y1, { steps: 12 });
      await page.mouse.up();
    };

    // Stroke A in the top-left region; wait for its save to land.
    // (Scroll first: the canvas is taller than the viewport, and
    // mouse coordinates outside the viewport never reach it.)
    await canvas.scrollIntoViewIfNeeded();
    let box = await canvas.boundingBox();
    expect(box).toBeTruthy();
    await drawStroke(box!.x + 40, box!.y + 40, box!.x + 170, box!.y + 120);
    await expect
      .poll(() => savedBlobHasInk(0.02, 0.02, 0.3, 0.3), { timeout: 15_000 })
      .toBe(true);

    // Reload and draw stroke B in the bottom-right the moment the
    // island is interactive: the IndexedDB restore of stroke A is
    // still in flight, which is exactly the window in which the U2b
    // data-loss bug dropped the first save. Whichever side wins the
    // race, stroke B must survive: if the restore lands first, B is
    // drawn over A; if B lands first, the restore deliberately never
    // clobbers a drawing the user already started (Paint checks
    // userDrewRef before applying the snapshot) — and B's own save,
    // re-armed by the U2b fix until the restore finished, persists
    // it. Stroke A's presence after this reload is therefore NOT
    // asserted here (it depends on the race); A alone is covered by
    // the previous test.
    await page.reload();
    await waitForHydration(page);
    await canvas.scrollIntoViewIfNeeded();
    box = await canvas.boundingBox();
    expect(box).toBeTruthy();
    await drawStroke(
      box!.x + box!.width - 190,
      box!.y + box!.height - 140,
      box!.x + box!.width - 50,
      box!.y + box!.height - 50,
    );
    await expect
      .poll(() => savedBlobHasInk(0.66, 0.66, 0.32, 0.32), {
        timeout: 15_000,
      })
      .toBe(true);

    await page.reload();
    await expect
      .poll(() => canvasRegionInk(0.66, 0.66, 0.32, 0.32), {
        timeout: 15_000,
      })
      .toBeGreaterThan(0);

    // Undo removes stroke B (it is the newest history entry in both
    // race outcomes), redo brings it back, and the post-redo canvas
    // is the state that must persist across a reload.
    await page.getByRole("button", { name: /undo/i }).click();
    await expect
      .poll(() => canvasRegionInk(0.66, 0.66, 0.32, 0.32), {
        timeout: 10_000,
      })
      .toBe(0);
    await page.getByRole("button", { name: /redo/i }).click();
    await expect
      .poll(() => canvasRegionInk(0.66, 0.66, 0.32, 0.32), {
        timeout: 10_000,
      })
      .toBeGreaterThan(0);
    await expect
      .poll(() => savedBlobHasInk(0.66, 0.66, 0.32, 0.32), {
        timeout: 15_000,
      })
      .toBe(true);
    await page.reload();
    await expect
      .poll(() => canvasRegionInk(0.66, 0.66, 0.32, 0.32), {
        timeout: 15_000,
      })
      .toBeGreaterThan(0);
    expect(pageErrors).toEqual([]);
  });
});
