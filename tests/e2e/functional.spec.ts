import { test, expect } from "@playwright/test";

/**
 * Deep functional tests for key tools: real interaction and real
 * results, not just page loads. Selectors are taken from the component
 * sources (ids, button labels, display classes) so a failure here means
 * the tool's actual behavior regressed, not just its markup.
 *
 * Notes on flows that differ from a naive reading of the UI:
 * - QR Generator renders its preview as a PNG <img> data URL (the SVG
 *   form is produced only for the download button), so the test asserts
 *   the preview image and the payload field rather than a canvas/svg.
 * - Flashcards is covered end to end (create deck -> add card ->
 *   review -> grade) because the whole flow is plain form interaction
 *   backed by IndexedDB; no simplification was needed.
 *
 * Runs against production URLs, like the rest of this suite.
 */

test.describe("calculator", () => {
  test("7 + 8 evaluates to 15 via the on-screen keypad", async ({ page }) => {
    await page.goto("https://calc.yunedia.com/");
    const display = page.locator(".yt-big-display").first();
    await expect(display).toHaveText("0");

    await page.getByRole("button", { name: "7", exact: true }).click();
    await page.getByRole("button", { name: "+", exact: true }).click();
    await page.getByRole("button", { name: "8", exact: true }).click();
    await expect(display).toHaveText("7+8");

    await page.getByRole("button", { name: "=", exact: true }).click();
    await expect(display).toHaveText("15");
  });
});

test.describe("unit converter", () => {
  test("1 kilometer converts to 1000 meters", async ({ page }) => {
    await page.goto("https://calc.yunedia.com/unit-converter/");
    await page.locator("#unit-from").selectOption("kilometer");
    await page.locator("#unit-to").selectOption("meter");
    await page.locator("#unit-value").fill("1");
    const display = page.locator(".yt-big-display").first();
    await expect(display).toHaveText(/1 Kilometer = 1,?000 Meter/);
  });
});

test.describe("JSON formatter", () => {
  test("invalid JSON reports an error; valid JSON formats", async ({ page }) => {
    await page.goto("https://dev.yunedia.com/json/");
    const input = page.locator("#json-input");
    const output = page.locator("#json-output");

    await input.fill('{"a":1,}'); // trailing comma: invalid
    await page.getByRole("button", { name: "Format", exact: true }).click();
    await expect(page.locator("p.yt-error[role='alert']")).toBeVisible();

    await input.fill('{"name":"Yunedia","tools":[1,2,3]}');
    await page.getByRole("button", { name: "Format", exact: true }).click();
    await expect(output).toHaveValue(/"name": "Yunedia"/);
    await expect(output).toHaveValue(/\n {2}"tools": \[/);
    await expect(page.locator("p.yt-error[role='alert']")).toHaveCount(0);
  });
});

test.describe("QR generator", () => {
  test("entering a URL renders a QR preview image and payload", async ({ page }) => {
    await page.goto("https://qr.yunedia.com/");
    await page.locator("#qr-url").fill("https://yunedia.com");

    const preview = page.locator('img[src^="data:image/png"]').first();
    await expect(preview).toBeVisible();
    await expect(page.locator("#qr-payload")).toHaveValue("https://yunedia.com");
    await expect(
      page.locator('a[download="qr-code.png"]'),
    ).toBeVisible();
  });
});

test.describe("timer", () => {
  test("the 1-minute preset chip starts a running timer", async ({ page }) => {
    await page.goto("https://timer.yunedia.com/");
    await page.getByRole("button", { name: "01:00", exact: true }).click();
    // A running timer offers Pause; an idle/finished one offers Start.
    await expect(
      page.getByRole("button", { name: "Pause", exact: true }).first(),
    ).toBeVisible();
  });
});

test.describe("flashcards", () => {
  test("create a deck and card, then complete a review", async ({ page }) => {
    const stamp = Date.now();
    const deckName = `E2E Deck ${stamp}`;
    const front = `capital-of-france-${stamp}`;
    const back = `paris-${stamp}`;

    await page.goto("https://study.yunedia.com/flashcards/");

    // Create the deck: it appears in the list with an empty Review (0)
    // button disabled (nothing due yet).
    await page.locator("#fc-deck-name").fill(deckName);
    await page.getByRole("button", { name: "Add deck", exact: true }).click();
    const row = page.locator("div.yt-card", { hasText: deckName });
    await expect(row).toBeVisible();
    await expect(
      row.getByRole("button", { name: /Review \(0\)/ }),
    ).toBeDisabled();

    // Add one card through the Edit cards view.
    await row.getByRole("button", { name: "Edit cards", exact: true }).click();
    await page.locator("#fc-front").fill(front);
    await page.locator("#fc-back").fill(back);
    await page.getByRole("button", { name: "Add card", exact: true }).click();
    await expect(page.getByText(front, { exact: true })).toBeVisible();

    // Back in the list the new card is due immediately: Review (1) is
    // now enabled.
    await page.getByRole("button", { name: /Back to decks/ }).click();
    const reviewBtn = row.getByRole("button", { name: /Review \(1\)/ });
    await expect(reviewBtn).toBeEnabled();

    // Review shows the card front; grading it "Good" completes the
    // session because it was the only due card.
    await reviewBtn.click();
    const card = page.getByRole("button", {
      name: "Click the card to flip it",
    });
    await expect(card).toContainText(front);
    await page.getByRole("button", { name: "Good", exact: true }).click();
    await expect(
      page.getByText("You have reviewed every card that was due."),
    ).toBeVisible();
  });
});
