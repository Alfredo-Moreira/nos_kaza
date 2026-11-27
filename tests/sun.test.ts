// The sun over Praia (src/geometry/sun.ts) against what the sky does at 15° N: overhead and
// to the north around the June solstice, low in the south in December, rising due east at
// the equinox, and about 11 to 13 hours of sun above the horizon through the year.
import assert from "node:assert/strict";
import { test } from "node:test";
import { clock, compass, daylight, sunAt } from "../src/geometry/sun.ts";

/** The highest the sun gets that day, and where it is then. */
function noon(month: number, day: number) {
  let best = sunAt(month, 0, day);
  for (let m = 0; m < 24 * 60; m += 2) {
    const s = sunAt(month, m, day);
    if (s.altitude > best.altitude) best = s;
  }
  return best;
}

test("June solstice: the sun passes north of Praia, about 81.5° up", () => {
  const s = noon(6, 21);
  assert.ok(Math.abs(s.altitude - 81.5) < 0.6, `altitude ${s.altitude}`);
  assert.ok(s.azimuth < 5 || s.azimuth > 355, `azimuth ${s.azimuth}`);
});

test("December solstice: the sun stays in the south, about 51.6° up at noon", () => {
  const s = noon(12, 21);
  assert.ok(Math.abs(s.altitude - 51.6) < 0.6, `altitude ${s.altitude}`);
  assert.ok(Math.abs(s.azimuth - 180) < 5, `azimuth ${s.azimuth}`);
});

test("solar noon in Praia is about 12:30 on the clock (UTC-1, 23.5° W)", () => {
  let at = 0, best = -90;
  for (let m = 11 * 60; m < 14 * 60; m++) if (sunAt(3, m, 20).altitude > best) [best, at] = [sunAt(3, m, 20).altitude, m];
  assert.ok(at > 12 * 60 + 15 && at < 12 * 60 + 50, clock(at));
});

test("at the March equinox the sun rises in the east and sets in the west", () => {
  const { from, to } = daylight(3, 0, 2);
  assert.equal(compass(sunAt(3, from).azimuth), "e");
  assert.equal(compass(sunAt(3, to).azimuth), "w");
});

// The sun's centre above the horizon (no refraction): 2 H0 / 15 hours, cos H0 = -tan(lat) tan(decl).
test("the sun is up about 11.1 hours in December and 12.9 in June", () => {
  const hours = (m: number) => { const d = daylight(m, 0, 2); return (d.to - d.from) / 60; };
  assert.ok(hours(12) > 10.9 && hours(12) < 11.3, `December ${hours(12)}`);
  assert.ok(hours(6) > 12.7 && hours(6) < 13.1, `June ${hours(6)}`);
});

test("compass directions and clock times", () => {
  assert.deepEqual([0, 44, 46, 90, 180, 270, 337, 359].map(compass), ["n", "ne", "ne", "e", "s", "w", "nw", "n"]);
  assert.equal(clock(17 * 60 + 30), "17:30");
  assert.equal(clock(6 * 60 + 5), "06:05");
});
