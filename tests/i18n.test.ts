// Every room and level in the generated house data needs an English name,
// otherwise the site shows raw keys like "rooms.ramp_landing".
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

const house = JSON.parse(readFileSync(new URL("../src/data/house.json", import.meta.url), "utf8"));
const en = JSON.parse(readFileSync(new URL("../src/i18n/locales/en.json", import.meta.url), "utf8"));

test("every room id has an English name", () => {
  const missing = house.levels.flatMap((l: any) => (l.rooms ?? []).map((r: any) => r.id)).filter((id: string) => !en.rooms[id]);
  assert.deepEqual([...new Set(missing)], []);
});

test("every level with rooms has an English name", () => {
  const missing = house.levels.filter((l: any) => l.rooms?.length || l.level === "roof").map((l: any) => String(l.level)).filter((k: string) => !en.levels[k]);
  assert.deepEqual(missing, []);
});
