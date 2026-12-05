import assert from "node:assert/strict";
import { test } from "node:test";
import { advanceRound } from "../src/rules/round.ts";

const fieldWidth = 480;
const noCue = () => assert.fail("No sound cue was expected");

function arrival(at) {
  return { at, x: 100, y: 220, side: -1, walkTime: 3, kind: "ordinary" };
}

function makeBird(overrides) {
  return { x: 100, y: 220, face: 1, walkTime: 3, ...overrides };
}

function makeRound(overrides) {
  return { elapsed: 0, next: 0, birds: [], mess: [], shots: [], level: { arrivals: [] }, ...overrides };
}

test("a slow frame advances only 100 ms and leaves later arrivals waiting", () => {
  const round = makeRound({ level: { arrivals: [arrival(.05), arrival(.15)] } });

  assert.equal(advanceRound(round, .4, fieldWidth, noCue), false);
  assert.equal(round.elapsed, .1);
  assert.equal(round.next, 1);
  assert.equal(round.birds.length, 1);
  assert.equal(round.birds[0].state, "arriving");
  assert.equal(round.birds[0].age, .1);
});

test("sunset caps the clock and still counts a splat from the final frame", () => {
  const bird = makeBird({ state: "warning", age: 1.18 });
  const round = makeRound({
    elapsed: 44.97,
    birds: [bird],
    level: { arrivals: [arrival(45), arrival(45.01)] },
    shots: [{ x: 20, y: 30, age: .2, hit: false }],
  });
  const cues = [];

  assert.equal(advanceRound(round, .08, fieldWidth, cue => cues.push(cue)), true);
  assert.equal(round.elapsed, 45);
  assert.equal(round.next, 1);
  assert.equal(round.birds[1].age, .08);
  assert.deepEqual(round.mess, [{ x: 89, y: 222 }]);
  assert.equal(bird.state, "satisfied");
  assert.deepEqual(round.shots, []);
  assert.deepEqual(cues, ["splat"]);
});

test("a call leaves a partner's running warning on schedule", () => {
  const caller = makeBird({ state: "calling", kind: "caller", age: .62, pair: 1 });
  const partner = makeBird({ state: "warning", age: 1.125, pair: 1 });
  const round = makeRound({ birds: [caller, partner] });
  const cues = [];

  advanceRound(round, .0625, fieldWidth, noCue);
  assert.equal(caller.state, "warning");
  assert.equal(caller.age, 0);
  assert.equal(partner.state, "warning");
  assert.equal(partner.age, 1.1875);
  assert.equal(partner.walkTime, 3);
  advanceRound(round, .0625, fieldWidth, cue => cues.push(cue));
  assert.equal(partner.state, "satisfied");
  assert.equal(round.mess.length, 1);
  assert.deepEqual(cues, ["splat"]);
});

test("a call moves a walking partner into warning on its turn in the same frame", () => {
  const caller = makeBird({ state: "calling", kind: "caller", age: .62, pair: 1 });
  const partner = makeBird({ state: "walking", age: .5, pair: 1 });
  const round = makeRound({ birds: [caller, partner] });

  advanceRound(round, .0625, fieldWidth, noCue);
  assert.equal(partner.walkTime, .5);
  assert.equal(partner.state, "warning");
  assert.equal(partner.age, 0);
});
