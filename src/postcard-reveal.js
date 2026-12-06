import { isClean } from "./postcard.ts";
import { rect } from "./art/pixels.js";

const expressions = {
  clean: ["blink", "squint", "pout"],
  damage: ["panic", "side-eye", "innocent"],
  best: ["panic", "dizzy", "smug"],
  messy: ["blink", "side-eye", "smug"],
};

const portraitLabels = {
  clean: "The correspondent",
  damage: "Alleged eyewitness",
  best: "Live reaction",
  messy: "Pigeon on the scene",
};

const duration = 1960;

function polygon(ctx, color, points) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(...points[0]);
  for (const point of points.slice(1)) ctx.lineTo(...point);
  ctx.closePath();
  ctx.fill();
}

function drawBird(ctx, face, elapsed) {
  const ink = "#29263a";
  const white = "#fff1c7";
  const rise = Math.max(0, 1 - elapsed / 400);
  const jolt = face === "panic" && elapsed % 160 < 80 ? 2 : 0;
  ctx.save();
  ctx.translate(jolt, Math.round(rise * 33));
  polygon(ctx, ink, [[10,80],[10,69],[22,57],[33,55],[30,48],[29,22],[36,12],[46,8],[78,8],[87,14],[91,23],[91,51],[85,60],[102,71],[102,80]]);
  polygon(ctx, "#797a91", [[14,80],[15,70],[27,60],[41,56],[35,49],[33,22],[39,15],[47,12],[78,12],[84,17],[87,24],[87,49],[82,59],[96,71],[97,80]]);
  polygon(ctx, "#b9b8c1", [[37,22],[44,15],[77,14],[84,19],[83,24],[40,25]]);
  polygon(ctx, "#5c796f", [[40,54],[50,60],[76,60],[83,53],[82,65],[64,73],[48,69]]);
  rect(ctx, "#34344b", 17, 73, 16, 3);
  rect(ctx, "#34344b", 84, 74, 12, 3);

  if (face === "blink" || face === "squint") {
    rect(ctx, ink, 40, 36, 17, 3);
    rect(ctx, ink, 66, 35, 16, 3);
    if (face === "squint") {
      rect(ctx, white, 68, 37, 12, 5);
      rect(ctx, ink, 72, 37, 4, 5);
      rect(ctx, ink, 42, 30, 14, 3);
    }
  } else {
    for (const x of [39, 65]) {
      const wide = face === "panic" || face === "innocent";
      rect(ctx, ink, x-1, wide ? 25 : 29, 20, wide ? 23 : 17);
      rect(ctx, white, x+1, wide ? 27 : 31, 16, wide ? 19 : 13);
      if (face === "dizzy") {
        rect(ctx, ink, x+4, 33, 10, 2);
        rect(ctx, ink, x+12, 35, 2, 7);
        rect(ctx, ink, x+7, 40, 7, 2);
        rect(ctx, ink, x+7, 37, 4, 2);
      } else {
        const look = face === "side-eye" ? 2 : face === "smug" ? 5 : 9;
        rect(ctx, ink, x+look, 34, wide ? 4 : 5, 8);
      }
    }
  }
  rect(ctx, "#cc925b", 52, 46, 19, 8);
  rect(ctx, "#f2b77a", 55, 46, 13, 3);
  if (face === "panic") rect(ctx, ink, 57, 50, 9, 9);
  if (face === "pout") {
    rect(ctx, ink, 39, 28, 15, 3);
    rect(ctx, ink, 67, 26, 15, 3);
    rect(ctx, ink, 55, 51, 14, 2);
  }
  if (face === "innocent") {
    rect(ctx, "#d99294", 39, 48, 10, 3);
    rect(ctx, "#d99294", 75, 48, 10, 3);
    rect(ctx, ink, 58, 52, 8, 1);
  }
  if (face === "smug") {
    rect(ctx, ink, 52, 49, 21, 7);
    rect(ctx, white, 55, 49, 15, 3);
    rect(ctx, ink, 65, 30, 17, 4);
  }
  ctx.restore();
}

function createBackdrop(width, height) {
  const backdrop = document.createElement("canvas");
  backdrop.width = width;
  backdrop.height = height;
  const ctx = backdrop.getContext("2d");
  rect(ctx, "#d1a86c", 0, 0, width, height);
  for (let y = 0; y < height; y += 6) {
    for (let x = y % 4; x < width; x += 6) rect(ctx, "#e6c891", x, y, 3, 3);
  }
  return backdrop;
}

function drawPortrait(ctx, backdrop, scene, elapsed) {
  ctx.drawImage(backdrop, 0, 0);
  const phase = elapsed < 700 ? 0 : elapsed < 1300 ? 1 : 2;
  drawBird(ctx, expressions[scene][phase], elapsed);

  if (scene === "damage" && elapsed < 1750) {
    const slide = Math.round(Math.max(0, elapsed - 1050) / 24);
    polygon(ctx, "#719786", [[94 + slide, 63], [106 + slide, 56], [109 + slide, 69], [96 + slide, 69]]);
    rect(ctx, "#b3cfb4", 98 + slide, 63, 7, 2);
  }

  // The two camera flashes follow the first look and the change of expression.
  if ((elapsed >= 375 && elapsed < 435) || (elapsed >= 1125 && elapsed < 1185)) {
    rect(ctx, "#fff5cd45", 0, 0, ctx.canvas.width, ctx.canvas.height);
  }
}

export function playPostcard(ending, score, newBest) {
  const ctx = ending.querySelector("#postcard-pigeon").getContext("2d");
  const backdrop = createBackdrop(ctx.canvas.width, ctx.canvas.height);
  const counts = ending.querySelectorAll(".postcard-tally strong");
  const scene = score.broken ? "damage" : newBest ? "best" : isClean(score) ? "clean" : "messy";
  ending.querySelector("#portrait-label").textContent = portraitLabels[scene];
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
    drawPortrait(ctx, backdrop, scene, elapsed);
    if (elapsed < duration) frame = requestAnimationFrame(draw);
  }

  ending.classList.add("postcard-reveal");
  draw(start);
  return () => {
    cancelAnimationFrame(frame);
    ending.classList.remove("postcard-reveal");
  };
}
