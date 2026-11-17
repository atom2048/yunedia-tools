import { test, expect } from "@playwright/test";

/**
 * Cross-subdomain preference persistence for Yunedia Tools.
 *
 * Runs against the PRODUCTION URLs on purpose: the behavior under test
 * (a settings cookie shared on Domain=.yunedia.com, locale-aware links,
 * pre-paint theme application) only exists across the real subdomains.
 * The weekly audit workflow runs this suite on Chromium, Firefox and
 * WebKit; it can also be run manually with `pnpm test:e2e`.
 */

const PORTAL = "https://tools.yunedia.com";
const CALC = "https://calc.yunedia.com";
const STOPWATCH = "https://stopwatch.yunedia.com";

async function themeOf(page: import("@playwright/test").Page) {
  return page.evaluate(() => ({
    theme: document.documentElement.dataset.theme,
    mode: document.documentElement.dataset.themeMode,
    lang: document.documentElement.lang,
  }));
}

test.describe("language persistence", () => {
  test("choosing Japanese once carries across tools and navigation", async ({ page }) => {
    await page.goto(PORTAL + "/");
    // Language menu -> Japanese version of this page.
    await page.locator(".yt-lang summary").first().click();
    await page.locator('[data-yt-lang="ja"]').click();
    await expect(page).toHaveURL(/tools\.yunedia\.com\/ja\//);
    expect((await themeOf(page)).lang).toBe("ja-JP");

    // A tool card now leads to the Japanese version of that tool.
    // (UI-4: the card is a wrapper div; the link inside it carries
    // .yt-tool-card-link — the star toggle is a separate button.)
    await page.locator('a.yt-tool-card-link[href*="clock.yunedia.com"]').first().click();
    await expect(page).toHaveURL(/clock\.yunedia\.com\/ja\//);

    // Reload keeps Japanese (URL + shared cookie agree).
    await page.reload();
    await expect(page).toHaveURL(/\/ja\//);
    expect((await themeOf(page)).lang).toBe("ja-JP");
  });

  test("saved language steers navigation links on other subdomains", async ({ page, context }) => {
    await context.addCookies([
      {
        name: "yunedia-tools-prefs",
        value: encodeURIComponent(JSON.stringify({ v: 1, lang: "ja", theme: "system" })),
        domain: ".yunedia.com",
        path: "/",
        secure: true,
        sameSite: "Lax",
      },
    ]);
    // Land on an explicit English URL: the page itself must NOT redirect.
    await page.goto(CALC + "/");
    await expect(page).toHaveURL(CALC + "/");
    expect((await themeOf(page)).lang).toBe("en-US");
    // But the "All tools" navigation follows the saved language.
    const href = await page.locator(".yt-nav a").first().getAttribute("href");
    expect(href).toContain("tools.yunedia.com/ja/");
  });
});

test.describe("theme persistence", () => {
  test("dark mode chosen on the portal survives across subdomains and reloads", async ({ page }) => {
    await page.goto(PORTAL + "/");
    await page.locator(".yt-theme summary").click();
    await page.locator('[data-yt-theme-mode="dark"]').click();
    expect((await themeOf(page)).theme).toBe("dark");

    await page.goto(STOPWATCH + "/");
    expect((await themeOf(page)).theme).toBe("dark");
    await page.reload();
    expect((await themeOf(page)).theme).toBe("dark");

    // And back to light, verified on yet another subdomain.
    await page.locator(".yt-theme summary").click();
    await page.locator('[data-yt-theme-mode="light"]').click();
    await page.goto(CALC + "/");
    expect((await themeOf(page)).theme).toBe("light");
  });

  test("language and theme choices do not interfere", async ({ page }) => {
    await page.goto(PORTAL + "/");
    await page.locator(".yt-theme summary").click();
    await page.locator('[data-yt-theme-mode="dark"]').click();
    await page.locator(".yt-lang summary").first().click();
    await page.locator('[data-yt-lang="ko"]').click();
    await expect(page).toHaveURL(/\/ko\//);
    const state = await themeOf(page);
    expect(state.theme).toBe("dark");
    expect(state.lang).toBe("ko-KR");
  });

  test("system mode follows the OS color scheme", async ({ page }) => {
    await page.emulateMedia({ colorScheme: "dark" });
    await page.goto(PORTAL + "/");
    await page.locator(".yt-theme summary").click();
    await page.locator('[data-yt-theme-mode="system"]').click();
    const state = await themeOf(page);
    expect(state.mode).toBe("system");
    expect(state.theme).toBe("dark");
    await page.emulateMedia({ colorScheme: "light" });
    // The scheme change reaches the page asynchronously (the theme
    // script reacts to a matchMedia "change" event, and emulation
    // itself is applied asynchronously in some engines), so poll for
    // the flip instead of reading once - a single immediate read raced
    // under CI load and intermittently saw the stale scheme.
    await expect
      .poll(async () => (await themeOf(page)).theme)
      .toBe("light");
  });

  test("the settings cookie is scoped, secure and minimal", async ({ page, context }) => {
    await page.goto(PORTAL + "/");
    await page.locator(".yt-theme summary").click();
    await page.locator('[data-yt-theme-mode="dark"]').click();
    const cookies = await context.cookies();
    const pref = cookies.find((c) => c.name === "yunedia-tools-prefs");
    expect(pref).toBeTruthy();
    expect(pref!.domain).toBe(".yunedia.com");
    expect(pref!.secure).toBe(true);
    expect(pref!.sameSite).toBe("Lax");
    expect(pref!.expires).toBeGreaterThan(Date.now() / 1000 + 60 * 60 * 24 * 300);
    const parsed = JSON.parse(decodeURIComponent(pref!.value));
    // The cookie stores ONLY the settings the user explicitly picked
    // (that is the design stated in the writer, BaseLayout.astro):
    // this flow picked a theme and no language, so "lang" is absent.
    expect(Object.keys(parsed).sort()).toEqual(["theme", "v"]);
    expect(parsed.theme).toBe("dark");

    // Picking a language afterwards adds "lang" - and must not drop
    // the theme picked before.
    await page.locator(".yt-lang summary").first().click();
    await page.locator('[data-yt-lang="ja"]').click();
    await expect(page).toHaveURL(/\/ja\//);
    const cookies2 = await context.cookies();
    const pref2 = cookies2.find((c) => c.name === "yunedia-tools-prefs");
    const parsed2 = JSON.parse(decodeURIComponent(pref2!.value));
    expect(Object.keys(parsed2).sort()).toEqual(["lang", "theme", "v"]);
    expect(parsed2.lang).toBe("ja");
    expect(parsed2.theme).toBe("dark");
  });
});

test.describe("assets and rendering", () => {
  test("every app home page loads its stylesheet and applies a theme before load completes", async ({ page }) => {
    const subs = ["tools", "clock", "memo", "qr", "calc", "dev", "pdf", "color", "study", "random", "audio", "finance", "ai", "schedule", "file", "map"];
    for (const sub of subs) {
      const failed: string[] = [];
      page.on("response", (res) => {
        if (res.status() >= 400 && /\.(css|js|svg|png|woff2?)(\?|$)/.test(res.url())) failed.push(res.url());
      });
      await page.goto(`https://${sub}.yunedia.com/`);
      const state = await themeOf(page);
      expect(state.theme, sub).toMatch(/light|dark/);
      const cssHref = await page.locator('link[rel="stylesheet"]').first().getAttribute("href");
      expect(cssHref, sub).toBeTruthy();
      expect(failed, sub).toEqual([]);
    }
  });
});
