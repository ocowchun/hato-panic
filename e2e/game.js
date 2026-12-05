import { expect } from "@playwright/test";

export async function openGame(page) {
  await page.clock.install({ time: new Date("2026-01-01T12:00:00Z") });
  await page.clock.pauseAt(new Date("2026-01-01T12:01:00Z"));
  await page.addInitScript(() => { Math.random = () => .9; });
  await page.goto("/");
}

export async function aimAt(page, x, y) {
  const garden = page.locator("#garden");
  const bounds = await garden.boundingBox();
  if (!bounds) throw new Error("The garden canvas is not visible");
  return {
    x: bounds.x + x * bounds.width / 480,
    y: bounds.y + y * bounds.height / 300,
  };
}

export async function finishRound(page) {
  await page.clock.runFor(46_000);
  await expect(page.locator("#time")).toHaveText("0:00");
  await expect(page.getByRole("button", { name: "Retry" })).toBeVisible();
}
