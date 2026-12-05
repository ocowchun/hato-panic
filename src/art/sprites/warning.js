import warningUrl from "./warning.png?no-inline";

const sheet = new Image();
sheet.src = warningUrl;

const frameWidth = 40;
const frameHeight = 32;
const anchorX = 20;
const anchorY = 27;
const paletteRows = { ordinary: 0, dash: 1, caller: 2 };

export function drawWarningSprite(ctx, kind, age) {
  if (!sheet.complete || sheet.naturalWidth === 0) return false;

  const frame = age < .075 ? 0 : age < .15 ? 1 : 2;
  const row = paletteRows[kind];
  ctx.drawImage(sheet, frame * frameWidth, row * frameHeight, frameWidth, frameHeight,
    -anchorX, -anchorY, frameWidth, frameHeight);
  return true;
}
