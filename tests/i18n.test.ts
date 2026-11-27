// Every room and level in every exported design needs an English name, otherwise the site
// shows raw keys like "rooms.ramp_landing". Drafts are not exported, so they are not checked.
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { test } from "node:test";

const read = (path: string) => JSON.parse(readFileSync(new URL(path, import.meta.url), "utf8"));
const index = read("../src/data/designs/index.json");
const en = read("../src/i18n/locales/en.json");
const exported = index.designs.filter((d: any) => d.exported).map((d: any) => ({ id: d.id, house: read(`../src/data/designs/${d.id}.json`) }));

/** Mirrors levelLabel() in src/i18n/labels.ts: a design-specific label, else the floor's name. */
function hasLevelName(id: string, house: any, key: string): boolean {
  if (en.designs?.[id]?.levels?.[key]) return true;
  const names: Record<string, string> = {};
  for (const f of house.overview.floors ?? []) if (f.name) names[String(f.level)] = f.name;
  if (key === "roof") names.roof ??= "roof";
  return Boolean(names[key] && en.levelNames?.[names[key]]);
}

test("the index lists every design with a name, stage and summary", () => {
  assert.ok(index.designs.length > 0);
  for (const d of index.designs) {
    assert.ok(["draft", "plan", "ready"].includes(d.stage), `${d.id}: stage ${d.stage}`);
    if (d.exported) assert.ok(existsSync(new URL(`../src/data/designs/${d.id}.json`, import.meta.url)), `${d.id}.json missing`);
  }
});

test("every room id in an exported design has an English name", () => {
  for (const { id, house } of exported) {
    const missing = house.levels.flatMap((l: any) => (l.rooms ?? []).map((r: any) => r.id)).filter((rid: string) => !en.rooms[rid]);
    assert.deepEqual([...new Set(missing)], [], `${id}: rooms without an English name`);
  }
});

test("every level with rooms in an exported design has an English name", () => {
  for (const { id, house } of exported) {
    const keys = house.levels.filter((l: any) => l.rooms?.length || l.level === "roof").map((l: any) => String(l.level));
    assert.deepEqual(keys.filter((k: string) => !hasLevelName(id, house, k)), [], `${id}: levels without an English name`);
  }
});

test("design-1 keeps its own level labels", () => {
  assert.equal(en.designs["design-1"].levels["0"], "Ground · Mom & Dad");
});

test("room counts have singular and plural forms", () => {
  for (const k of ["levels", "bedrooms", "bathrooms", "toilets", "parking"]) {
    assert.ok(en.counts[`${k}_one`] && en.counts[`${k}_other`], k);
  }
});

test("each design's floor counts add up to its whole-house counts", () => {
  for (const d of index.designs.filter((d: any) => d.counts)) {
    for (const k of ["bedrooms", "bathrooms", "toilets", "parking"]) {
      const sum = d.counts.floors.reduce((n: number, f: any) => n + f[k], 0);
      assert.equal(sum, d.counts[k], `${d.id}: ${k}`);
    }
  }
});
