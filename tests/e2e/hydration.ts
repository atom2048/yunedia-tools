import type { Page } from "@playwright/test";

/**
 * Astro islands hydrate asynchronously after page load. Interacting
 * with a React controlled input before hydration completes loses the
 * input: the page accepts the fill, then hydration re-renders from
 * component state and silently discards it (and a click can land
 * before its handler exists). Under CI load this raced nearly every
 * functional test in run 43944487585 — fills produced empty-string
 * results and untouched defaults — while the same steps passed on a
 * fast local machine. Tests that interact with a tool must wait for
 * hydration first; assertions are unchanged.
 *
 * A hydrated astro-island carries React's container key
 * (`__reactContainer$…`) as an own property of the element; before
 * hydration it does not. Every island in this project uses
 * client="load", so all islands on a page hydrate without scrolling.
 * A page with no islands passes immediately.
 */
export async function waitForHydration(page: Page): Promise<void> {
  await page.waitForFunction(
    () =>
      [...document.querySelectorAll("astro-island")].every((el) =>
        Object.keys(el).some((k) => k.startsWith("__reactContainer")),
      ),
    undefined,
    { timeout: 15_000 },
  );
}

/** page.goto + wait until every island on the page has hydrated. */
export async function gotoTool(page: Page, url: string): Promise<void> {
  await page.goto(url);
  await waitForHydration(page);
}
