// Everything outside a level's walls that the spec describes for that level:
// the dark basalt base of the raised ground floor, the front steps (with their handrails)
// and landing, the parents' porcelain deck and its pergola, the garden over the garage with
// its tree planters, banana and mango trees, balconies with guards and planters, the shared
// BBQ pergola, and the buried cistern under the garage.
// Heights in the spec are absolute (above the street); the level group sits at its own
// elevation, so everything here is drawn relative to it. Tree and shrub positions inside
// their planters are indicative (tinted in Review mode, architecture.md §7b).
import { useEffect, useMemo } from "react";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import type { LevelModel } from "../../geometry/levelModel";
import type { Design } from "../../spec/design";
import { useDesign } from "../../spec/DesignContext";
import { type Box, elevation, roomBox, val } from "../../spec/read";
import type { Outdoor as OutdoorItem } from "../../spec/types";
import { guardBars, mergeSolids, mergeSolidsTopSplit, metreUVs, type Solid } from "../boxes";
import { banana, emptyParts, mango, type PlantParts, planting } from "../foliage";
import { type Materials, visual } from "../style";

const num = (text: unknown) => {
  const m = typeof text === "string" ? text.match(/([\d.]+)\s*m/) : null;
  return m ? Number(m[1]) : undefined;
};

interface Built {
  paved: Solid[]; // sand-stone porcelain all round (steps, landing, deck)
  balcony: Solid[]; // porcelain on top, render on the slab edge
  lawn: Solid[];
  planters: Solid[]; // basalt-clad raised tree planters
  boxes: Solid[]; // composite-slat planter boxes (balconies, BBQ)
  plinth: Solid[]; // the dark basalt base below the raised ground floor
  teak: Solid[];
  bronze: Solid[];
  soil: Solid[];
  water: Solid[];
  rails: THREE.BufferGeometry[]; // sloped handrails (bronze)
  pots: THREE.BufferGeometry[];
  indicative: Solid[]; // placed by the site from the spec's description, not exact spec numbers
  plants: PlantParts;
}

/** A square bar from a to b (three coordinates), for sloped rails. */
function bar(a: THREE.Vector3, b: THREE.Vector3, w: number, h: number) {
  const len = a.distanceTo(b);
  const g = new THREE.BoxGeometry(len, h, w);
  const m = new THREE.Matrix4().lookAt(a, b, new THREE.Vector3(0, 1, 0));
  const q = new THREE.Quaternion().setFromRotationMatrix(m).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.PI / 2));
  g.applyMatrix4(new THREE.Matrix4().compose(a.clone().lerp(b, 0.5), q, new THREE.Vector3(1, 1, 1)));
  return metreUVs(g);
}

/** A tapered round planter pot, spec (x, y) at height z. */
function pot(x: number, y: number, z: number, r: number, h: number) {
  const g = new THREE.LatheGeometry([new THREE.Vector2(0, 0), new THREE.Vector2(r * 0.78, 0), new THREE.Vector2(r, h * 0.96), new THREE.Vector2(r * 0.94, h), new THREE.Vector2(0, h * 0.9)], 18);
  g.translate(x, z, -y);
  return metreUVs(g);
}

/** Open-air rooms on a level below the street (a sunken garden): the garden surface leaves them open. */
function sunkenGardens(design: Design): Box[] {
  const out: Box[] = [];
  for (const l of design.house.levels) {
    const e = elevation(l);
    if (e === undefined || e >= 0) continue;
    for (const r of l.rooms ?? []) {
      const box = val(r.outdoor as never) === true ? roomBox(r) : undefined;
      if (box) out.push(box);
    }
  }
  return out;
}

function build(design: Design, model: LevelModel): Built {
  const { structure, rampChannel, grid: g } = design;
  const b: Built = { paved: [], balcony: [], lawn: [], planters: [], boxes: [], plinth: [], teak: [], bronze: [], soil: [], water: [], rails: [], pots: [], indicative: [], plants: emptyParts() };
  const level = model.level;
  const rel = (abs: number) => abs - model.elev;
  const items = new Map<string, OutdoorItem>((level.outdoor ?? []).map((o) => [o.id, o]));
  const depth = design.buildingDepth;
  const lotBack = design.lot.box[3];
  // Without a ramp, the garden and planters run to the lot's east boundary wall.
  const eastEdge = rampChannel?.[0] ?? design.lot.box[2] - structure.exterior;
  const wall = structure.exterior;
  const ceiling = val<number>(level.ceiling_height) ?? 2.7;
  const guardBar = visual.guardBar, gap = visual.guardGap;
  let seed = Math.round(model.elev * 10) + 7;
  const trees: Array<{ x: number; y: number; z: number; kind: "banana" | "mango"; scale: number }> = [];

  // The raised ground floor stands on a dark basalt base, from the street up to its floor
  // (style: "dark basalt stone base"): a thin cladding ring outside the shell, inside the lot,
  // and not along the back, which is buried by the garden.
  const raisedGround = model.elev > 0 && !design.house.levels.some((l) => { const e = elevation(l); return e !== undefined && e > 0 && e < model.elev; });
  if (raisedGround) {
    let ring = g.minus(g.dilate(model.shell, 2), model.shell);
    const keep = g.box([design.lot.box[0], design.lot.box[1], design.lot.box[2], (depth ?? lotBack) - 0.02]);
    ring = g.minus(ring, g.minus(g.box([-99, -99, 99, 99]), keep));
    // open where a door from the level below rises past this floor (a stair's street door)
    for (const cut of model.slabCuts) ring = g.minus(ring, g.box(cut));
    // and never across the ramp where the floor spans over it: the ramp runs on below, so there is
    // no ground for the base to stand on (a base along the ramp's side, on its wall, stays)
    if (rampChannel) ring = g.minus(ring, g.box([rampChannel[0] + 0.06, rampChannel[1], rampChannel[2] - 0.06, rampChannel[3]]));
    for (const r of g.greedy(ring)) b.plinth.push({ box: r.box, z0: rel(0), z1: 0.0 });
  }

  // Front landing and the steps up to it, with a handrail on both sides, and a guard on the
  // landing's open edges where it stands above the ground beside it.
  const landing = items.get("front_landing");
  if (landing?.from && landing.to) {
    const [x0, y0] = landing.from, [x1, y1] = landing.to;
    const top = rel(Number(landing.level ?? model.elev));
    b.paved.push({ box: [x0, y0, x1, y1], z0: rel(0), z1: top });
    const h = num(landing.guard) ?? 1.3;
    for (const side of landing.guard_edges ?? []) {
      if (side === "east" || side === "west") b.bronze.push(...guardBars("y", side === "east" ? x1 - 0.03 : x0 + 0.03, y0, y1, top, h, guardBar, gap));
      else b.bronze.push(...guardBars("x", side === "north" ? y1 - 0.03 : y0 + 0.03, x0, x1, top, h, guardBar, gap));
    }
  }
  const steps = items.get("front_steps");
  if (steps?.from && steps.to) {
    const risers = Number(steps.risers ?? 5), riser = Number(steps.riser ?? 0.18);
    const [x0, y0] = steps.from, [x1, y1] = steps.to;
    const tread = (x1 - x0) / (risers - 1);
    for (let k = 1; k < risers; k++) {
      b.paved.push({ box: [x0 + (k - 1) * tread, y0, x1, y1], z0: rel(0), z1: rel(k * riser) });
    }
    if (steps.handrails) {
      const top = rel(risers * riser);
      for (const y of [y0 + 0.05, y1 - 0.05]) {
        const a = new THREE.Vector3(x0 + 0.08, rel(riser) + 0.9, -y), c = new THREE.Vector3(x1 + 0.02, top + 0.9 - riser * 0.3, -y);
        const d = new THREE.Vector3(x1 + 0.35, top + 0.9, -y);
        b.rails.push(bar(a, c, 0.045, 0.045), bar(c, d, 0.045, 0.045));
        b.bronze.push({ box: [x0 + 0.06, y - 0.02, x0 + 0.1, y + 0.02], z0: rel(riser), z1: rel(riser) + 0.9 });
        b.bronze.push({ box: [x1 + 0.31, y - 0.02, x1 + 0.35, y + 0.02], z0: top, z1: top + 0.9 });
      }
    }
  }

  // Parents' deck (outdoor-grade porcelain, finishes.floor_living), its pergola, the garden
  // over the garage and the tree planters.
  const deck = items.get("rear_deck");
  if (deck) {
    const zones = level.zones ?? {};
    // across the living and kitchen zones when the floor has them, else the deck's own from/to
    const x0 = val(zones.living)?.x[0] ?? (zones.living ? undefined : deck.from?.[0]);
    const x1 = val(zones.kitchen)?.x[1] ?? (zones.kitchen ? undefined : deck.to?.[0]);
    const deckDepth = val<number>(deck.depth as any) ?? 2;
    if (x0 !== undefined && x1 !== undefined && depth !== undefined) {
      const box: Box = [x0, depth, x1, depth + deckDepth];
      b.paved.push({ box, z0: -0.14, z1: 0 });
      // garden surface: the garage roof between the house and the back wall, open over any
      // sunken garden dug below it. A garden the spec draws (`rear_garden` from/to) runs where it
      // says, inside the lot walls, even past the ramp when the ramp ends under the house.
      const drawn = items.get("rear_garden");
      const garden: Box = drawn?.from && drawn.to
        ? [Math.max(drawn.from[0], design.lot.box[0] + wall), Math.max(drawn.from[1], depth), Math.min(drawn.to[0], design.lot.box[2] - wall), Math.min(drawn.to[1], lotBack - wall)]
        : [wall, depth, eastEdge, lotBack - wall];
      const sunken = sunkenGardens(design);
      const lawn = sunken.length ? g.greedy(g.minus(g.box(garden), g.union(...sunken.map((s) => g.box(s))))).map((r) => r.box) : [garden];
      for (const box of lawn) b.lawn.push({ box, z0: -structure.slab, z1: -0.08 });
      if (deck.pergola) {
        // posts on the outer edge (two, or one every `post_spacing`), a beam on them, a ledger on
        // the house wall, teak-tone slats across
        const spacing = Number((deck.pergola as { post_spacing?: number }).post_spacing ?? 0);
        const n = spacing > 0 ? Math.max(1, Math.ceil((box[2] - box[0] - 0.16) / spacing)) : 1;
        const postXs = Array.from({ length: n + 1 }, (_, i) => box[0] + 0.08 + ((box[2] - box[0] - 0.16) * i) / n);
        for (const px of postXs) b.bronze.push({ box: [px - 0.06, box[3] - 0.14, px + 0.06, box[3] - 0.02], z0: 0, z1: ceiling - 0.16 });
        b.bronze.push({ box: [box[0], box[3] - 0.15, box[2], box[3] - 0.01], z0: ceiling - 0.36, z1: ceiling - 0.16 });
        b.bronze.push({ box: [box[0], depth, box[2], depth + 0.1], z0: ceiling - 0.36, z1: ceiling - 0.16 });
        for (let x = box[0] + 0.1; x <= box[2] - 0.1; x += 0.22) b.teak.push({ box: [x, depth, x + 0.05, box[3] + 0.08], z0: ceiling - 0.16, z1: ceiling });
      }
      if (deck.potted_plants) {
        // potted plants at the deck's outer corners (indicative)
        for (const [px, py] of [[box[0] + 0.45, box[3] - 0.5], [box[2] - 0.45, box[3] - 0.5]] as Array<[number, number]>) {
          b.pots.push(pot(px, py, 0, 0.3, 0.62));
          planting([px - 0.25, py - 0.25, px + 0.25, py + 0.25], 0.6, seed++, 0.5, 0.75, b.plants);
        }
      }
    }
  }
  const planters = items.get("tree_planters");
  if (planters) {
    const raised = Number(planters.raised_above_deck ?? 0.6);
    const width = num(String(planters.size ?? "").split("x")[0]) ?? 1.2;
    const back: Box = [wall, lotBack - wall - width, eastEdge, lotBack - wall];
    const hobby = model.level.rooms?.find((r) => r.id === "hobby");
    const hb = hobby ? roomBox(hobby) : undefined;
    const block: Box | undefined = hb && depth !== undefined ? [wall, depth + 0.4, hb[2], back[1] - 0.6] : undefined;
    for (const p of [back, block].filter(Boolean) as Box[]) {
      b.planters.push({ box: p, z0: -0.1, z1: raised });
      const soil: Box = [p[0] + 0.08, p[1] + 0.08, p[2] - 0.08, p[3] - 0.08];
      b.soil.push({ box: soil, z0: raised - 0.08, z1: raised - 0.04 });
      planting(soil, raised - 0.05, seed++, 0.6, 0.65, b.plants);
    }
    let k = 0;
    for (let x = back[0] + 1.2; x < back[2] - 0.6; x += 2.6, k++) {
      trees.push({ x, y: (back[1] + back[3]) / 2, z: raised - 0.05, kind: k % 2 ? "banana" : "mango", scale: k % 2 ? 1 : 0.85 });
    }
    if (block) trees.push({ x: (block[0] + block[2]) / 2, y: (block[1] + block[3]) / 2, z: raised - 0.05, kind: "banana", scale: 1 });
    if (block) b.indicative.push({ box: block, z0: 0, z1: raised + 0.05 });
  }
  // Green space over the roofed part of the ramp, at the parents' level.
  const rampGarden = items.get("ramp_garden");
  if (rampGarden?.from && rampGarden.to) {
    const [x0, y0] = rampGarden.from, [x1, y1] = rampGarden.to;
    const top = rel(Number(rampGarden.level ?? model.elev));
    b.lawn.push({ box: [x0, y0, x1, y1], z0: top - structure.slab, z1: top - 0.02 });
    if (rampGarden.planters) {
      const bed: Box = [x1 - 0.7, y0 + 1.0, x1 - 0.1, y1 - 0.3]; // long planter along the boundary side
      b.planters.push({ box: bed, z0: top - 0.02, z1: top + 0.5 });
      const soil: Box = [bed[0] + 0.07, bed[1] + 0.07, bed[2] - 0.07, bed[3] - 0.07];
      b.soil.push({ box: soil, z0: top + 0.42, z1: top + 0.46 });
      planting(soil, top + 0.45, seed++, 0.55, 0.6, b.plants);
      let k = 0;
      for (let y = bed[1] + 1.2; y < bed[3] - 0.8; y += 3.0, k++) trees.push({ x: (bed[0] + bed[2]) / 2, y, z: top + 0.45, kind: k % 2 ? "mango" : "banana", scale: k % 2 ? 0.75 : 0.95 });
      b.indicative.push({ box: bed, z0: top, z1: top + 0.55 });
    }
  }
  // Its front edge over the open ramp: a planter-topped wall with a 1.30 m guard above it.
  const edge = items.get("ramp_planter_wall");
  if (edge?.from && edge.to) {
    const [x0, y0] = edge.from, [x1, y1] = edge.to;
    const h = num(edge.guard) ?? 1.3;
    b.planters.push({ box: [x0, y0, x1, y1], z0: -0.2, z1: 0.5 });
    const soil: Box = [x0 + 0.06, y0 + 0.06, x1 - 0.06, y1 - 0.06];
    b.soil.push({ box: soil, z0: 0.44, z1: 0.48 });
    planting(soil, 0.46, seed++, 0.45, 0.45, b.plants);
    b.bronze.push(...guardBars("x", y0 + 0.03, x0, x1, 0.5, h, guardBar, gap));
  }

  // Balconies with the 1.30 m child-safe guard and planters inside, off the guard.
  const balcony = items.get("front_balcony");
  if (balcony?.from && balcony.to) {
    const [x0, y0] = balcony.from, [x1, y1] = balcony.to;
    const h = num(balcony.guard) ?? 1.3;
    b.balcony.push({ box: [x0, y0, x1, y1], z0: -structure.slab, z1: 0 });
    b.bronze.push(...guardBars("x", y0 + 0.03, x0, x1, 0, h, guardBar, gap));
    b.bronze.push(...guardBars("y", x0 + 0.03, y0, y1, 0, h, guardBar, gap));
    b.bronze.push(...guardBars("y", x1 - 0.03, y0, y1, 0, h, guardBar, gap));
    if (balcony.planters) {
      const pb: Box = [x0 + 0.3, y0 + 0.35, x1 - 0.3, y0 + 0.75];
      b.boxes.push({ box: pb, z0: 0, z1: 0.45 });
      const soil: Box = [pb[0] + 0.04, pb[1] + 0.04, pb[2] - 0.04, pb[3] - 0.04];
      b.soil.push({ box: soil, z0: 0.39, z1: 0.43 });
      planting(soil, 0.42, seed++, 0.5, 0.5, b.plants);
    }
  }

  // Shared BBQ area: bioclimatic louvred pergola, neighbour louvre screen, garden-edge guard.
  const bbq = model.rooms.find((r) => r.id === "bbq_area")?.box;
  const bbqSpec = (level.shared_bbq_area ?? {}) as Record<string, unknown>;
  if (bbq) {
    const [x0, y0, x1, y1] = bbq;
    const screenH = val<number>(bbqSpec.neighbour_wall as any) ?? 1.8;
    const guardH = val<number>(bbqSpec.guard_height as any) ?? 1.3;
    for (const x of [x0 + 0.1, (x0 + x1) / 2, x1 - 0.1]) {
      b.bronze.push({ box: [x - 0.08, y1 - 0.16, x + 0.08, y1], z0: 0, z1: ceiling });
    }
    b.bronze.push({ box: [x0, y1 - 0.16, x1, y1], z0: ceiling - 0.24, z1: ceiling }); // beam
    b.bronze.push({ box: [x0, y0, x0 + 0.12, y1], z0: ceiling - 0.24, z1: ceiling });
    b.bronze.push({ box: [x1 - 0.12, y0, x1, y1], z0: ceiling - 0.24, z1: ceiling });
    for (let y = y0 + 0.1; y < y1 - 0.1; y += 0.24) b.bronze.push({ box: [x0 + 0.12, y, x1 - 0.12, y + visual.louvre], z0: ceiling - 0.05, z1: ceiling - 0.02 });
    for (let y = y0; y < y1; y += 0.16) b.bronze.push({ box: [x1, y, x1 + 0.2, y + 0.04], z0: 0, z1: screenH });
    b.bronze.push(...guardBars("x", y1 + 0.1, x0, x1, 0, guardH, guardBar, gap));
    // planters on the neighbour side
    const pb: Box = [x1 - 0.7, y0 + 0.4, x1 - 0.1, y1 - 0.6];
    b.boxes.push({ box: pb, z0: 0, z1: 0.5 });
    const soil: Box = [pb[0] + 0.04, pb[1] + 0.04, pb[2] - 0.04, pb[3] - 0.04];
    b.soil.push({ box: soil, z0: 0.44, z1: 0.48 });
    planting(soil, 0.47, seed++, 0.55, 0.7, b.plants);
    // the long table for 10-12 (spec fittings), on bronze legs, with a bench each side
    const tx0 = x0 + 1.2, tx1 = x0 + 2.2, ty0 = y0 + 1.4, ty1 = y1 - 1.0;
    b.teak.push({ box: [tx0, ty0, tx1, ty1], z0: 0.72, z1: 0.76 });
    for (const lx of [tx0 + 0.08, tx1 - 0.12]) for (const ly of [ty0 + 0.15, ty1 - 0.19]) b.bronze.push({ box: [lx, ly, lx + 0.04, ly + 0.04], z0: 0, z1: 0.72 });
    for (const [bx0, bx1] of [[tx0 - 0.55, tx0 - 0.2], [tx1 + 0.2, tx1 + 0.55]]) {
      b.teak.push({ box: [bx0, ty0 + 0.1, bx1, ty1 - 0.1], z0: 0.42, z1: 0.46 });
      for (const ly of [ty0 + 0.25, ty1 - 0.29]) b.bronze.push({ box: [bx0 + 0.04, ly, bx1 - 0.04, ly + 0.04], z0: 0, z1: 0.42 });
    }
  }

  // Buried cistern under the pump room (level −2 in the spec).
  const cistern = design.findLevel(-2);
  const size = val<[number, number, number]>(cistern?.size as any);
  const pump = model.level.rooms?.find((r) => r.id === "pump_room");
  const pb = pump ? roomBox(pump) : undefined;
  if (size && pb) {
    const cx = (pb[0] + pb[2]) / 2, cy = (pb[1] + pb[3]) / 2;
    const box: Box = [cx - size[0] / 2, cy - size[1] / 2, cx + size[0] / 2, cy + size[1] / 2];
    b.water.push({ box, z0: -structure.slab - size[2] + 0.1, z1: -structure.slab - 0.15 });
    b.bronze.push({ box: [box[0] - 0.2, box[1] - 0.2, box[2] + 0.2, box[3] + 0.2], z0: -structure.slab - size[2] - 0.1, z1: -structure.slab - size[2] + 0.1 });
  }

  // Planters the spec places exactly (`type: planter` with a box): a basalt-clad raised bed
  // with soil and shrubs, and the named trees spaced along its long side (indicative).
  for (const o of level.outdoor ?? []) {
    const box = (o as { box?: Box }).box;
    if ((o as { type?: string }).type !== "planter" || !Array.isArray(box)) continue;
    const h = Number((o as { height?: number }).height ?? 0.45);
    b.planters.push({ box, z0: -0.02, z1: h });
    const soil: Box = [box[0] + 0.07, box[1] + 0.07, box[2] - 0.07, box[3] - 0.07];
    b.soil.push({ box: soil, z0: h - 0.08, z1: h - 0.04 });
    planting(soil, h - 0.05, seed++, 0.5, 0.6, b.plants);
    const kinds = ((o as { trees?: unknown }).trees ?? []) as string[];
    const alongX = box[2] - box[0] >= box[3] - box[1];
    kinds.forEach((kind, i) => {
      const t = (i + 0.5) / kinds.length;
      const x = alongX ? box[0] + (box[2] - box[0]) * t : (box[0] + box[2]) / 2;
      const y = alongX ? (box[1] + box[3]) / 2 : box[1] + (box[3] - box[1]) * t;
      trees.push({ x, y, z: h - 0.05, kind: kind === "mango" ? "mango" : "banana", scale: kind === "mango" ? 0.8 : 0.9 });
    });
    if (kinds.length) b.indicative.push({ box, z0: h, z1: h + 0.05 });
  }

  // Fruit trees (the spec names banana and mango), alternating along the planters.
  for (const t of trees) {
    const at = new THREE.Vector3(t.x, t.z, -t.y);
    if (t.kind === "banana") banana(at, seed++, t.scale, b.plants);
    else mango(at, seed++, t.scale, b.plants);
  }
  return b;
}

/** Merge mixed plant geometries (indexed or not) into one, keeping position, normal and uv. */
export function mergeAll(list: THREE.BufferGeometry[]): THREE.BufferGeometry | null {
  if (!list.length) return null;
  const clean = list.map((src) => {
    const g = new THREE.BufferGeometry();
    for (const name of ["position", "normal", "uv"]) g.setAttribute(name, src.getAttribute(name));
    g.setIndex(src.index ?? [...Array(src.getAttribute("position").count).keys()]);
    return g;
  });
  const merged = mergeGeometries(clean, false);
  list.forEach((g) => g.dispose());
  return merged;
}

export function Outdoor({ model, mats, review }: { model: LevelModel; mats: Materials; review: boolean }) {
  const design = useDesign();
  const geo = useMemo(() => {
    const b = build(design, model);
    return {
      paved: mergeSolids(b.paved), balcony: mergeSolidsTopSplit(b.balcony), lawn: mergeSolidsTopSplit(b.lawn),
      planters: mergeSolids(b.planters), boxes: mergeSolids(b.boxes), plinth: mergeSolids(b.plinth),
      teak: mergeSolids(b.teak), bronze: mergeAll([...(b.bronze.length ? [mergeSolids(b.bronze)!] : []), ...b.rails]),
      soil: mergeSolids(b.soil), water: mergeSolids(b.water), pots: mergeAll(b.pots), indicative: mergeSolids(b.indicative),
      bark: mergeAll(b.plants.bark), stem: mergeAll(b.plants.stem), leaves: mergeAll(b.plants.leaves), core: mergeAll(b.plants.core),
    };
  }, [model, design]);
  useEffect(() => () => Object.values(geo).forEach((g) => g?.dispose()), [geo]);
  return (
    <group>
      {geo.plinth && <mesh geometry={geo.plinth} material={mats.basalt} receiveShadow castShadow />}
      {geo.paved && <mesh geometry={geo.paved} material={mats.floor} receiveShadow castShadow />}
      {geo.balcony && <mesh geometry={geo.balcony} material={[mats.floor, mats.render]} receiveShadow castShadow />}
      {geo.lawn && <mesh geometry={geo.lawn} material={[mats.lawn, mats.render]} receiveShadow />}
      {geo.planters && <mesh geometry={geo.planters} material={mats.basalt} receiveShadow castShadow />}
      {geo.boxes && <mesh geometry={geo.boxes} material={mats.teak} receiveShadow castShadow />}
      {geo.pots && <mesh geometry={geo.pots} material={mats.concrete} receiveShadow castShadow />}
      {geo.teak && <mesh geometry={geo.teak} material={mats.teak} receiveShadow castShadow />}
      {geo.bronze && <mesh geometry={geo.bronze} material={mats.bronze} castShadow />}
      {geo.soil && <mesh geometry={geo.soil} material={mats.soil} receiveShadow />}
      {geo.water && <mesh geometry={geo.water} material={mats.water} />}
      {geo.bark && <mesh geometry={geo.bark} material={mats.bark} castShadow receiveShadow />}
      {geo.stem && <mesh geometry={geo.stem} material={mats.stem} castShadow receiveShadow />}
      {geo.core && <mesh geometry={geo.core} material={mats.foliage} castShadow receiveShadow />}
      {geo.leaves && <mesh geometry={geo.leaves} material={mats.leaf} customDepthMaterial={mats.leafDepth} castShadow receiveShadow />}
      {review && geo.indicative && <mesh geometry={geo.indicative} material={mats.review} renderOrder={10} />}
    </group>
  );
}
