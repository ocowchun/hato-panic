type Point = readonly [x: number, y: number];
type Playfield = { width: number; height: number };
type Direction = -1 | 1;
type BirdState = "warning" | "calling" | "walking" | "crouching" | "dashing" | "hopping"
  | "perching" | "arriving" | "satisfied" | "startled" | "flying" | "gone";

type Bird = {
  x: number;
  y: number;
  face: Direction;
  state: BirdState;
  age: number;
  walkTime: number;
  swagger?: { age: number; direction: Direction; dodge?: boolean } | null;
  hasDodged?: boolean;
  runOff?: boolean;
};

type Decoration = {
  intact: readonly (readonly [left: number, top: number, width: number, height: number, color?: string])[];
};

type ShotRound = {
  ammo: number;
  shooed: number;
  birds: readonly Bird[];
  broken: Set<Decoration>;
  level: { location: { decorations: readonly Decoration[] } };
};

type ShotResult =
  | { kind: "empty" | "miss" | "nearMiss" | "dodged" | "propBroken" }
  | { kind: "shooed"; bird: Bird };

const dodgeChance = .08;
const targetPriority: readonly BirdState[] = [
  "warning", "calling", "walking", "crouching", "dashing", "hopping", "perching", "arriving", "satisfied",
];
export const swaggerStates: readonly BirdState[] = ["walking", "perching", "warning", "calling", "crouching", "satisfied"];
const dodgeStates: readonly BirdState[] = ["walking", "warning", "calling"];

function decorationAt(round: ShotRound, [x, y]: Point): Decoration | undefined {
  return round.level.location.decorations.find(decoration => !round.broken.has(decoration) && decoration.intact.some(
    ([left, top, width, height]) => x >= left && x < left + width && y >= top && y < top + height,
  ));
}

function clearAim(round: ShotRound, bird: Bird, { width, height }: Playfield): Point | undefined {
  const x = Math.round(bird.x);
  const y = Math.round(bird.y);
  const face = bird.swagger?.direction ?? bird.face;
  // Aim at the body, its exposed edges, or the head when the body is behind cover.
  const points: Point[] = [[x, y - 9], [x - 8, y - 9], [x + 8, y - 9], [x + 9 * face, y - 17]];
  return points.find(point => point[0] >= 0 && point[0] < width && point[1] >= 0 && point[1] < height
    && !decorationAt(round, point));
}

export function keyboardAim(round: ShotRound, playfield: Playfield): Point | undefined {
  const birds = round.birds.filter(bird => targetPriority.includes(bird.state)).sort((a, b) =>
    targetPriority.indexOf(a.state) - targetPriority.indexOf(b.state)
      || (a.state === "walking" ? (a.walkTime - a.age) - (b.walkTime - b.age) : b.age - a.age));
  for (const bird of birds) {
    const aim = clearAim(round, bird, playfield);
    if (aim) return aim;
  }
}

function shotDistance(bird: Bird, [x, y]: Point): number {
  return Math.hypot(Math.max(0, Math.abs(x - bird.x) - 20), Math.max(0, bird.y - 33 - y, y - bird.y - 5));
}

export function resolveShot(round: ShotRound, point: Point, playfield: Playfield, random: () => number): ShotResult {
  if (round.ammo === 0) return { kind: "empty" };
  round.ammo--;

  const decoration = decorationAt(round, point);
  if (decoration) {
    round.broken.add(decoration);
    return { kind: "propBroken" };
  }

  const candidates = round.birds.filter(bird => targetPriority.includes(bird.state) && clearAim(round, bird, playfield));
  const target = candidates.filter(bird => shotDistance(bird, point) === 0).sort((a, b) => b.y - a.y)[0];
  const [x] = point;
  if (!target) {
    let nearest: Bird | undefined;
    let distance = 14;
    for (const bird of candidates) {
      if (bird.swagger || !swaggerStates.includes(bird.state)) continue;
      const gap = shotDistance(bird, point);
      if (gap < distance) {
        nearest = bird;
        distance = gap;
      }
    }
    if (!nearest) return { kind: "miss" };
    nearest.swagger = { age: 0, direction: x > nearest.x ? -1 : 1 };
    return { kind: "nearMiss" };
  }

  const away = x > target.x ? -1 : 1;
  if (!target.hasDodged && dodgeStates.includes(target.state) && random() < dodgeChance) {
    target.hasDodged = true;
    target.swagger = { age: 0, direction: away, dodge: true };
    return { kind: "dodged" };
  }

  target.face = away;
  target.runOff = swaggerStates.includes(target.state) || target.state === "dashing";
  target.swagger = null;
  target.state = "startled";
  target.age = 0;
  round.shooed++;
  return { kind: "shooed", bird: target };
}
