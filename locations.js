"use strict";

const locations = (() => {
  const { rect, shape } = art;

  function backdrop(draw) {
    const canvas = document.createElement("canvas");
    canvas.width = 480;
    canvas.height = 300;
    draw(canvas.getContext("2d"));
    return canvas;
  }

  function market(ctx) {
    rect(ctx, "#f4caa0", 0, 0, 480, 300);
    rect(ctx, "#edba8e", 0, 20, 480, 20);
    const shops = [
      { x: 0, width: 152, wall: "#dfbd87", wood: "#654942", stripe: "#b95f49" },
      { x: 152, width: 176, wall: "#e0aa79", wood: "#714839", stripe: "#407f73" },
      { x: 328, width: 152, wall: "#e6c295", wood: "#635350", stripe: "#bd7b41" },
    ];
    for (const { x, width, wall, wood, stripe } of shops) {
      rect(ctx, wood, x, 42, width, 111);
      rect(ctx, wall, x + 5, 47, width - 10, 102);
      rect(ctx, "#f6db9e", x + 26, 52, width - 52, 15);
      for (let signX = x + 33; signX < x + width - 30; signX += 11) {
        rect(ctx, wood, signX, 56, 6, 2);
        rect(ctx, wood, signX + 2, 58, 2, 4);
      }
      rect(ctx, "#594d4d", x + 12, 98, width - 24, 46);
      rect(ctx, "#edbb78", x + 17, 104, width - 34, 29);
      for (let pane = x + 18; pane < x + width - 14; pane += 23) {
        rect(ctx, "#ba805a", pane, 104, 3, 29);
        rect(ctx, "#ffda93", pane + 4, 106, 13, 3);
      }
      rect(ctx, "#53433d", x, 73, width, 4);
      for (let i = 0; i < width; i += 16) {
        const end = Math.min(i + 16, width);
        const color = (i / 16) % 2 === 0 ? stripe : "#f5dfab";
        shape(ctx, color, [[x + i, 77], [x + end, 77], [x + end, 95], [x + i, 95], [x + i + 2, 90]]);
        rect(ctx, color, x + i, 95, end - i, 4);
      }
      rect(ctx, wood, x, 146, width, 7);
    }
    rect(ctx, "#9b7b6d", 0, 153, 480, 147);
    rect(ctx, "#c9a690", 0, 159, 480, 141);
    for (let y = 170; y < 300; y += 22) {
      rect(ctx, "#a78477", 0, y, 480, 2);
      rect(ctx, "#dfbba0", 0, y + 2, 480, 1);
      for (let x = (y % 4) * 14; x < 480; x += 54) rect(ctx, "#af8d80", x, y, 1, 22);
    }
    for (let i = 0; i < 420; i++) {
      rect(ctx, i % 2 ? "#d5b098" : "#be9a85", (i * 133) % 480, 162 + (i * 79) % 138, i % 3 + 1, 1);
    }
    for (const [x, y] of [[13, 170], [51, 175], [408, 169], [444, 179]]) {
      rect(ctx, "#795743", x, y - 13, 29, 17);
      rect(ctx, "#b28254", x + 1, y - 5, 27, 8);
      for (let i = 0; i < 6; i++) {
        rect(ctx, "#d98039", x + 3 + i * 4, y - 12 - i % 2 * 2, 4, 4);
        rect(ctx, "#efae52", x + 3 + i * 4, y - 12 - i % 2 * 2, 2, 1);
      }
    }
    rect(ctx, "#9a786b", 83, 247, 45, 4);
    rect(ctx, "#9a786b", 219, 232, 49, 4);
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

  return {
    market: {
      backdrop: backdrop(market),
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
      ],
    },
    shrine: {
      backdrop: backdrop(shrine),
      decorations: [stoneLantern("Left lantern", 126, 224), stoneLantern("Right lantern", 345, 244)],
    },
  };
})();
