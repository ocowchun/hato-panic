import { expect, test } from "@playwright/test";
import { aimAt, finishRound, openGame } from "./game.js";

test.beforeEach(async ({ page }) => {
  await openGame(page);
  await page.getByRole("button", { name: "Start afternoon" }).click();
});

async function shoot(page, x, y) {
  const aim = await aimAt(page, x, y);
  await page.mouse.click(aim.x, aim.y);
}

async function dragPellet(page, destination) {
  const box = await page.getByRole("button", { name: "Ammo box, pick up a pellet" }).boundingBox();
  if (!box) throw new Error("The ammo box is not visible");
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(destination.x, destination.y, { steps: 5 });
  await page.mouse.up();
}

test("shows the empty hint and loads one pellet only on a valid drop", async ({ page }) => {
  for (let i = 0; i < 3; i++) await shoot(page, 40, 130);
  const ammo = page.locator("#ammo-count");
  const status = page.getByRole("status");
  await expect(ammo).toHaveText("0/3");
  await expect(status).toHaveText("Out of ammo. Drag to reload.");

  await dragPellet(page, await aimAt(page, 40, 130));
  await expect(status).toHaveText("Missed. Drag again.");
  await expect(ammo).toHaveText("0/3");

  const slot = await page.getByRole("button", { name: "Reload slot, place pellet" }).boundingBox();
  if (!slot) throw new Error("The reload slot is not visible");
  await dragPellet(page, { x: slot.x + slot.width / 2, y: slot.y + slot.height / 2 });
  await expect(status).toHaveText("Pellet loaded");
  await expect(ammo).toHaveText("1/3");
});

test("lets keyboard players pick up, cancel, and place a pellet", async ({ page }) => {
  await page.clock.runFor(3350);
  await page.keyboard.press("Space");
  await expect(page.locator("#shooed")).toHaveText("1");
  await expect(page.locator("#ammo-count")).toHaveText("2/3");
  const box = page.getByRole("button", { name: "Ammo box, pick up a pellet" });
  const slot = page.getByRole("button", { name: "Reload slot, place pellet" });

  await page.keyboard.press("Tab");
  await expect(box).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(slot).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(box).toBeFocused();
  await expect(page.locator("#ammo-count")).toHaveText("2/3");

  await page.keyboard.press("Enter");
  await page.keyboard.press("Enter");
  await expect(page.locator("#ammo-count")).toHaveText("3/3");
  await expect(page.locator("#garden")).toBeFocused();
});

for (const { facing, shotX, direction } of [
  { facing: "left", shotX: 115, direction: -1 },
  { facing: "right", shotX: 108, direction: 1 },
]) {
  test(`draws the dodge and grin facing ${facing} while keeping the bird in play`, async ({ page }) => {
    await page.evaluate(() => {
      Math.random = () => .04;
      const drawImage = CanvasRenderingContext2D.prototype.drawImage;
      window.dodgeFrames = [];
      CanvasRenderingContext2D.prototype.drawImage = function (image, ...args) {
        if (image instanceof HTMLImageElement && /\/dodge(?:-[^/]+)?\.png$/.test(new URL(image.currentSrc).pathname)) {
          window.dodgeFrames.push({ frame: args[0] / 40, direction: this.getTransform().a });
        }
        drawImage.call(this, image, ...args);
      };
    });
    await page.clock.runFor(3350);
    const teapotPixel = () => page.locator("#garden").evaluate(canvas =>
      Array.from(canvas.getContext("2d").getImageData(129, 255, 1, 1).data));
    const intactTeapot = await teapotPixel();
    await shoot(page, shotX, 257);
    await expect(page.locator("#ammo-count")).toHaveText("2/3");
    await expect(page.locator("#shooed")).toHaveText("0");

    for (const [elapsed, frame] of [[32, 0], [48, 1], [64, 2], [96, 3]]) {
      await page.clock.runFor(elapsed);
      expect(await page.evaluate(() => window.dodgeFrames.at(-1))).toEqual({ frame, direction });
    }
    expect(await teapotPixel()).toEqual(intactTeapot);

    await page.keyboard.press("Space");
    await expect(page.locator("#shooed")).toHaveText("1");
    await expect(page.locator("#ammo-count")).toHaveText("1/3");
    await expect(page.locator("#broken")).toHaveText("0");
  });
}

test("raises and holds the warning tail in both directions without changing splat timing or cover", async ({ page }) => {
  await page.evaluate(() => {
    const drawImage = CanvasRenderingContext2D.prototype.drawImage;
    window.warningPoses = [];
    CanvasRenderingContext2D.prototype.drawImage = function (image, ...args) {
      if (image instanceof HTMLImageElement && /\/warning(?:-[^/]+)?\.png$/.test(new URL(image.currentSrc).pathname)) {
        const { a, e, f } = this.getTransform();
        const frame = args[0] / 40;
        const previous = window.warningPoses.at(-1);
        if (previous?.frame !== frame || previous.direction !== a) {
          window.warningPoses.push({ frame, direction: a, x: e, y: f });
        }
      }
      drawImage.call(this, image, ...args);
    };
  });

  const poses = () => page.evaluate(() => window.warningPoses);
  const teapotPixel = () => page.locator("#garden").evaluate(canvas =>
    Array.from(canvas.getContext("2d").getImageData(131, 255, 1, 1).data));
  const intactTeapot = await teapotPixel();
  await page.clock.runFor(6650);
  expect(await poses()).toEqual([]);
  await page.clock.runFor(450);
  const rightFacing = await poses();
  expect(rightFacing.map(pose => pose.frame)).toEqual([0, 1, 2]);
  expect(rightFacing.every(pose => pose.direction === 1)).toBe(true);
  expect(rightFacing.at(-1).x).toBeGreaterThan(131);
  expect(rightFacing.at(-1).x - 131).toBeLessThan(13);
  expect(rightFacing.at(-1).y - 255).toBeLessThan(16);
  expect(await teapotPixel()).toEqual(intactTeapot);

  await page.clock.runFor(800);
  expect(await poses()).toEqual(rightFacing);
  await expect(page.locator("#splats")).toHaveText("0");
  await page.clock.runFor(400);
  await expect(page.locator("#splats")).toHaveText("1");

  await page.clock.runFor(800);
  expect((await poses()).filter(pose => pose.direction === -1).map(pose => pose.frame)).toEqual([0, 1, 2]);
  await expect(page.locator("#broken")).toHaveText("0");
});

test("retries a damaged Veranda, advances after a messy round, and returns from the shrine", async ({ page }) => {
  await shoot(page, 129, 256);
  await finishRound(page);
  await expect(page.locator("#damage")).toHaveText("Teapot");
  await expect(page.locator("#splats")).not.toHaveText("0");
  await page.getByRole("button", { name: "Retry" }).click();
  await expect(page.locator("#time")).toHaveText("0:45");
  await expect(page.locator("#ammo-count")).toHaveText("3/3");
  for (const counter of ["shooed", "splats", "broken"]) await expect(page.locator("#" + counter)).toHaveText("0");
  await shoot(page, 129, 256);
  await expect(page.locator("#broken")).toHaveText("1");

  for (const title of ["Shopping Street", "Hilltop Shrine"]) {
    await finishRound(page);
    await page.getByRole("button", { name: "Next level" }).click();
    await expect(page.getByRole("heading", { name: title })).toBeVisible();
    await page.getByRole("button", { name: "Start level" }).click();
  }
  await finishRound(page);
  await page.getByRole("button", { name: "Back to Veranda" }).click();
  await expect(page.getByRole("heading", { name: "Tea on the veranda" })).toBeVisible();
});

test("debug controls start a level and force a clockwork box for keyboard collection", async ({ page }) => {
  await expect(page.getByRole("group", { name: "Debug controls" })).toHaveCount(0);
  await page.goto("/?debug=1");
  await page.getByRole("combobox").selectOption({ label: "Shopping Street" });
  await page.getByRole("button", { name: "Start selected level" }).click();
  await expect(page.locator("#garden")).toHaveAttribute("aria-label", /Shopping Street/);
  await page.getByLabel("Force next eligible drop").check();
  await page.clock.runFor(3350);
  await page.locator("#garden").focus();
  await page.keyboard.press("Space");
  const box = page.getByRole("button", { name: "Collect clockwork ammo box" });
  await expect(box).toBeVisible();
  await page.getByRole("button", { name: "Empty magazine" }).click();
  await page.keyboard.press("e");
  await expect(box).toBeHidden();
  await expect(page.locator("#ammo-count")).toHaveText("1/3");
  await page.clock.runFor(1050);
  await expect(page.locator("#ammo-count")).toHaveText("2/3");
  await page.clock.runFor(4000);
  await expect(page.locator("#ammo-count")).toHaveText("3/3");
  await expect(page.locator("#reload-status")).toHaveText("Drag to reload");
});

test("the postcard remembers a better round across reloads and labels debug rounds", async ({ page }) => {
  await page.clock.runFor(3350);
  await page.keyboard.press("Space");
  await finishRound(page);
  await expect(page.locator("#personal-best")).toHaveText("New best · 1 shooed · Messy");
  await expect(page.locator("#postcard-note")).toHaveText("The pigeons insist it’s modern art.");

  await page.reload();
  await page.getByRole("button", { name: "Start afternoon" }).click();
  await shoot(page, 129, 256);
  await finishRound(page);
  await expect(page.locator("#personal-best")).toHaveText("Personal best · 1 shooed · Messy");
  await expect(page.locator("#postcard-note")).toHaveText("The teapot requests a transfer.");

  await page.goto("/?debug=1");
  await page.getByRole("button", { name: "Start afternoon" }).click();
  await finishRound(page);
  await expect(page.locator("#personal-best")).toHaveText("Debug round");
});

test("the scorekeeper reveals the result and allows an immediate retry", async ({ page }) => {
  await page.clock.runFor(3350);
  await page.keyboard.press("Space");
  await page.clock.runFor(41_750);
  const retry = page.getByRole("button", { name: "Retry" });
  await expect(retry).toBeVisible();

  const shownShooed = page.locator(".postcard-tally strong").first();
  await expect(shownShooed).toHaveText("0");
  await expect(page.locator("#summary")).toContainText("1 shooed");
  const pigeon = page.locator("#postcard-pigeon");
  const portrait = await pigeon.boundingBox();
  const headline = await page.locator("#verdict").boundingBox();
  expect(portrait.width).toBeGreaterThan(300);
  expect(portrait.x).toBeGreaterThan(headline.x);
  await page.clock.runFor(600);
  const firstPose = await pigeon.evaluate(canvas => canvas.toDataURL());
  await page.clock.runFor(500);
  expect(await pigeon.evaluate(canvas => canvas.toDataURL())).not.toEqual(firstPose);
  await expect(shownShooed).toHaveText("1");
  await retry.click();
  await expect(retry).toBeHidden();
  await expect(page.locator("#time")).toHaveText("0:45");

  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.clock.runFor(3350);
  await page.keyboard.press("Space");
  await page.clock.runFor(41_750);
  await expect(retry).toBeVisible();
  await expect(shownShooed).toHaveText("1");
});
