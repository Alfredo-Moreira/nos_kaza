// Everything outside a level's walls that the spec describes for that level:
// front steps and landing, the parents' deck, pergola, garden and tree planters,
// balconies, the shared BBQ pergola, and the buried cistern under the garage.
// Heights in the spec are absolute (above the street); the level group sits at its
// own elevation, so everything here is drawn relative to it.
import { useMemo } from "react";
import type { LevelModel } from "../../geometry/levelModel";
import { rampChannel } from "../../geometry/levelModel";
import { type Box, findLevel, house, roomBox, structure, val } from "../../spec/read";
import type { Outdoor as OutdoorItem } from "../../spec/types";
import { guardBars, mergeSolids, type Solid } from "../boxes";
import { type Materials, visual } from "../style";

const num = (text: unknown) => {
  const m = typeof text === "string" ? text.match(/([\d.]+)\s*m/) : null;
  return m ? Number(m[1]) : undefined;
};

interface Built {
  floor: Solid[];
  planters: Solid[]; // basalt-clad raised tree planters
  teak: Solid[];
  bronze: Solid[];
  soil: Solid[];
  leaf: Solid[];
  water: Solid[];
  indicative: Solid[]; // placed by the site from the spec's description, not exact spec numbers
  trees: Array<[number, number, number]>; // x, y, base height
}

function build(model: LevelModel): Built {
  const b: Built = { floor: [], planters: [], teak: [], bronze: [], soil: [], leaf: [], water: [], indicative: [], trees: [] };
  const level = model.level;
  const rel = (abs: number) => abs - model.elev;
  const items = new Map<string, OutdoorItem>((level.outdoor ?? []).map((o) => [o.id, o]));
  const depth = val<number>(house.overview.footprint?.building_depth) ?? 11.32;
  const lotOrigin = val<[number, number]>(house.overview.site?.lot_origin) ?? [0, -1.5];
  const lotSize = val<[number, number]>(house.overview.site?.lot_size) ?? [17.32, 17.32];
  const lotBack = lotOrigin[1] + lotSize[1];
  const wall = structure.exterior;
  const ceiling = val<number>(level.ceiling_height) ?? 2.7;
  const bar = visual.guardBar, gap = visual.guardGap;

  // Front landing and the five steps up to it (ground floor).
  const landing = items.get("front_landing");
  if (landing?.from && landing.to) {
    b.floor.push({ box: [landing.from[0], landing.from[1], landing.to[0], landing.to[1]], z0: rel(0), z1: rel(Number(landing.level ?? model.elev)) });
  }
  const steps = items.get("front_steps");
  if (steps?.from && steps.to) {
    const risers = Number(steps.risers ?? 5), riser = Number(steps.riser ?? 0.18);
    const tread = (steps.to[0] - steps.from[0]) / (risers - 1);
    for (let k = 1; k < risers; k++) {
      b.floor.push({ box: [steps.from[0] + (k - 1) * tread, steps.from[1], steps.to[0], steps.to[1]], z0: rel(0), z1: rel(k * riser) });
    }
  }

  // Parents' deck, its pergola, the garden over the garage and the tree planters.
  const deck = items.get("rear_deck");
  if (deck) {
    const zones = level.zones ?? {};
    const x0 = val(zones.living)?.x[0], x1 = val(zones.kitchen)?.x[1];
    const deckDepth = val<number>(deck.depth as any) ?? 2;
    if (x0 !== undefined && x1 !== undefined) {
      const box: Box = [x0, depth, x1, depth + deckDepth];
      b.teak.push({ box, z0: -0.08, z1: 0 });
      // garden surface: the garage roof between the house and the back wall
      b.floor.push({ box: [wall, depth, (rampChannel?.[0] ?? 13.82), lotBack - wall], z0: -structure.slab, z1: -0.08 });
      if (deck.pergola) {
        for (const [px, py] of [[box[0], box[3]], [box[2], box[3]]] as Array<[number, number]>) {
          b.bronze.push({ box: [px - 0.06, py - 0.12, px + 0.06, py], z0: 0, z1: ceiling });
        }
        for (let x = box[0]; x <= box[2]; x += 0.4) b.teak.push({ box: [x, depth, x + 0.06, box[3]], z0: ceiling - 0.16, z1: ceiling });
      }
    }
  }
  const planters = items.get("tree_planters");
  if (planters) {
    const raised = Number(planters.raised_above_deck ?? 0.6);
    const width = num(String(planters.size ?? "").split("x")[0]) ?? 1.2;
    const right = rampChannel?.[0] ?? 13.82;
    const back: Box = [wall, lotBack - wall - width, right, lotBack - wall];
    const hobby = model.level.rooms?.find((r) => r.id === "hobby");
    const hb = hobby ? roomBox(hobby) : undefined;
    const block: Box | undefined = hb ? [wall, depth + 0.4, hb[2], back[1] - 0.6] : undefined;
    for (const p of [back, block].filter(Boolean) as Box[]) {
      b.planters.push({ box: p, z0: 0, z1: raised });
      b.leaf.push({ box: [p[0] + 0.1, p[1] + 0.1, p[2] - 0.1, p[3] - 0.1], z0: raised - 0.02, z1: raised + 0.06 });
    }
    for (let x = back[0] + 1.2; x < back[2] - 0.6; x += 2.6) b.trees.push([x, (back[1] + back[3]) / 2, raised]);
    if (block) b.trees.push([(block[0] + block[2]) / 2, (block[1] + block[3]) / 2, raised]);
    if (block) b.indicative.push({ box: block, z0: 0, z1: raised + 0.05 });
  }
  // Green space over the roofed part of the ramp, at the parents' level.
  const rampGarden = items.get("ramp_garden");
  if (rampGarden?.from && rampGarden.to) {
    const [x0, y0] = rampGarden.from, [x1, y1] = rampGarden.to;
    const top = rel(Number(rampGarden.level ?? model.elev));
    b.floor.push({ box: [x0, y0, x1, y1], z0: top - structure.slab, z1: top });
    if (rampGarden.planters) {
      const bed: Box = [x1 - 0.7, y0 + 1.0, x1 - 0.1, y1 - 0.3]; // long planter along the boundary side
      b.planters.push({ box: bed, z0: top, z1: top + 0.5 });
      b.leaf.push({ box: [bed[0] + 0.08, bed[1] + 0.08, bed[2] - 0.08, bed[3] - 0.08], z0: top + 0.48, z1: top + 0.56 });
      for (let y = bed[1] + 1.2; y < bed[3] - 0.8; y += 3.0) b.trees.push([(bed[0] + bed[2]) / 2, y, top + 0.5]);
      b.indicative.push({ box: bed, z0: top, z1: top + 0.55 });
    }
  }
  // Its front edge over the open ramp: a planter-topped wall with a 1.30 m guard above it.
  const edge = items.get("ramp_planter_wall");
  if (edge?.from && edge.to) {
    const [x0, y0] = edge.from, [x1, y1] = edge.to;
    const h = num(edge.guard) ?? 1.3;
    b.planters.push({ box: [x0, y0, x1, y1], z0: 0, z1: 0.5 });
    b.leaf.push({ box: [x0 + 0.06, y0 + 0.06, x1 - 0.06, y1 - 0.06], z0: 0.48, z1: 0.58 });
    b.bronze.push(...guardBars("x", y0 + 0.03, x0, x1, 0.5, h, bar, gap));
  }

  // Balconies with the 1.30 m child-safe guard.
  const balcony = items.get("front_balcony");
  if (balcony?.from && balcony.to) {
    const [x0, y0] = balcony.from, [x1, y1] = balcony.to;
    const h = num(balcony.guard) ?? 1.3;
    b.floor.push({ box: [x0, y0, x1, y1], z0: -structure.slab, z1: 0 });
    b.bronze.push(...guardBars("x", y0 + 0.03, x0, x1, 0, h, bar, gap));
    b.bronze.push(...guardBars("y", x0 + 0.03, y0, y1, 0, h, bar, gap));
    b.bronze.push(...guardBars("y", x1 - 0.03, y0, y1, 0, h, bar, gap));
    b.soil.push({ box: [x0 + 0.3, y0 + 0.35, x1 - 0.3, y0 + 0.75], z0: 0, z1: 0.45 }); // planters inside, off the guard
    b.leaf.push({ box: [x0 + 0.3, y0 + 0.35, x1 - 0.3, y0 + 0.75], z0: 0.45, z1: 0.6 });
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
    b.bronze.push({ box: [x0, y1 - 0.16, x1, y1], z0: ceiling - 0.2, z1: ceiling }); // beam
    b.bronze.push({ box: [x0, y0, x0 + 0.12, y1], z0: ceiling - 0.2, z1: ceiling });
    b.bronze.push({ box: [x1 - 0.12, y0, x1, y1], z0: ceiling - 0.2, z1: ceiling });
    for (let y = y0 + 0.1; y < y1 - 0.1; y += 0.24) b.bronze.push({ box: [x0 + 0.12, y, x1 - 0.12, y + visual.louvre], z0: ceiling - 0.04, z1: ceiling });
    for (let y = y0; y < y1; y += 0.16) b.bronze.push({ box: [x1, y, x1 + 0.2, y + 0.04], z0: 0, z1: screenH });
    b.bronze.push(...guardBars("x", y1 + 0.1, x0, x1, 0, guardH, bar, gap));
    b.soil.push({ box: [x1 - 0.7, y0 + 0.4, x1 - 0.1, y1 - 0.6], z0: 0, z1: 0.5 }); // planters on the neighbour side
    b.leaf.push({ box: [x1 - 0.7, y0 + 0.4, x1 - 0.1, y1 - 0.6], z0: 0.5, z1: 0.65 });
    b.teak.push({ box: [x0 + 1.2, y0 + 1.4, x0 + 2.2, y1 - 1.0], z0: 0.72, z1: 0.76 }); // long table
  }

  // Buried cistern under the pump room (level −2 in the spec).
  const cistern = findLevel(-2);
  const size = val<[number, number, number]>(cistern?.size as any);
  const pump = model.level.rooms?.find((r) => r.id === "pump_room");
  const pb = pump ? roomBox(pump) : undefined;
  if (size && pb) {
    const cx = (pb[0] + pb[2]) / 2, cy = (pb[1] + pb[3]) / 2;
    const box: Box = [cx - size[0] / 2, cy - size[1] / 2, cx + size[0] / 2, cy + size[1] / 2];
    b.water.push({ box, z0: -structure.slab - size[2] + 0.1, z1: -structure.slab - 0.15 });
    b.bronze.push({ box: [box[0] - 0.2, box[1] - 0.2, box[2] + 0.2, box[3] + 0.2], z0: -structure.slab - size[2] - 0.1, z1: -structure.slab - size[2] + 0.1 });
  }
  return b;
}

export function Outdoor({ model, mats, review }: { model: LevelModel; mats: Materials; review: boolean }) {
  const geo = useMemo(() => {
    const b = build(model);
    return {
      floor: mergeSolids(b.floor), planters: mergeSolids(b.planters), teak: mergeSolids(b.teak), bronze: mergeSolids(b.bronze),
      soil: mergeSolids(b.soil), leaf: mergeSolids(b.leaf), water: mergeSolids(b.water), indicative: mergeSolids(b.indicative),
      trees: b.trees,
    };
  }, [model]);
  return (
    <group>
      {geo.floor && <mesh geometry={geo.floor} material={mats.floor} receiveShadow castShadow />}
      {geo.planters && <mesh geometry={geo.planters} material={mats.basalt} receiveShadow castShadow />}
      {geo.teak && <mesh geometry={geo.teak} material={mats.teak} receiveShadow castShadow />}
      {geo.bronze && <mesh geometry={geo.bronze} material={mats.bronze} castShadow />}
      {geo.soil && <mesh geometry={geo.soil} material={mats.soil} receiveShadow />}
      {geo.leaf && <mesh geometry={geo.leaf} material={mats.leaf} receiveShadow />}
      {geo.water && <mesh geometry={geo.water} material={mats.water} />}
      {geo.trees.map(([x, y, z], i) => (
        <group key={i} position={[x, z, -y]}>
          <mesh position={[0, 0.9, 0]} material={mats.teak} castShadow>
            <cylinderGeometry args={[0.07, 0.1, 1.8, 6]} />
          </mesh>
          <mesh position={[0, 2.2, 0]} material={mats.leaf} castShadow>
            <icosahedronGeometry args={[0.9, 0]} />
          </mesh>
        </group>
      ))}
      {review && geo.indicative && <mesh geometry={geo.indicative} material={mats.review} renderOrder={10} />}
    </group>
  );
}
