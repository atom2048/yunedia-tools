import { test, expect } from "@playwright/test";
import { gotoTool } from "./hydration";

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
 * - Password Generator asserts character-class and length PROPERTIES
 *   of the output (never a fixed value) plus the entropy readout,
 *   which is derived deterministically from pool size and length.
 * - Split Bill and the health calculators format numbers with Intl in
 *   the page locale; the tests run on the English pages and assert the
 *   en-US grouped forms.
 *
 * Runs against production URLs, like the rest of this suite.
 */

test.describe("calculator", () => {
  test("7 + 8 evaluates to 15 via the on-screen keypad", async ({ page }) => {
    await gotoTool(page, "https://calc.yunedia.com/");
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
    await gotoTool(page, "https://calc.yunedia.com/unit-converter/");
    await page.locator("#unit-from").selectOption("kilometer");
    await page.locator("#unit-to").selectOption("meter");
    await page.locator("#unit-value").fill("1");
    const display = page.locator(".yt-big-display").first();
    await expect(display).toHaveText(/1 Kilometer = 1,?000 Meter/);
  });
});

test.describe("JSON formatter", () => {
  test("invalid JSON reports an error; valid JSON formats", async ({ page }) => {
    await gotoTool(page, "https://dev.yunedia.com/json/");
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
    await gotoTool(page, "https://qr.yunedia.com/");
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
    await gotoTool(page, "https://timer.yunedia.com/");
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

    await gotoTool(page, "https://study.yunedia.com/flashcards/");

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

test.describe("character counter", () => {
  test("counts characters and words of the entered text", async ({ page }) => {
    await gotoTool(page, "https://text.yunedia.com/");
    await page.locator("#tc-input").fill("the quick brown fox");

    // Stat cards render the value in the first div and the label in a
    // .yt-muted div; find each card by its exact label.
    const stat = (label: string) =>
      page
        .locator(".yt-card", {
          has: page.locator(".yt-muted", { hasText: label }),
        })
        .locator("div")
        .first();
    await expect(stat("Characters")).toHaveText("19");
    await expect(stat("Words")).toHaveText("4");
  });
});

test.describe("password generator", () => {
  test("output honors the selected length and character classes", async ({ page }) => {
    await gotoTool(page, "https://dev.yunedia.com/password/");
    const output = page.locator("#pw-output");

    // Defaults: length 20, all four classes on, "at least one of each"
    // on, so the password must contain every class. Pool is 83 chars
    // (26+26+10+21), so the entropy readout is
    // round(20 * log2(83)) = 128 bits.
    // The initial password is generated by a mount effect (random
    // passwords are never server-rendered, so the SSR output is
    // empty); wait for it instead of reading the output immediately.
    await expect(output).toHaveValue(/^[\s\S]{20}$/);
    const initial = await output.inputValue();
    expect(initial).toHaveLength(20);
    expect(initial).toMatch(/[a-z]/);
    expect(initial).toMatch(/[A-Z]/);
    expect(initial).toMatch(/[0-9]/);
    // The generator's symbol set is "!@#$%^&*()-_=+[]{}<>?"
    // (packages/core-dev). Inside a character class the set's "]"
    // must be escaped: unescaped, it closed the class early and the
    // rest of the pattern spilled out as literals, so the old regex
    // only matched e.g. "#{}<]" and could never pass. ("[" needs no
    // escape inside a class.)
    expect(initial).toMatch(/[!@#$%^&*()\-_=+[\]{}<>?]/);
    await expect(page.locator("p[role='status']")).toContainText("128 bits");

    // A fresh generation must differ from the previous one (fresh
    // CSPRNG output, not a cached or re-derived value) and must still
    // honor the selected length and every enabled class.
    await page.getByRole("button", { name: "Generate", exact: true }).click();
    await expect
      .poll(async () => (await output.inputValue()) !== initial, {
        timeout: 10_000,
      })
      .toBe(true);
    const second = await output.inputValue();
    expect(second).toHaveLength(20);
    expect(second).toMatch(/[a-z]/);
    expect(second).toMatch(/[A-Z]/);
    expect(second).toMatch(/[0-9]/);
    expect(second).toMatch(/[!@#$%^&*()\-_=+[\]{}<>?]/);

    // Checkbox order in the component: lowercase, uppercase, digits,
    // symbols, exclude-ambiguous, require-each. Leave lowercase only
    // and shorten to 16: the regenerated password must be pure [a-z].
    const boxes = page.locator('input[type="checkbox"]');
    await boxes.nth(1).uncheck(); // uppercase
    await boxes.nth(2).uncheck(); // digits
    await boxes.nth(3).uncheck(); // symbols
    await page.locator('input[aria-label^="Length"]').fill("16");
    await expect(output).toHaveValue(/^[a-z]{16}$/);
    // round(16 * log2(26)) = 75 bits.
    await expect(page.locator("p[role='status']")).toContainText("75 bits");
  });
});

test.describe("document scan", () => {
  test("loads with its image file input ready", async ({ page }) => {
    await gotoTool(page, "https://image.yunedia.com/scan/");
    await expect(page.locator("h1").first()).toBeVisible();
    const input = page.locator(".ytui-dropzone input[type=\"file\"]");
    await expect(input).toBeAttached();
    await expect(input).toHaveAttribute("accept", "image/*");
    await expect(input).toBeEnabled();
  });
});

test.describe("stopwatch", () => {
  test("start records a lap; reset clears it", async ({ page }) => {
    await gotoTool(page, "https://stopwatch.yunedia.com/");
    const display = page.locator(".yt-big-display").first();
    await expect(display).toHaveText("00:00.00");
    await expect(page.getByText("No laps yet.")).toBeVisible();

    await page.getByRole("button", { name: "Start", exact: true }).click();
    await page.waitForTimeout(1200);
    await page.getByRole("button", { name: "Lap", exact: true }).click();

    const lapRows = page.locator("table.yt-table tbody tr");
    await expect(lapRows).toHaveCount(1);
    await expect(lapRows.first()).toContainText(/00:0[01]\./);
    await expect(page.getByText("No laps yet.")).toHaveCount(0);

    await page.getByRole("button", { name: "Stop", exact: true }).click();
    await page.getByRole("button", { name: "Reset", exact: true }).click();
    await expect(display).toHaveText("00:00.00");
    await expect(page.getByText("No laps yet.")).toBeVisible();
  });
});

test.describe("pomodoro", () => {
  test("a 1-minute focus session counts down from 01:00", async ({ page }) => {
    await gotoTool(page, "https://timer.yunedia.com/pomodoro/");
    const display = page.locator(".yt-big-display").first();
    // Default focus length is 25 minutes.
    await expect(display).toHaveText("25:00");

    // While idle, changing the focus length re-derives the display.
    await page.locator("#yt-p-focus").fill("1");
    await expect(display).toHaveText("01:00");

    await page.getByRole("button", { name: "Start", exact: true }).click();
    await expect(
      page.getByRole("button", { name: "Pause", exact: true }),
    ).toBeVisible();
    await page.waitForTimeout(1300);
    await expect(display).toHaveText(/^00:5[0-9]$/);
  });
});

test.describe("base64", () => {
  test("encodes text and decodes it back", async ({ page }) => {
    await gotoTool(page, "https://dev.yunedia.com/base64/");
    await page.locator("#b64-input").fill("hello world");
    await page.getByRole("button", { name: "Encode text", exact: true }).click();
    await expect(page.locator("#b64-output")).toHaveValue("aGVsbG8gd29ybGQ=");

    await page.locator("#b64-input").fill("aGVsbG8gd29ybGQ=");
    await page
      .getByRole("button", { name: "Decode to text", exact: true })
      .click();
    await expect(page.locator("#b64-output")).toHaveValue("hello world");
  });
});

test.describe("url encode", () => {
  test("component-encodes reserved characters", async ({ page }) => {
    await gotoTool(page, "https://dev.yunedia.com/url-encode/");
    await page.locator("#url-input").fill("a b&c=d");
    await page.getByRole("button", { name: "Encode", exact: true }).click();
    await expect(page.locator("#url-output")).toHaveValue("a%20b%26c%3Dd");
  });
});

test.describe("hash", () => {
  test('SHA-256 of "abc" matches the published digest', async ({ page }) => {
    await gotoTool(page, "https://dev.yunedia.com/hash/");
    await page.locator("#hash-text").fill("abc");
    await page
      .getByRole("button", { name: "Compute hashes", exact: true })
      .click();
    const row = page
      .locator("table.yt-table tbody tr")
      .filter({ hasText: "SHA-256" });
    await expect(row.locator("code")).toHaveText(
      "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad",
    );
  });
});

test.describe("uuid", () => {
  test("generates RFC 4122 version-4 UUIDs, in bulk on request", async ({ page }) => {
    await gotoTool(page, "https://dev.yunedia.com/uuid/");
    const output = page.locator("#uuid-output");
    const v4 = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

    // The component's default batch size is 5 (it has been since the
    // tool shipped); the single-UUID phase sets the count explicitly.
    await page.locator("#uuid-count").fill("1");
    await page.getByRole("button", { name: "Generate", exact: true }).click();
    await expect(output).toHaveValue(v4);

    await page.locator("#uuid-count").fill("5");
    await page.getByRole("button", { name: "Generate", exact: true }).click();
    const lines = (await output.inputValue()).split("\n").filter(Boolean);
    expect(lines).toHaveLength(5);
    for (const line of lines) expect(line).toMatch(v4);
  });
});

test.describe("contrast checker", () => {
  test("black on white reports the maximum ratio 21:1", async ({ page }) => {
    await gotoTool(page, "https://color.yunedia.com/contrast/");
    // Background defaults to #ffffff; set the text color to black.
    await page.locator("#yt-cc-fg").fill("#000000");
    await expect(page.locator(".yt-big-display").first()).toHaveText("21:1");
  });
});

test.describe("health calculators (BMI)", () => {
  test("170 cm and 70 kg gives BMI 24.2 in the normal range", async ({ page }) => {
    await gotoTool(page, "https://health.yunedia.com/");
    await page.locator("#yt-health-age").fill("30");
    await page.locator("#yt-health-height").fill("170");
    await page.locator("#yt-health-weight").fill("70");
    const result = page.locator("div[aria-live='polite']");
    await expect(result).toContainText("24.2");
    await expect(result).toContainText("Normal range");
  });
});

test.describe("split bill", () => {
  test("10,000 split 4 ways is 2,500 per person", async ({ page }) => {
    await gotoTool(page, "https://calc.yunedia.com/split/");
    await page.locator("#split-total").fill("10000");
    await page.locator("#split-people").fill("4");
    await expect(page.locator(".yt-big-display").first()).toContainText(
      "2,500",
    );
  });
});

test.describe("markdown preview", () => {
  test("bold markdown renders as a <strong> element", async ({ page }) => {
    await gotoTool(page, "https://dev.yunedia.com/markdown/");
    await page.locator("#md-input").fill("**bold-e2e-marker**");
    await expect(
      page.locator("div.yt-card strong", { hasText: "bold-e2e-marker" }),
    ).toBeVisible();
  });
});

test.describe("data convert", () => {
  test("CSV input converts to a JSON array of string fields", async ({ page }) => {
    await gotoTool(page, "https://dev.yunedia.com/convert/");
    await page.locator("#dc-in-format").selectOption("csv");
    await page.locator("#dc-out-format").selectOption("json");
    await page.locator("#dc-input").fill("name,age\nAda,36\nBob,41");
    await page.getByRole("button", { name: "Convert", exact: true }).click();
    const output = page.locator("#dc-output");
    await expect(output).toHaveValue(/"name": "Ada"/);
    // csvToJson keeps every field a string; "36" must stay quoted.
    await expect(output).toHaveValue(/"age": "36"/);
    await expect(output).toHaveValue(/"name": "Bob"/);
  });
});
