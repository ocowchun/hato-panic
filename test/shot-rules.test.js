import assert from "node:assert/strict";
import { test } from "node:test";
import { keyboardAim, resolveShot } from "../src/rules/shots.ts";

const field = { width: 480, height: 300 };
const unexpectedRoll = () => assert.fail("This shot should not roll for a dodge");

function makeBird(overrides = {}) {
  return { x: 100, y: 100, state: "walking", face: 1, age: .4, walkTime: 3, ...overrides };
}

function makeRound(birds, decorations = [], ammo = 3) {
  return { ammo, shooed: 0, birds, broken: new Set(), level: { location: { decorations } } };
}

test("an empty shot does not change the round", () => {
  const bird = makeBird();
  const prop = { intact: [[90, 80, 20, 20]] };
  const round = makeRound([bird], [prop], 0);
  assert.equal(resolveShot(round, [100, 91], field, unexpectedRoll).kind, "empty");
  assert.equal(round.ammo, 0);
  assert.equal(round.shooed, 0);
  assert.equal(round.broken.size, 0);
  assert.deepEqual(bird, makeBird());
});

test("cover absorbs a shot before the bird, and broken cover stops blocking", () => {
  const bird = makeBird();
  const cover = { intact: [[89, 70, 24, 30]] };
  const round = makeRound([bird], [cover]);

  assert.equal(keyboardAim(round, field), undefined);
  assert.equal(resolveShot(round, [100, 91], field, unexpectedRoll).kind, "propBroken");
  assert.equal(round.ammo, 2);
  assert.equal(round.shooed, 0);
  assert.ok(round.broken.has(cover));
  assert.deepEqual(bird, makeBird());

  assert.deepEqual(keyboardAim(round, field), [100, 91]);
  assert.deepEqual(resolveShot(round, [100, 91], field, () => .9), { kind: "shooed", bird });
  assert.equal(round.ammo, 1);
  assert.equal(round.shooed, 1);
  assert.equal(bird.state, "startled");
  assert.equal(bird.age, 0);
});

test("props with the same display name break independently", () => {
  const first = { name: "Beer bottle", intact: [[40, 50, 10, 20]] };
  const second = { name: "Beer bottle", intact: [[60, 50, 10, 20]] };
  const round = makeRound([], [first, second]);
  assert.equal(resolveShot(round, [45, 60], field, unexpectedRoll).kind, "propBroken");
  assert.equal(resolveShot(round, [45, 60], field, unexpectedRoll).kind, "miss");
  assert.deepEqual(round.broken, new Set([first]));
  assert.equal(resolveShot(round, [65, 60], field, unexpectedRoll).kind, "propBroken");
  assert.deepEqual(round.broken, new Set([first, second]));
  assert.equal(round.ammo, 0);
});

test("wide and near misses spend ammo, and a near miss keeps a running warning", () => {
  const bird = makeBird({ state: "warning", age: .8 });
  const round = makeRound([bird]);
  assert.equal(resolveShot(round, [134, 91], field, unexpectedRoll).kind, "miss");
  assert.equal(bird.swagger, undefined);
  assert.equal(resolveShot(round, [133, 91], field, unexpectedRoll).kind, "nearMiss");
  assert.deepEqual(bird.swagger, { age: 0, direction: -1 });
  bird.swagger.age = .13;
  assert.equal(resolveShot(round, [133, 91], field, unexpectedRoll).kind, "miss");
  assert.equal(bird.swagger.age, .13);
  assert.equal(bird.state, "warning");
  assert.equal(bird.age, .8);
  assert.equal(round.shooed, 0);
  assert.equal(round.ammo, 0);
});

test("a bird can dodge once below the threshold and the follow-up spends another pellet", () => {
  const bird = makeBird({ state: "warning", age: .75 });
  const round = makeRound([bird]);
  assert.equal(resolveShot(round, [103, 91], field, () => .07999).kind, "dodged");
  assert.equal(round.ammo, 2);
  assert.equal(round.shooed, 0);
  assert.equal(bird.state, "warning");
  assert.equal(bird.age, .75);
  assert.equal(bird.hasDodged, true);
  assert.deepEqual(bird.swagger, { age: 0, direction: -1, dodge: true });
  assert.deepEqual(resolveShot(round, [103, 91], field, unexpectedRoll), { kind: "shooed", bird });
  assert.equal(round.ammo, 1);
  assert.equal(round.shooed, 1);
  assert.equal(bird.swagger, null);
  assert.equal(bird.runOff, true);
  assert.equal(resolveShot(round, [103, 91], field, unexpectedRoll).kind, "miss");
  assert.equal(round.shooed, 1);
});

test("a roll at the threshold and a shot at an airborne bird both land", () => {
  const walking = makeBird();
  const flyingIn = makeBird({ state: "arriving" });
  assert.equal(resolveShot(makeRound([walking]), [100, 91], field, () => .08).kind, "shooed");
  assert.equal(resolveShot(makeRound([flyingIn]), [100, 91], field, unexpectedRoll).kind, "shooed");
  assert.equal(flyingIn.runOff, false);
});

test("the frontmost overlapping bird takes the hit", () => {
  const back = makeBird({ y: 95 });
  const front = makeBird({ y: 100 });
  const round = makeRound([back, front]);
  assert.deepEqual(resolveShot(round, [100, 91], field, () => .9), { kind: "shooed", bird: front });
  assert.equal(back.state, "walking");
});

test("keyboard aim skips covered birds and prioritizes an exposed warning", () => {
  const covered = makeBird({ state: "warning", age: 1.1 });
  const open = makeBird({ x: 200, state: "warning", age: .5 });
  const walking = makeBird({ x: 300 });
  const cover = { intact: [[89, 70, 24, 30]] };
  const round = makeRound([walking, covered, open], [cover]);
  assert.deepEqual(keyboardAim(round, field), [200, 91]);
});
