import { rect, shape } from "./pixels.js";
import { drawDodgeSprite } from "./sprites/dodge.js";
import { drawWarningSprite } from "./sprites/warning.js";

function startledFace(ctx, neck, reaction, age) {
  const shocked = reaction === "double-take" && age < .16;
  const headY = shocked ? -25 : -22;
  rect(ctx, neck, -3, -14, 13, 8);
  rect(ctx, "#404459", -5, headY + 2, 18, 12);
  rect(ctx, "#9292a4", -3, headY, 14, 3);
  rect(ctx, "#666b81", -4, headY + 6, 16, 7);

  if (reaction === "dizzy") {
    for (const x of [-4, 5]) {
      rect(ctx, "#fff5df", x, -21, 8, 8);
      rect(ctx, "#594b73", x + 1, -20, 6, 1);
      rect(ctx, "#594b73", x + 6, -19, 1, 5);
      rect(ctx, "#594b73", x + 2, -15, 4, 1);
      rect(ctx, "#594b73", x + 2, -18, 1, 3);
      rect(ctx, "#594b73", x + 3, -18, 2, 1);
    }
    rect(ctx, "#d69a71", 3, -13, 5, 4);
    rect(ctx, "#584039", 4, -12, 3, 2);
    const bob = age < .14 ? 0 : 2;
    rect(ctx, "#fff0ba", -7, -33 + bob, 5, 1);
    rect(ctx, "#fff0ba", -5, -35 + bob, 1, 5);
    rect(ctx, "#fff0ba", 12, -31 - bob, 5, 1);
    rect(ctx, "#fff0ba", 14, -33 - bob, 1, 5);
    return;
  }

  if (reaction === "pout") {
    rect(ctx, "#9292a4", -7, -15, 9, 5);
    rect(ctx, "#9292a4", 6, -15, 9, 5);
    rect(ctx, "#de9292", -6, -14, 5, 3);
    rect(ctx, "#de9292", 9, -14, 5, 3);
    shape(ctx, "#282933", [[-4, -19], [2, -17], [2, -15], [-4, -17]]);
    shape(ctx, "#282933", [[6, -17], [12, -19], [12, -17], [6, -15]]);
    rect(ctx, "#d69a71", 2, -13, 5, 2);
    rect(ctx, "#d69a71", 3, -11, 3, 2);
    rect(ctx, "#fff5df", 16, age < .14 ? -23 : -26, 2, 2);
    rect(ctx, "#fff5df", 19, age < .14 ? -25 : -28, 3, 1);
    return;
  }

  rect(ctx, "#fff5df", -4, headY + 3, 7, shocked ? 8 : 5);
  rect(ctx, "#fff5df", 5, headY + 2, 8, shocked ? 9 : 6);
  rect(ctx, "#282933", -2, headY + (shocked ? 6 : 5), 2, 2);
  rect(ctx, "#282933", shocked ? 9 : 6, headY + 4, 2, 2);
  if (shocked) {
    rect(ctx, "#d69a71", 2, headY + 9, 6, 5);
    rect(ctx, "#584039", 3, headY + 10, 4, 3);
    rect(ctx, "#fff0ba", 3, -38, 2, 6);
    rect(ctx, "#fff0ba", 3, -30, 2, 2);
  } else {
    rect(ctx, "#404459", -5, headY + 2, 5, 2);
    rect(ctx, "#404459", 0, headY + 3, 3, 2);
    rect(ctx, "#d69a71", 2, headY + 9, 7, 2);
  }
}

export function drawPigeon(ctx, bird) {
  const { x, y, state, age, kind, swagger } = bird;
  const face = swagger?.direction ?? bird.face;
  const air = state === "flying" || state === "arriving";
  const wingUp = air && Math.floor(age * 15) % 2 === 0;
  const running = state === "startled" && bird.runOff && age > .18;
  const dodging = swagger?.dodge && swagger.age < .16;
  const grin = swagger?.dodge && !dodging;
  const glance = grin || swagger?.age >= .30;
  const strideRate = state === "dashing" || running ? 21 : swagger ? 12 : 9;
  const step = Math.floor((swagger?.age ?? age) * strideRate) % 2;
  const feathers = kind === "dash" ? "#ba9b7b" : kind === "caller" ? "#a9a2b9" : "#91969f";
  const neck = kind === "dash" ? "#a8644b" : kind === "caller" ? "#725b8e" : "#50746c";
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y));
  ctx.scale(face, 1);
  if (state === "dashing") {
    rect(ctx, "#ebd9ab", -27, -12, 12, 2);
    rect(ctx, "#ebd9ab", -31, -7, 10, 1);
  }
  if (!air) rect(ctx, "#514e3b54", -11, 1, 24, 2);
  if (state === "warning" && !swagger && drawWarningSprite(ctx, kind, age)) {
    ctx.restore();
    return;
  }
  if (kind === "ordinary" && state === "walking" && swagger?.dodge && drawDodgeSprite(ctx, swagger.age)) {
    ctx.restore();
    return;
  }
  if (dodging) ctx.translate(0, -Math.round(5 * Math.sin(Math.PI * swagger.age / .16)));
  if (!air) {
    rect(ctx, "#ad715e", -5 + step * 2, -2, 2, 4);
    rect(ctx, "#ad715e", 4 - step * 2, -2, 2, 4);
    if (running) {
      rect(ctx, "#e0c8a1", -17 - step * 3, -1, 5, 2);
      rect(ctx, "#e0c8a1", -24 + step * 2, 2, 3, 1);
    }
  }
  if (state === "crouching" || state === "dashing") ctx.scale(1, .8);
  if (state === "warning") {
    shape(ctx, "#4d5060", [[-7, -6], [-16, -23], [-10, -24], [-3, -12]]);
  } else {
    shape(ctx, "#4d5060", [[-8, -12], [-18, -8], [-17, -4], [-8, -5]]);
  }
  const puff = state === "startled" ? 3 : 0;
  shape(ctx, "#404459", [[-12 - puff, -11], [-8, -16 - puff], [5, -16 - puff], [12 + puff, -11], [11 + puff, -5], [6, -2], [-7, -2], [-12 - puff, -6]]);
  shape(ctx, feathers, [[-10 - puff, -10], [-6, -14 - puff], [6, -14 - puff], [10 + puff, -10], [9, -5], [4, -4], [-7, -4]]);
  if (air) {
    shape(ctx, "#b9b7bb", wingUp ? [[-6, -8], [-14, -25], [-8, -28], [1, -22], [6, -10]] : [[-8, -10], [5, -9], [1, 1], [-5, 7], [-10, 7]]);
    rect(ctx, "#67677a", -8, wingUp ? -22 : 1, 5, 2);
  } else {
    rect(ctx, "#6b7184", -9, -11, 13, 3);
    rect(ctx, "#5a6074", -8, -8, 9, 2);
  }
  if (state === "startled") {
    startledFace(ctx, neck, bird.hitReaction, age);
  } else {
    const headY = state === "warning" ? -18 : -21 - (state === "walking" || (swagger && !glance) ? step : 0);
    rect(ctx, neck, 4, headY + 6, 8, 7);
    rect(ctx, "#666b81", 5, headY + 1, 8, 8);
    rect(ctx, "#9292a4", 6, headY, 6, 2);
    rect(ctx, "#efd199", glance ? 7 : 10, headY + 3, glance ? 4 : 2, 2);
    rect(ctx, "#282933", glance ? 7 : 11, headY + 3, 1, 1);
    if (glance) rect(ctx, "#404459", 7, headY + 1, 4, 1);
    if (grin) {
      rect(ctx, "#d69a71", 7, headY + 6, 10, 4);
      rect(ctx, "#584039", 7, headY + 6, 1, 2);
      rect(ctx, "#584039", 8, headY + 8, 7, 1);
      rect(ctx, "#584039", 15, headY + 6, 2, 2);
      rect(ctx, "#fff0ba", 10, headY + 7, 4, 1);
    } else {
      rect(ctx, "#c48a67", 13, headY + 5, 3, 2);
    }
  }
  if (state === "calling") {
    rect(ctx, "#ffe6b7", 18, -24, 3, 2);
    rect(ctx, "#ffe6b7", 19, -17, 4, 2);
    rect(ctx, "#ffe6b7", 18, -10, 3, 2);
    if (age > .25) rect(ctx, "#ffc775", 25, -17, 4, 2);
  }
  ctx.restore();
}
