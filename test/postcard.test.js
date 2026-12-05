import { test } from "node:test";
import assert from "node:assert/strict";
import { personalBest, postcardNote } from "../src/postcard.ts";

test("a clean round beats a higher shoo count and records are per location", () => {
  const messy = { shooed: 9, splats: 1, broken: 0 };
  const clean = { shooed: 4, splats: 0, broken: 0 };
  assert.deepEqual(personalBest("test-veranda", messy), { best: messy, improved: true });
  assert.deepEqual(personalBest("test-veranda", clean), { best: clean, improved: true });
  assert.deepEqual(personalBest("test-veranda", messy), { best: clean, improved: false });
  assert.deepEqual(personalBest("test-shrine", messy), { best: messy, improved: true });
  assert.match(postcardNote(clean), /one-star review/);
});
