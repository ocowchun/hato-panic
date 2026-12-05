"use strict";

const art = (() => {
  const backdrop = document.createElement("canvas");
  backdrop.width = 480;
  backdrop.height = 300;
  const scene = backdrop.getContext("2d");

  function rect(ctx, color, x, y, width, height) {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y), width, height);
  }

  function shape(ctx, color, points) {
    ctx.fillStyle = color;
    ctx.beginPath();
    points.forEach(([x, y], index) => index ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
    ctx.closePath();
    ctx.fill();
  }

  let seed = 132;
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }

  function flecks(count, x, y, width, height, palette) {
    for (let index = 0; index < count; index++) {
      rect(scene, palette[index % palette.length], x + random() * width, y + random() * height, 1 + Math.floor(random() * 4), 1);
    }
  }

  function cloud(x, y, width) {
    rect(scene, "#f9d9a5", x, y, width, 3);
    rect(scene, "#f9d9a5", x + 8, y - 3, width - 15, 3);
    rect(scene, "#f2bb8e", x + 13, y + 3, width - 15, 2);
  }

  rect(scene, "#efc297", 0, 0, 480, 104);
  rect(scene, "#f4cba1", 0, 29, 480, 37);
  rect(scene, "#f8d0a2", 0, 66, 480, 30);
  cloud(174, 35, 71);
  cloud(338, 51, 107);
  cloud(44, 64, 83);
  shape(scene, "#a29a76", [[0, 91], [46, 76], [63, 78], [89, 66], [113, 73], [154, 63], [185, 82], [225, 91], [480, 80], [480, 109], [0, 109]]);
  shape(scene, "#758063", [[0, 93], [60, 88], [91, 91], [120, 83], [164, 87], [201, 96], [270, 86], [344, 93], [413, 79], [480, 87], [480, 110], [0, 110]]);

  // The fence cap is the pigeons' first perch.
  rect(scene, "#604b3c", 0, 99, 480, 48);
  for (let x = 0; x < 480; x += 12) {
    rect(scene, ["#9a7251", "#a47d54", "#916849", "#aa8157"][Math.floor(x / 12) % 4], x + 1, 101, 10, 43);
    rect(scene, "#bf9464", x + 1, 105, 1, 34);
    rect(scene, "#79593f", x + 7, 109 + random() * 10, 1, 16);
  }
  rect(scene, "#74543b", 0, 124, 480, 4);
  rect(scene, "#503a2e", 0, 97, 480, 4);
  rect(scene, "#bb9367", 0, 95, 480, 2);
  for (const x of [54, 162, 270, 378, 462]) {
    rect(scene, "#573e31", x, 96, 6, 51);
    rect(scene, "#ad845b", x, 96, 2, 51);
  }

  rect(scene, "#646f43", 0, 145, 480, 121);
  shape(scene, "#819050", [[0, 171], [62, 154], [115, 157], [159, 145], [272, 146], [320, 152], [385, 145], [480, 158], [480, 228], [408, 218], [296, 240], [129, 220], [0, 250]]);
  flecks(2150, 0, 146, 480, 121, ["#667244", "#73824a", "#8b9857", "#a1a160", "#58683e", "#b0a15a"]);
  shape(scene, "#8c825a", [[82, 186], [114, 172], [305, 161], [361, 182], [374, 222], [333, 250], [126, 258], [67, 229]]);
  shape(scene, "#c6b48a", [[86, 188], [118, 175], [303, 164], [356, 183], [370, 221], [330, 246], [126, 254], [72, 227]]);
  scene.save();
  scene.beginPath();
  [[86, 188], [118, 175], [303, 164], [356, 183], [370, 221], [330, 246], [126, 254], [72, 227]]
    .forEach(([x, y], index) => index ? scene.lineTo(x, y) : scene.moveTo(x, y));
  scene.clip();
  flecks(1500, 69, 164, 306, 92, ["#d3c399", "#b8aa83", "#b1a17b", "#dbcca5"]);
  for (let line = 0; line < 10; line++) {
    for (let x = 82; x < 373; x += 2) {
      const y = 176 + line * 8 + Math.round(Math.sin(x / 39 + line / 3) * 4);
      rect(scene, "#ac9a75", x, y, 2, 1);
    }
  }
  scene.restore();

  function stone(x, y, size) {
    const outline = [[-12, -2], [-7, -7], [5, -8], [13, -4], [14, 2], [9, 6], [-8, 7], [-13, 3]];
    shape(scene, "#77735c", outline.map(([dx, dy]) => [x + dx * size, y + dy * size + 2]));
    shape(scene, "#aea48c", outline.map(([dx, dy]) => [x + dx * size, y + dy * size]));
    rect(scene, "#c8bba0", x - 6 * size, y - 6 * size, 11 * size, 2);
    rect(scene, "#938d75", x + 2 * size, y + 3 * size, 7 * size, 2);
  }
  stone(326, 168, .8);
  stone(333, 193, .9);
  stone(311, 216, 1.05);
  stone(320, 246, 1.25);

  function pot(x, y, size, foliage) {
    shape(scene, "#4b5736", [[x - size, y], [x + size + 7, y], [x + size, y + 4], [x - size + 2, y + 4]]);
    shape(scene, "#aa5841", [[x - size, y - size], [x + size, y - size], [x + size - 3, y], [x - size + 3, y]]);
    rect(scene, "#ce7951", x - size, y - size - 2, size * 2, 4);
    rect(scene, "#603e32", x - size + 2, y - size - 4, size * 2 - 4, 2);
    for (let leaf = 0; leaf < 34; leaf++) {
      const dy = random() * size * 1.4;
      const dx = (random() - .5) * size * 2;
      rect(scene, foliage[leaf % foliage.length], x + dx, y - size - dy - 4, 2 + Math.floor(random() * 5), 2);
    }
  }
  pot(39, 165, 10, ["#3c5839", "#71864c", "#9caa59"]);
  pot(62, 161, 8, ["#486443", "#71905c", "#c9a96a"]);
  pot(90, 158, 11, ["#426045", "#69894d", "#e0a16b"]);
  pot(432, 234, 13, ["#405e44", "#779154", "#d6aa62"]);
  pot(455, 243, 10, ["#4f6546", "#8e9d5b", "#e6ae79"]);

  // Stepped branches and clustered pixels give the persimmon tree its silhouette.
  shape(scene, "#474332", [[390, 187], [408, 185], [403, 151], [406, 110], [416, 81], [412, 60], [403, 90], [394, 113], [391, 143]]);
  shape(scene, "#776048", [[395, 184], [399, 178], [397, 139], [401, 107], [410, 86], [408, 78], [399, 98], [394, 122]]);
  shape(scene, "#554a35", [[399, 125], [375, 95], [346, 78], [345, 71], [382, 91], [403, 111], [425, 91], [451, 85], [453, 91], [430, 100]]);
  const clusters = [[332, 60, 32, 16], [357, 45, 34, 20], [382, 66, 41, 22], [405, 40, 39, 25], [436, 55, 35, 24], [459, 76, 32, 18], [412, 78, 30, 16], [460, 34, 30, 19]];
  for (const [cx, cy, rx, ry] of clusters) {
    for (let y = -ry; y <= ry; y += 3) {
      const reach = Math.floor(rx * Math.sqrt(1 - (y / ry) ** 2) / 3) * 3;
      rect(scene, y > 6 ? "#4d5e39" : "#67753f", cx - reach, cy + y, reach * 2, 3);
    }
  }
  for (const [cx, cy, rx, ry] of clusters) {
    const greens = ["#5a683a", "#7e8746", "#94944b", "#a49a50", "#6d7c43", "#b2a354"];
    for (let leaf = 0; leaf < 155; leaf++) {
      const angle = random() * Math.PI * 2;
      const radius = Math.sqrt(random());
      const x = cx + Math.cos(angle) * rx * radius;
      const y = cy + Math.sin(angle) * ry * radius;
      rect(scene, greens[leaf % greens.length], x, y, 2 + Math.floor(random() * 6), 1 + Math.floor(random() * 3));
    }
  }
  for (const [x, y] of [[327, 64], [345, 52], [365, 74], [389, 58], [397, 82], [418, 49], [433, 65], [456, 84], [467, 66], [458, 43], [380, 40]]) {
    rect(scene, "#a65c36", x, y, 5, 5);
    rect(scene, "#d78045", x, y, 4, 4);
    rect(scene, "#edab63", x + 1, y, 2, 1);
  }

  rect(scene, "#534436", 0, 263, 480, 37);
  rect(scene, "#99694b", 0, 267, 480, 33);
  for (let y = 269; y < 300; y += 10) {
    rect(scene, "#72503d", 0, y, 480, 1);
    rect(scene, "#ba8660", 0, y + 1, 480, 1);
  }
  flecks(290, 0, 268, 480, 31, ["#84583e", "#9f7050", "#a87957"]);
  rect(scene, "#543e32", 0, 0, 18, 294);
  rect(scene, "#83563e", 4, 0, 8, 286);
  rect(scene, "#ba855d", 13, 0, 2, 283);
  shape(scene, "#5b4434", [[0, 0], [480, 0], [480, 7], [170, 8], [120, 13], [0, 24]]);
  shape(scene, "#826046", [[0, 20], [119, 9], [174, 5], [480, 5], [480, 8], [120, 14], [0, 24]]);
  shape(scene, "#d2a474", [[31, 194], [33, 194], [48, 268], [45, 269]]);
  shape(scene, "#b09155", [[41, 262], [49, 260], [56, 277], [44, 280]]);
  rect(scene, "#775940", 43, 263, 7, 2);
  rect(scene, "#805d43", 111, 267, 39, 5);
  rect(scene, "#c79b72", 111, 266, 38, 2);

  const decorations = [
    {
      name: "Teapot",
      intact: [
        [117, 248, 4, 4, "#33534a"], [120, 251, 5, 5, "#33534a"],
        [135, 250, 7, 2, "#3e6657"], [141, 252, 2, 7, "#3e6657"], [135, 258, 7, 2, "#3e6657"],
        [127, 244, 5, 3, "#d7bd84"], [123, 247, 13, 3, "#718f79"],
        [121, 250, 17, 13, "#33534a"], [123, 263, 13, 4, "#33534a"],
        [123, 251, 11, 10, "#6f9381"], [124, 251, 3, 7, "#a6b7a0"],
        [123, 262, 13, 2, "#cbb485"],
      ],
      broken: [
        [118, 264, 7, 2, "#6f9381"], [124, 260, 5, 5, "#33534a"],
        [129, 263, 10, 4, "#33534a"], [132, 262, 5, 2, "#cbb485"],
        [141, 264, 3, 2, "#6f9381"],
      ],
    },
    {
      name: "Bonsai",
      intact: [
        [309, 240, 26, 8, "#854331"], [307, 237, 30, 4, "#c57a53"],
        [312, 241, 3, 5, "#dd9870"], [320, 222, 5, 15, "#5b4837"], [323, 216, 5, 10, "#5b4837"],
        [315, 211, 25, 11, "#374f39"], [320, 208, 14, 4, "#577742"], [317, 212, 18, 5, "#789458"],
        [305, 220, 37, 11, "#374f39"], [309, 217, 24, 8, "#577742"], [307, 221, 27, 4, "#789458"],
        [309, 228, 6, 3, "#465f3c"], [335, 221, 6, 3, "#789458"],
      ],
      broken: [
        [306, 243, 5, 3, "#c57a53"], [312, 243, 20, 4, "#854331"], [329, 240, 5, 4, "#c57a53"],
        [314, 240, 15, 4, "#5b4837"], [302, 236, 15, 7, "#374f39"], [306, 234, 11, 5, "#789458"],
        [337, 245, 4, 2, "#c57a53"],
      ],
    },
  ];

  function decorationAt(location, x, y, broken) {
    return location.decorations.find(decoration => !broken.has(decoration) && decoration.intact.some(
      ([left, top, width, height]) => x >= left && x < left + width && y >= top && y < top + height,
    ));
  }

  function drawDecorations(ctx, location, broken) {
    for (const decoration of location.decorations) {
      const pixels = broken.has(decoration) ? decoration.broken : decoration.intact;
      for (const [x, y, width, height, color] of pixels) rect(ctx, color, x, y, width, height);
    }
  }

  function garden(ctx, location, elapsed, progress) {
    ctx.drawImage(location.backdrop, 0, 0);
    location.animateBackdrop?.(ctx, elapsed);
    const sunset = location.daylight ? 0 : Math.max(0, (progress - 2 / 3) * 3);
    if (sunset) {
      rect(ctx, `rgba(138, 59, 53, ${sunset * .27})`, 0, 0, 480, 300);
      rect(ctx, `rgba(247, 149, 76, ${sunset * .12})`, 0, 0, 480, 97);
    }
    for (let index = 0; index < 8; index++) {
      const x = 44 + (index * 57 + elapsed * (4 + index % 3)) % 410;
      const y = 44 + (index * 31 + elapsed * 3) % 194 + Math.sin(elapsed + index) * 5;
      rect(ctx, index % 2 ? "#e2b56b" : "#f4ce8a", x, y, 2, 1);
    }
  }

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

  function pigeon(ctx, bird) {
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

  function splat(ctx, { x, y }) {
    rect(ctx, "#71694b", x - 5, y + 1, 11, 4);
    rect(ctx, "#eee5cc", x - 6, y, 12, 3);
    rect(ctx, "#fff4dc", x - 2, y - 2, 6, 7);
    rect(ctx, "#fff4dc", x + 7, y - 2, 2, 2);
    rect(ctx, "#fff4dc", x - 9, y + 4, 2, 1);
  }

  return { veranda: { backdrop, decorations }, garden, pigeon, splat, rect, shape, decorationAt, drawDecorations };
})();
