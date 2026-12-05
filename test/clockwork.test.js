import { test } from "node:test";
import assert from "node:assert/strict";
import { collectBox, dropBox, stepClockwork } from "../src/rules/clockwork.ts";

test("an unclaimed box expires after three seconds and a second box cannot overwrite it", () => {
  const round = { elapsed: 2, ammo: 0, boxExpires: 0, refillEnds: 0, refillsLeft: 0 };
  assert.equal(dropBox(round, .15), false);
  assert.equal(dropBox(round, .149), true);
  round.elapsed = 4;
  assert.equal(dropBox(round, 0), false);
  round.elapsed = 5;
  assert.equal(collectBox(round), false);
  assert.equal(stepClockwork(round), true);
  assert.equal(round.boxExpires, 0);
  assert.equal(round.ammo, 0);
});
