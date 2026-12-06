import { isClean } from "./postcard.ts";
import { rect } from "./art/pixels.js";
import { drawPigeon } from "./art/pigeon.js";
import { drawWarningSprite } from "./art/sprites/warning.js";

const expressions = {
  clean: ["blink", "squint", "pout"],
  damage: ["wide", "sideEye", "innocent"],
  best: ["wide", "dizzy", "smug"],
  messy: ["blink", "sideEye", "smug"],
};

function drawFace(ctx, expression) {
  if (!expression) return;
  const pixel = (color, x, y, w, h) => {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
  };
  const ink = '#282537';
  const feather = '#9c9cab';
  const white = '#fff0c6';
  pixel(ink, 3, 2, 12, 10);
  pixel('#67677d', 2, 4, 14, 7);
  pixel(feather, 4, 2, 9, 3);
  pixel('#cc9375', 9, 10, 6, 3);

  if (expression === 'blink' || expression === 'squint') {
    pixel(ink, 4, 7, 5, 1);
    pixel(ink, 11, 6, 4, 1);
    if (expression === 'squint') pixel(white, 12, 7, 3, 1);
    return;
  }

  const wide = expression === 'wide' || expression === 'innocent';
  for (const x of [3, 10]) {
    pixel(white, x, wide ? 4 : 5, 6, wide ? 6 : 4);
    if (expression === 'dizzy') {
      pixel(ink, x + 1, 5, 4, 1);
      pixel(ink, x + 4, 6, 1, 3);
      pixel(ink, x + 2, 8, 3, 1);
    } else {
      const pupil = expression === 'sideEye' || expression === 'smug' ? 1 : 3;
      pixel(ink, x + pupil, 6, 2, 2);
    }
  }

  if (expression === 'wide') pixel(ink, 10, 10, 4, 4);
  if (expression === 'innocent') {
    pixel('#da8e90', 3, 10, 3, 1);
    pixel('#da8e90', 15, 10, 3, 1);
  }
  if (expression === 'pout') {
    pixel(ink, 4, 5, 5, 1);
    pixel(ink, 10, 5, 5, 1);
    pixel(ink, 9, 11, 6, 1);
  }
  if (expression === 'smug') {
    pixel(ink, 9, 10, 7, 3);
    pixel(white, 10, 10, 5, 1);
    pixel(ink, 10, 5, 6, 1);
  }
}

const duration = 1960;

function drawScene(ctx, scene, elapsed) {
  ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  rect(ctx, "#ba9b73", 0, 26, 76, 9);
  rect(ctx, "#9e805f", 0, 31, 76, 1);

  const steps = Math.min(6, Math.floor(elapsed / 140));
  const startled = scene === "best" && elapsed >= 1380 && elapsed < 1600;
  const x = -32 + steps * 7;
  const bob = startled ? -5 : steps < 6 && steps % 2 ? -2 : 0;
  ctx.save();
  ctx.translate(x + 20, 28 + bob);
  if (!drawWarningSprite(ctx, "ordinary", 0)) {
    drawPigeon(ctx, { x: 0, y: 0, state: "walking", kind: "ordinary", face: 1, age: 0 });
  }
  ctx.translate(1, -23);
  if (elapsed >= 510) {
    const phase = elapsed < 860 ? 0 : elapsed < 1400 ? 1 : 2;
    drawFace(ctx, expressions[scene][phase]);
  }
  ctx.restore();

  if (scene === "clean" && elapsed >= 870) {
    const lift = elapsed < 1350 ? 4 : 0;
    ctx.strokeStyle = "#334a4b";
    ctx.strokeRect(52, 11 - lift, 8, 8);
    rect(ctx, "#334a4b", 60, 19 - lift, 2, 6);
  }
  if (scene === "damage" && elapsed < 1710) {
    const shard = 52 + Math.round(Math.max(0, elapsed - 1160) / 16);
    rect(ctx, "#426b5e", shard, 26, 4, 3);
    rect(ctx, "#729589", shard + 6, 24, 3, 3);
    rect(ctx, "#b99e6d", shard + 11, 27, 4, 2);
  }
  if (scene === "best" && elapsed >= 1340) {
    rect(ctx, "#9b412d", 43, 26, 27, 8);
    ctx.fillStyle = "#fff4dc";
    ctx.font = "bold 6px monospace";
    ctx.fillText("BEST!", 47, 32);
  }
}

export function playPostcard(ending, score, newBest) {
  const ctx = ending.querySelector("#postcard-pigeon").getContext("2d");
  const counts = ending.querySelectorAll(".postcard-tally strong");
  const scene = score.broken ? "damage" : newBest ? "best" : isClean(score) ? "clean" : "messy";
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const start = performance.now();
  let frame;

  function draw(now) {
    const elapsed = motion.matches ? duration : Math.min(duration, now - start);
    const values = [
      Math.floor(score.shooed * Math.min(1, elapsed / 880)),
      elapsed >= 990 ? score.splats : 0,
      elapsed >= 1150 ? score.broken : 0,
    ];
    for (const [index, count] of counts.entries()) {
      const value = String(values[index]);
      if (count.textContent !== value) count.textContent = value;
    }
    drawScene(ctx, scene, elapsed);
    if (elapsed < duration) frame = requestAnimationFrame(draw);
  }

  ending.classList.add("postcard-reveal");
  draw(start);
  return () => {
    cancelAnimationFrame(frame);
    ending.classList.remove("postcard-reveal");
  };
}
