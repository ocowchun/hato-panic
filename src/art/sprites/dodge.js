import dodgeUrl from "./dodge.png?no-inline";

const sheet = new Image();
sheet.src = dodgeUrl;

const frameWidth = 40;
const frameHeight = 32;
const anchorX = 20;
const anchorY = 27;
const poseTimes = [.04, .115, .16, Infinity];

export function drawDodgeSprite(ctx, reactionAge) {
  if (!sheet.complete || sheet.naturalWidth === 0) return false;

  const frame = poseTimes.findIndex(end => reactionAge < end);
  ctx.drawImage(sheet, frame * frameWidth, 0, frameWidth, frameHeight,
    -anchorX, -anchorY, frameWidth, frameHeight);
  return true;
}
