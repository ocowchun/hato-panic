type Score = { shooed: number; splats: number; broken: number };

const sessionBests = new Map<string, Score>();

export function isClean(score: Score) {
  return score.splats === 0 && score.broken === 0;
}

function beats(score: Score, best: Score) {
  return (Number(isClean(score)) - Number(isClean(best))
    || score.shooed - best.shooed
    || best.broken - score.broken
    || best.splats - score.splats) > 0;
}

function validCount(value: unknown) {
  return typeof value === "number" && Number.isSafeInteger(value) && value >= 0;
}

export function personalBest(level: string, score: Score) {
  const key = `hato-panic:best:v1:${level}`;
  let best = sessionBests.get(key);
  try {
    const stored = JSON.parse(localStorage.getItem(key) ?? "null");
    if (stored && validCount(stored.shooed) && validCount(stored.splats) && validCount(stored.broken)
      && (!best || beats(stored, best))) {
      best = stored;
    }
  } catch {
    // The session record also works when browser storage is unavailable.
  }
  if (best && !beats(score, best)) return { best, improved: false };

  sessionBests.set(key, score);
  try {
    localStorage.setItem(key, JSON.stringify(score));
  } catch {
    // Keep the record for this session.
  }
  return { best: score, improved: true };
}

const damageNotes: ReadonlyMap<string, string> = new Map([
  ["Teapot", "The teapot requests a transfer."],
  ["Bonsai", "The bonsai asked for a trim."],
  ["Beer bottle", "The pigeons heard last call."],
  ["Glazed planter", "The planter has left the premises."],
  ["Ceramic tanuki", "The tanuki demands a stunt double."],
  ["Left lantern", "The lantern is taking a night off."],
  ["Right lantern", "The lantern is taking a night off."],
]);

export function postcardNote(score: Score, firstBreak?: string) {
  if (firstBreak) return damageNotes.get(firstBreak) ?? "The repair crew wants overtime.";
  if (isClean(score)) return "The pigeons left a one-star review.";
  if (score.shooed === 0) return "The pigeons thought it was an open house.";
  if (score.splats === 1) return "One pigeon left a forwarding address.";
  return "The pigeons insist it’s modern art.";
}

export function postcardHeadline(score: Score, newBest: boolean, firstBreak?: string) {
  if (firstBreak === "Teapot") return "Teapot resigns";
  if (firstBreak === "Beer bottle") return "Last call comes early";
  if (firstBreak) return "Pigeon denies everything";
  if (newBest) return "Local bird in shambles";
  if (isClean(score)) return "Pigeons demand recount";
  if (score.shooed === 0) return "Pigeons claim the garden";
  return "Pigeons call it modern art";
}
