import { swaggerStates, type Bird, type BirdState, type Direction } from "./birds.ts";

export const roundDuration = 45;

type BirdKind = "ordinary" | "dash" | "caller";

type Arrival = {
  at: number;
  x: number;
  y: number;
  side: Direction;
  walkTime: number;
  kind: BirdKind;
  pair?: number;
};

type RoundBird = Bird & {
  perchX: number;
  targetX: number;
  targetY: number;
  side: Direction;
  kind: BirdKind;
  pair?: number;
  dashStart: number;
};

type Position = { x: number; y: number };

type TimedRound = {
  elapsed: number;
  next: number;
  birds: RoundBird[];
  mess: Position[];
  shots: (Position & { age: number; hit: boolean })[];
  level: { arrivals: readonly Arrival[] };
};

type EmitCue = (cue: "splat" | "takeoff") => void;

function opposite(side: Direction): Direction {
  return side === -1 ? 1 : -1;
}

function spawn({ x, y, side, walkTime, kind, pair }: Arrival): RoundBird {
  const perchX = x + side * 32;
  return {
    x: perchX + side * 100,
    y: 40,
    perchX,
    targetX: x,
    targetY: y,
    side,
    face: opposite(side),
    state: "arriving",
    age: 0,
    walkTime,
    kind,
    pair,
    dashStart: x,
  };
}

function transition(bird: RoundBird, state: BirdState) {
  bird.state = state;
  bird.age = 0;
}

const callableStates: readonly BirdState[] = ["arriving", "perching", "hopping", "walking"];

function callPartner(caller: RoundBird, birds: readonly RoundBird[]) {
  const partner = birds.find(bird => bird !== caller && bird.pair === caller.pair
    && callableStates.includes(bird.state));
  if (partner) partner.walkTime = Math.min(partner.walkTime, partner.state === "walking" ? partner.age : 0);
}

function updateBird(bird: RoundBird, dt: number, round: TimedRound, fieldWidth: number, emit: EmitCue) {
  bird.age += dt;
  switch (bird.state) {
    case "arriving": {
      const t = Math.min(1, bird.age / .85);
      bird.x = bird.perchX + bird.side * 100 * (1 - t);
      bird.y = 95 - 55 * (1 - t);
      if (t === 1) transition(bird, "perching");
      break;
    }
    case "perching":
      bird.face = bird.age < .45 ? bird.side : opposite(bird.side);
      if (bird.age >= 1.05) transition(bird, "hopping");
      break;
    case "hopping": {
      const t = Math.min(1, bird.age / .6);
      bird.x = bird.perchX + (bird.targetX - bird.perchX) * t;
      bird.y = 95 + (bird.targetY - 95) * t - Math.sin(t * Math.PI) * 12;
      if (t === 1) transition(bird, bird.kind === "dash" ? "crouching" : "walking");
      break;
    }
    case "crouching":
      if (bird.age >= .55) {
        bird.dashStart = bird.x;
        transition(bird, "dashing");
      }
      break;
    case "dashing": {
      const progress = Math.min(1, bird.age / .48);
      bird.x = bird.dashStart + bird.face * 98 * progress;
      if (progress === 1) transition(bird, "walking");
      break;
    }
    case "walking":
      if (!bird.swagger && Math.floor(bird.age * 9) % 3 !== 2) bird.x += bird.face * dt * 12;
      if (bird.age >= bird.walkTime) transition(bird, bird.kind === "caller" ? "calling" : "warning");
      break;
    case "calling":
      if (bird.age >= .65) {
        callPartner(bird, round.birds);
        transition(bird, "warning");
      }
      break;
    case "warning":
      if (bird.age >= 1.25) {
        round.mess.push({ x: bird.x - bird.face * 11, y: bird.y + 2 });
        emit("splat");
        transition(bird, "satisfied");
      }
      break;
    case "satisfied":
      if (bird.age > .65) transition(bird, "flying");
      break;
    case "startled": {
      const takeoff = bird.runOff ? .44 : .29;
      if (bird.runOff) bird.x += bird.face * 88 * Math.max(0, Math.min(dt, bird.age - .18));
      if (bird.age > takeoff) {
        transition(bird, "flying");
        emit("takeoff");
      }
      break;
    }
    case "flying":
      bird.x += bird.face * 104 * dt;
      bird.y -= (64 + bird.age * 25) * dt;
      if (bird.y < -15 || bird.x < -25 || bird.x > fieldWidth + 25) bird.state = "gone";
      break;
  }
  if (bird.swagger) {
    const { age, direction, dodge } = bird.swagger;
    if (!swaggerStates.includes(bird.state) || age + dt >= .52) {
      bird.swagger = null;
    } else {
      bird.swagger.age += dt;
      const stride = Math.max(0, Math.min(dt, (dodge ? .16 : .30) - age));
      const speed = dodge ? 136 : 52;
      bird.x = Math.max(18, Math.min(fieldWidth - 18, bird.x + direction * speed * stride));
      if (bird.state === "perching") bird.perchX = bird.x;
    }
  }
}

// The clock stops at sunset, but birds and shots still get the full capped final step.
export function advanceRound(round: TimedRound, frameSeconds: number, fieldWidth: number, emit: EmitCue): boolean {
  const dt = Math.max(0, Math.min(.1, frameSeconds));
  round.elapsed = Math.min(roundDuration, round.elapsed + dt);
  const { arrivals } = round.level;
  while (arrivals[round.next]?.at <= round.elapsed) {
    round.birds.push(spawn(arrivals[round.next++]));
  }
  for (const bird of round.birds) updateBird(bird, dt, round, fieldWidth, emit);
  round.birds = round.birds.filter(bird => bird.state !== "gone");
  for (const shot of round.shots) shot.age += dt;
  round.shots = round.shots.filter(shot => shot.age < .26);
  return round.elapsed >= roundDuration;
}
