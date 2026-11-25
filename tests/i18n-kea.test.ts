// The Kriolu translation (src/i18n/locales/kea.json) must keep up with the English source:
// every English key translated, the same {{placeholders}} and <tags>, the plural forms both
// languages need, and design summaries translated from the spec's current English.
// Run: npm test  (node's built-in test runner; node strips the TypeScript types)
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { pickLanguage, siteLanguage } from "../src/i18n/detect.ts";

const read = (path: string) => JSON.parse(readFileSync(new URL(path, import.meta.url), "utf8"));
const en = read("../src/i18n/locales/en.json");
const kea = read("../src/i18n/locales/kea.json");
const index = read("../src/data/designs/index.json");

type Tree = { [key: string]: string | Tree };

/** Every leaf as "a.b.c" -> text. */
function flatten(tree: Tree, prefix = "", out = new Map<string, string>()): Map<string, string> {
  for (const [k, v] of Object.entries(tree)) {
    const key = prefix ? `${prefix}.${k}` : k;
    if (typeof v === "string") out.set(key, v);
    else flatten(v, key, out);
  }
  return out;
}

const enKeys = flatten(en);
const keaKeys = flatten(kea);
const PLURAL = /_(zero|one|two|few|many|other)$/;
/** A design summary: translated in kea only (the English lives in the spec). */
const SUMMARY = /^designs\.[^.]+\.(summary|summarySource)$/;

const placeholders = (s: string) => [...s.matchAll(/\{\{\s*([^,}\s]+)[^}]*\}\}/g)].map((m) => m[1]).sort();
const tags = (s: string) => [...s.matchAll(/<\/?([a-zA-Z0-9]+)\s*\/?>/g)].map((m) => m[0]).sort();

test("every English key has a Kriolu translation", () => {
  const missing = [...enKeys.keys()].filter((k) => !keaKeys.has(k));
  assert.deepEqual(missing, [], "keys in en.json missing from kea.json (translate them)");
});

test("Kriolu has no keys that English lacks (except design summaries)", () => {
  const extra = [...keaKeys.keys()].filter((k) => !enKeys.has(k) && !SUMMARY.test(k));
  assert.deepEqual(extra, [], "keys in kea.json that en.json does not have (renamed or removed?)");
});

test("no Kriolu text is empty", () => {
  assert.deepEqual([...keaKeys].filter(([, v]) => !v.trim()).map(([k]) => k), []);
});

test("placeholders and tags match between English and Kriolu", () => {
  for (const [key, text] of enKeys) {
    const tr = keaKeys.get(key);
    if (tr === undefined) continue; // reported by the completeness test
    assert.deepEqual(placeholders(tr), placeholders(text), `${key}: {{placeholders}} differ`);
    assert.deepEqual(tags(tr), tags(text), `${key}: <tags> differ`);
  }
});

test("plural forms match, and Kriolu has every form its plural rules use", () => {
  // CLDR gives Kriolu only "other" (nouns after a number stay singular: 3 kuartu); browsers
  // without Kriolu data fall back to English rules, so kea keeps the English forms too.
  const forms = (keys: Map<string, string>) => {
    const byBase = new Map<string, Set<string>>();
    for (const k of keys.keys()) {
      const m = PLURAL.exec(k);
      if (!m) continue;
      const base = k.slice(0, -m[0].length);
      byBase.set(base, (byBase.get(base) ?? new Set()).add(m[1]));
    }
    return byBase;
  };
  const enForms = forms(enKeys);
  const keaForms = forms(keaKeys);
  const needed = new Intl.PluralRules("kea").resolvedOptions().pluralCategories;
  for (const [base, set] of enForms) {
    assert.deepEqual([...(keaForms.get(base) ?? [])].sort(), [...set].sort(), `${base}: plural forms differ`);
    for (const form of needed) assert.ok(keaForms.get(base)?.has(form), `${base}_${form} missing (Kriolu plural rules use it)`);
  }
  for (const base of keaForms.keys()) assert.ok(enForms.has(base), `${base}: plural forms only in Kriolu`);
});

test("translated design summaries were made from the spec's current English", () => {
  for (const [id, entry] of Object.entries<any>(kea.designs ?? {})) {
    if (entry.summary === undefined && entry.summarySource === undefined) continue;
    const design = index.designs.find((d: any) => d.id === id);
    assert.ok(design, `${id}: no such design in index.json`);
    assert.ok(entry.summary && entry.summarySource, `${id}: needs both summary and summarySource`);
    // The site shows English until this is fixed; the test says so sooner.
    assert.equal(entry.summarySource, design.summary, `${id}: the spec's summary changed; translate it again and update summarySource`);
  }
});

test("design-1 keeps its own Kriolu level labels", () => {
  for (const key of Object.keys(en.designs["design-1"].levels)) assert.ok(kea.designs["design-1"].levels[key], key);
});

test("the site opens in Kriolu for kea or Portuguese browsers, otherwise English", () => {
  const codes = ["en", "kea"];
  const pick = (inputs: Parameters<typeof pickLanguage>[0]) => pickLanguage(inputs, codes, "en");
  assert.equal(pick({ browser: ["kea"] }), "kea");
  assert.equal(pick({ browser: ["kea-CV", "en"] }), "kea");
  assert.equal(pick({ browser: ["pt-CV"] }), "kea");
  assert.equal(pick({ browser: ["pt-PT", "pt"] }), "kea");
  assert.equal(pick({ browser: ["pt"] }), "kea");
  assert.equal(pick({ browser: ["pt-BR"] }), "kea");
  assert.equal(pick({ browser: ["fr-FR"] }), "en");
  assert.equal(pick({ browser: ["en-US", "pt-CV"] }), "en", "the browser's first language wins");
  assert.equal(pick({ browser: [] }), "en");
  // A choice made before beats the browser; a ?lng= link beats both. Unknown values are ignored.
  assert.equal(pick({ stored: "kea", browser: ["en-US"] }), "kea");
  assert.equal(pick({ stored: "en", browser: ["pt-CV"] }), "en");
  assert.equal(pick({ stored: "xx", browser: ["pt-CV"] }), "kea");
  assert.equal(pick({ query: "kea", stored: "en" }), "kea");
  assert.equal(pick({ query: "pt-cv" }), "kea");
  assert.equal(pick({ query: "zz", stored: "kea" }), "kea");
  assert.equal(siteLanguage("EN_gb", codes), "en");
});
