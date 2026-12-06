import { expect, test } from "@playwright/test";
import { aimAt, finishRound, openGame } from "./game.js";

test.beforeEach(async ({ page }) => {
  await openGame(page);
  await page.getByRole("button", { name: "Start afternoon" }).tap();
});

async function shootWithTouch(page, x, y) {
  const aim = await aimAt(page, x, y);
  await page.touchscreen.tap(aim.x, aim.y);
}

test("a tap shoos the first walking pigeon on the scaled canvas", async ({ page }) => {
  await page.clock.runFor(3350);
  await shootWithTouch(page, 110, 257);
  await expect(page.locator("#shooed")).toHaveText("1");
  await expect(page.locator("#ammo-count")).toHaveText("2/3");
  await expect(page.locator("#broken")).toHaveText("0");
});

test("the reload tray and full Shopping Street damage postcard fit at 320 px", async ({ page }) => {
  await finishRound(page);
  await page.getByRole("button", { name: "Next level" }).tap();
  await page.getByRole("button", { name: "Start level" }).tap();
  const tray = await page.locator(".reload-tray").boundingBox();
  const { width, height } = page.viewportSize();
  expect(tray.x).toBeGreaterThanOrEqual(0);
  expect(tray.x + tray.width).toBeLessThanOrEqual(width);
  expect(tray.y + tray.height).toBeLessThanOrEqual(height);

  for (const [index, point] of [[416, 226], [441, 237], [454, 229], [102, 226], [244, 214]].entries()) {
    if (index >= 3) {
      // Playwright exposes taps on mobile WebKit. Reload via the keyboard controls for this layout test.
      await page.getByRole("button", { name: "Ammo box, pick up a pellet" }).focus();
      await page.keyboard.press("Enter");
      await page.keyboard.press("Enter");
    }
    await shootWithTouch(page, ...point);
    await expect(page.locator("#broken")).toHaveText(String(index + 1));
  }
  await finishRound(page);
  await expect(page.locator("#damage")).toHaveText("3 beer bottles, Ceramic tanuki, and Glazed planter");
  await expect(page.locator("#personal-best")).toHaveText("New best · 0 shooed · Messy");
  await expect(page.locator("#postcard-note")).toHaveText("The pigeons heard last call.");
  await expect(page.getByRole("heading", { name: "Last call comes early" })).toBeVisible();
  await expect(page.locator("#garden")).toBeHidden();
  const portrait = await page.locator("#postcard-pigeon").boundingBox();
  const headline = await page.locator("#verdict").boundingBox();
  const retry = await page.getByRole("button", { name: "Retry" }).boundingBox();
  const next = await page.getByRole("button", { name: "Next level" }).boundingBox();
  const finishedTray = await page.locator(".reload-tray").boundingBox();
  expect(portrait.width).toBeGreaterThan(220);
  expect(portrait.y).toBeLessThan(headline.y);
  expect(retry.y + retry.height).toBeLessThanOrEqual(finishedTray.y);
  expect(next.y + next.height).toBeLessThanOrEqual(height);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
});

test("tapping a dropped box collects it without a second shot", async ({ page }) => {
  await page.evaluate(() => { Math.random = () => .1; });
  await page.clock.runFor(3350);
  await shootWithTouch(page, 110, 257);
  await expect(page.locator("#ammo-count")).toHaveText("2/3");
  await page.getByRole("button", { name: "Collect clockwork ammo box" }).tap();
  await expect(page.locator("#ammo-count")).toHaveText("3/3");
  await expect(page.locator("#shooed")).toHaveText("1");
  await expect(page.locator("#broken")).toHaveText("0");
});
