// Run: npm test  (node's built-in test runner; node strips the TypeScript types)
import assert from "node:assert/strict";
import { test } from "node:test";
import { regionFromText, yRangeFromText } from "../src/spec/text.ts";

test("regionFromText returns [x0, y0, x1, y1]", () => {
  assert.deepEqual(regionFromText("remainder of x 3.02-11.00, y 5.22-11.12 (~42 m2 + hall)"), [3.02, 5.22, 11.0, 11.12]);
  assert.deepEqual(regionFromText("remainder of x 3.02-13.62, y 5.22-11.12"), [3.02, 5.22, 13.62, 11.12]);
});

test("regionFromText rejects inverted or missing regions", () => {
  assert.equal(regionFromText("x 5-3, y 1-2"), undefined);
  assert.equal(regionFromText("open living area"), undefined);
});

test("yRangeFromText reads a y range", () => {
  assert.deepEqual(yRangeFromText("covered ramp bottom ~3.50 x 1.70 (y 13.66-15.33)"), [13.66, 15.33]);
});
