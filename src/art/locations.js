import { art } from "./garden.js";

export const locations = (() => {
  const { rect, shape } = art;
  const shops = [
    { x: 0, width: 150, roof: 42, wall: "#e6ddc4", wood: "#624d3e", cloth: "#37666f", sign: "青葉茶舗", door: 87 },
    { x: 150, width: 178, roof: 33, wall: "#f2e7ce", wood: "#654737", cloth: "#963f42", sign: "小春堂", door: 61 },
    { x: 328, width: 152, roof: 46, wall: "#dfe0cc", wood: "#514e40", cloth: "#507258", sign: "みどり青果", door: 15 },
  ];

  function backdrop(draw) {
    const canvas = document.createElement("canvas");
    canvas.width = 480;
    canvas.height = 300;
    draw(canvas.getContext("2d"));
    return canvas;
  }

  function market(ctx) {
    rect(ctx, "#94c9e4", 0, 0, 480, 153);
    rect(ctx, "#add9ec", 0, 24, 480, 88);
    for (const [x, y, width] of [[19, 22, 73], [189, 13, 83], [387, 27, 62]]) {
      rect(ctx, "#edf7f5", x, y, width, 4);
      rect(ctx, "#f9fcf3", x + 12, y - 4, width - 26, 5);
      rect(ctx, "#d8eef2", x + 9, y + 4, width - 14, 2);
    }

    for (const { x, width, roof, wall, wood, sign, door } of shops) {
      const sill = 143;
      rect(ctx, wood, x, roof + 13, width, sill - roof);
      rect(ctx, wall, x + 5, roof + 22, width - 10, sill - roof - 24);

      shape(ctx, "#515e68", [[x + 9, roof], [x + width - 9, roof], [x + width + 2, roof + 17], [x - 2, roof + 17]]);
      rect(ctx, "#76868d", x + 10, roof, width - 20, 3);
      for (let row = 4; row < 17; row += 4) {
        const inset = 9 - Math.floor(row / 2);
        rect(ctx, "#606e78", x + inset, roof + row, width - 2 * inset, 1);
        for (let tile = inset + (row % 8 ? 4 : 0); tile < width - inset - 2; tile += 11) {
          rect(ctx, "#859295", x + tile, roof + row, 2, 3);
        }
      }
      rect(ctx, "#353c43", x - 2, roof + 16, width + 4, 4);
      rect(ctx, "#ab9b81", x + 5, roof + 20, width - 10, 2);

      const windowX = door < 30 ? x + 80 : x + 13;
      const windowWidth = door < 30 ? width - 91 : door - 22;
      const windowY = roof + 48;
      rect(ctx, wood, windowX, windowY, windowWidth, sill - windowY);
      rect(ctx, "#d1dfd7", windowX + 3, windowY + 3, windowWidth - 6, sill - windowY - 7);
      rect(ctx, "#eff0dd", windowX + 6, windowY + 4, windowWidth - 12, 4);
      for (let bar = 8; bar < windowWidth - 3; bar += 7) {
        rect(ctx, "#9e8261", windowX + bar, windowY + 3, 2, sill - windowY - 7);
      }
      for (let bar = windowY + 12; bar < sill - 5; bar += 10) rect(ctx, wood, windowX + 3, bar, windowWidth - 6, 2);

      const entrance = x + door;
      const rod = roof + 42;
      rect(ctx, "#51453d", entrance, rod, 49, sill - rod);
      rect(ctx, "#796652", entrance + 5, rod + 21, 39, sill - rod - 25);
      rect(ctx, "#8d7659", entrance + 23, rod + 23, 3, sill - rod - 27);
      rect(ctx, "#403832", entrance - 2, rod, 53, 2);

      const center = x + Math.round(width / 2);
      rect(ctx, "#524437", center - 25, roof + 24, 50, 16);
      rect(ctx, "#f0e8cf", center - 23, roof + 26, 46, 12);
      ctx.fillStyle = "#403832";
      ctx.font = 'bold 10px "Hiragino Sans", "Yu Gothic", sans-serif';
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(sign, center, roof + 32, 42);
      rect(ctx, wood, x, sill, width, 10);
      rect(ctx, "#baaa91", x + 4, sill, width - 8, 2);
    }

    rect(ctx, "#b1b9b7", 0, 153, 480, 147);
    rect(ctx, "#d2d7cf", 0, 159, 480, 141);
    rect(ctx, "#eff0e2", 0, 159, 480, 3);
    for (let y = 173, row = 0; y < 300; y += 22, row++) {
      rect(ctx, "#b2bdb8", 0, y, 480, 2);
      rect(ctx, "#e1e3d9", 0, y + 2, 480, 1);
      for (let x = (row % 2) * 27; x < 480; x += 54) rect(ctx, "#b9c3be", x, y + 2, 1, 20);
    }
    for (let i = 0; i < 420; i++) {
      rect(ctx, i % 2 ? "#daded5" : "#c4cec6", (i * 133) % 480, 163 + (i * 79) % 137, i % 3 + 1, 1);
    }
    for (const [x, y] of [[15, 165], [50, 170], [406, 169], [441, 176]]) {
      rect(ctx, "#aeb9af", x, y + 1, 32, 5);
      rect(ctx, "#795a40", x, y - 13, 29, 17);
      rect(ctx, "#b48655", x + 1, y - 5, 27, 8);
      for (let i = 0; i < 6; i++) {
        rect(ctx, "#e29335", x + 3 + i * 4, y - 12 - i % 2 * 2, 4, 4);
        rect(ctx, "#ffbc57", x + 3 + i * 4, y - 12 - i % 2 * 2, 2, 1);
      }
    }
    rect(ctx, "#aeb8af", 83, 247, 45, 4);
    rect(ctx, "#aeb8af", 219, 232, 49, 4);

    for (const [x, y] of [[49, 195], [309, 268]]) {
      rect(ctx, "#a0aba6", x - 2, y - 1, 29, 9);
      rect(ctx, "#505e60", x, y, 25, 6);
      for (let slot = 3; slot < 23; slot += 3) rect(ctx, "#263b3e", x + slot, y + 2, 1, 3);
      rect(ctx, "#88958e", x + 1, y + 1, 23, 1);
    }

    shape(ctx, "#4a5459", [[274, 4], [345, 17], [429, 24], [480, 16], [480, 17], [429, 25], [345, 18], [274, 5]]);
    shape(ctx, "#5e666b", [[305, 0], [358, 10], [435, 17], [480, 11], [480, 12], [435, 18], [358, 11], [305, 1]]);
    rect(ctx, "#aeb9ad", 424, 227, 28, 5);
    rect(ctx, "#626a69", 429, 11, 8, 219);
    rect(ctx, "#9ca09a", 430, 13, 2, 215);
    rect(ctx, "#484f51", 420, 17, 27, 3);
    rect(ctx, "#cdd5cc", 422, 14, 3, 4);
    rect(ctx, "#cdd5cc", 442, 14, 3, 4);
    rect(ctx, "#ded4af", 430, 124, 6, 12);
    rect(ctx, "#756b55", 431, 128, 4, 1);
    rect(ctx, "#756b55", 431, 131, 4, 1);
    for (let y = 211; y < 227; y += 5) {
      rect(ctx, y % 2 ? "#d2b65d" : "#3d4645", 429, y, 8, 5);
    }
  }

  function marketCurtains(ctx, elapsed) {
    for (const { x, door, roof, cloth } of shops) {
      const top = roof + 44;
      for (let panel = 0; panel < 3; panel++) {
        const left = x + door + 2 + 15 * panel;
        const gust = elapsed * 2.3 - x * .014 - panel * .7;
        const drift = Math.round(Math.sin(gust) * 3);
        const lift = Math.round((1 + Math.cos(gust)) * 1.5);
        for (let row = 0; row < 20 + panel % 2 - lift; row++) {
          const shift = Math.round(drift * (row / 20) ** 2);
          rect(ctx, cloth, left + shift, top + row, 14, 1);
          if (row > 1) rect(ctx, "#ffffff26", left + shift + 1, top + row, 2, 1);
        }
      }
    }
  }

  function shrine(ctx) {
    rect(ctx, "#49435f", 0, 0, 480, 300);
    rect(ctx, "#635371", 0, 28, 480, 53);
    rect(ctx, "#896477", 0, 64, 480, 39);
    shape(ctx, "#e4b78e", [[352, 20], [366, 20], [371, 24], [371, 33], [367, 38], [350, 38], [346, 33], [346, 25]]);
    shape(ctx, "#50445f", [[0, 93], [45, 67], [92, 76], [141, 95], [218, 65], [253, 76], [278, 94], [332, 69], [383, 87], [435, 69], [480, 82], [480, 136], [0, 136]]);
    rect(ctx, "#39433f", 0, 102, 480, 198);
    for (let i = 0; i < 22; i++) {
      const x = (i * 73) % 480;
      const y = 101 + (i * 13) % 37;
      const color = i % 2 ? "#44534a" : "#313a38";
      shape(ctx, color, [[x - 22, y], [x, y - 41], [x + 20, y], [x + 9, y + 5], [x - 13, y + 5]]);
    }
    shape(ctx, "#625d66", [[149, 110], [307, 110], [463, 300], [22, 300]]);
    for (let y = 121; y < 300; y += 12 + Math.floor((y - 121) / 28)) {
      const left = Math.round(149 - (y - 110) * .68);
      const right = Math.round(307 + (y - 110) * .83);
      rect(ctx, "#474651", left, y, right - left, 3);
      rect(ctx, "#85777c", left, y + 3, right - left, 1);
    }
    for (let i = 0; i < 640; i++) {
      const x = (i * 173) % 480;
      const y = 120 + (i * 53) % 180;
      const path = x >= 149 - (y - 110) * .68 && x <= 307 + (y - 110) * .83;
      const color = path ? (i % 2 ? "#6b646b" : "#70676c") : (i % 2 ? "#4b5448" : "#505449");
      rect(ctx, color, x, y, 2, 1);
    }
    for (const [left, top, width, height] of [[197, 62, 84, 65], [123, 27, 227, 129]]) {
      const pillar = Math.round(width / 12);
      rect(ctx, "#633936", left + 12, top + 8, pillar, height);
      rect(ctx, "#633936", left + width - 12 - pillar, top + 8, pillar, height);
      rect(ctx, "#ad4b41", left + 12, top + 8, Math.ceil(pillar * .65), height - 7);
      rect(ctx, "#ad4b41", left + width - 12 - pillar, top + 8, Math.ceil(pillar * .65), height - 7);
      rect(ctx, "#d17458", left + 2, top + 10, width - 4, 4);
      rect(ctx, "#8f463e", left + 3, top + 25, width - 6, 7);
      rect(ctx, "#ca674e", left + Math.round(width / 2) - 4, top + 12, 8, 18);
      shape(ctx, "#3c353e", [[left - 6, top - 5], [left + 22, top], [left + width - 22, top], [left + width + 6, top - 5], [left + width + 1, top + 7], [left, top + 7]]);
    }
    rect(ctx, "#534b52", 109, 223, 36, 4);
    rect(ctx, "#534b52", 327, 244, 36, 4);
  }

  function stoneLantern(name, x, y) {
    return {
      name,
      intact: [
        [x - 14, y - 5, 28, 5, "#585562"], [x - 5, y - 18, 10, 14, "#77707b"],
        [x - 9, y - 31, 18, 14, "#625e6a"], [x - 5, y - 29, 10, 9, "#f6bc6d"],
        [x - 2, y - 27, 4, 4, "#ffe4a0"], [x - 14, y - 35, 28, 5, "#85808a"],
        [x - 9, y - 39, 18, 5, "#989098"], [x - 3, y - 43, 6, 5, "#877c8b"],
      ],
      broken: [
        [x - 12, y - 5, 17, 5, "#615d69"], [x - 9, y - 9, 8, 6, "#88818c"],
        [x + 7, y - 6, 9, 4, "#867b87"], [x + 12, y - 2, 5, 2, "#585562"],
      ],
    };
  }

  function beerBottle(x, y, glass, highlight, label) {
    return {
      name: "Beer bottle",
      intact: [
        [x + 3, y - 22, 4, 7, glass], [x + 2, y - 23, 6, 2, "#bab7a8"],
        [x + 1, y - 16, 8, 4, glass], [x, y - 13, 10, 12, glass],
        [x + 1, y - 1, 8, 1, glass], [x + 1, y - 12, 2, 9, highlight],
        [x, y - 10, 10, 5, label], [x + 6, y - 8, 2, 1, highlight],
      ],
      broken: [
        [x, y - 3, 4, 2, glass], [x + 2, y - 4, 2, 1, highlight],
        [x + 5, y - 2, 5, 2, glass], [x + 7, y - 3, 2, 1, label], [x + 11, y, 2, 1, highlight],
      ],
    };
  }

  return {
    market: {
      backdrop: backdrop(market),
      daylight: true,
      animateBackdrop: marketCurtains,
      decorations: [
        {
          name: "Ceramic tanuki",
          intact: [
            [88, 240, 33, 6, "#67453b"], [91, 221, 24, 21, "#895643"], [114, 230, 10, 9, "#754b43"],
            [95, 224, 14, 16, "#d7ad7c"], [92, 211, 21, 14, "#a57557"], [90, 207, 6, 9, "#704b40"],
            [109, 207, 5, 9, "#704b40"], [95, 215, 6, 4, "#51413d"], [105, 215, 6, 4, "#51413d"],
            [101, 219, 4, 3, "#4c3e38"], [88, 209, 29, 4, "#ae8658"], [96, 205, 13, 5, "#c89a62"],
          ],
          broken: [[89, 240, 13, 6, "#895643"], [105, 238, 12, 6, "#b98258"], [120, 243, 4, 2, "#67453b"]],
        },
        {
          name: "Glazed planter",
          intact: [
            [225, 207, 38, 25, "#3e635f"], [221, 203, 46, 6, "#517c71"], [229, 210, 8, 20, "#6d9e87"],
            [240, 208, 2, 20, "#4f7c72"], [225, 226, 38, 3, "#c1a167"], [230, 197, 28, 7, "#506a47"],
            [234, 191, 20, 8, "#6d8954"], [246, 188, 11, 7, "#86a363"], [243, 192, 6, 4, "#e2a760"],
          ],
          broken: [[221, 226, 12, 4, "#6d9e87"], [234, 224, 18, 8, "#3e635f"], [237, 225, 9, 3, "#a58365"],
            [258, 228, 10, 3, "#517c71"], [252, 223, 10, 5, "#506a47"]],
        },
        beerBottle(412, 235, "#4e3c2b", "#986a43", "#d6c28e"),
        beerBottle(436, 246, "#34563f", "#6b9362", "#d7d1a1"),
        beerBottle(450, 237, "#654430", "#ae7950", "#e3c78e"),
      ],
    },
    shrine: {
      backdrop: backdrop(shrine),
      decorations: [stoneLantern("Left lantern", 126, 224), stoneLantern("Right lantern", 345, 244)],
    },
  };
})();
