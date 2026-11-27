// Turns one level of the spec into renderable data: slab rectangles, wall pieces with
// door/window holes, opening descriptions, and room info. Pure data, no three.js, so
// the 3D scene and the 2D plan draw the very same walls. Every function takes the Design
// it builds, and results are cached per Design object, so designs never share geometry.
import { type Design, type Side, xyBox } from "../spec/design";
import { type Box, elevation, isOpen, levelKey, regionFromText, roomBox, status, val } from "../spec/read";
import type { Level, Opening, Room } from "../spec/types";
import { cells, type Mask, RES } from "./raster";

// Zones that are areas inside a larger space rather than enclosed rooms (architecture.md §5).
const UNWALLED = /^(hall|aisle.*|walkway|bikes|ramp_link|ramp_landing|turning_area|parking_.*|bbq_area|bbq_lounge)$/;
// Zones that are open-air: they get a floor but no enclosing walls.
const OUTDOOR = new Set(["bbq_area", "bbq_lounge"]);
const GLASS_TYPES = /slider|window|frosted|fixed|glass_door/;

export interface RoomInfo {
  id: string;
  kind?: "stair" | "void" | "builtin"; // the stair box, an "open to below" void, or a built-in cupboard
  box?: Box; // rectangular rooms
  region?: Box; // "remainder of ..." zones such as the open living area
  /** Where the room's name goes (`label_at`), for a zone whose centre falls in another room. */
  labelAt?: [number, number];
  walled: boolean;
  outdoor: boolean;
  /** Marked `outdoor: true` in the spec (a courtyard, a roof terrace, an outdoor stair landing):
   * open air, floor only, never merged with indoor zones, guarded where it is above the ground. */
  openAir?: boolean;
  shared: boolean;
  proposed: boolean;
}

export interface WallPiece {
  box: Box;
  z0: number; // metres above this level's floor
  z1: number;
}

export interface Opening3D {
  kind: "glass" | "entry" | "door" | "void";
  axis: "x" | "y"; // the wall runs along this axis
  line: number; // the room-side face of the wall
  outward: 1 | -1;
  thick: number;
  a0: number;
  a1: number;
  sill: number;
  head: number;
  guard: boolean;
  frosted: boolean;
  proposed: boolean;
}

/** A guard (railing) along the open edge of a void, e.g. a gallery over a double-height room. */
export interface GuardLine {
  axis: "x" | "y";
  line: number;
  a0: number;
  a1: number;
}

export interface LevelModel {
  key: string;
  level: Level;
  elev: number;
  wallH: number;
  rooms: RoomInfo[];
  slab: Box[];
  walls: WallPiece[];
  plan: Box[]; // full-height wall rectangles, for the 2D plan cut at ~1.2 m
  openings: Opening3D[];
  guards: GuardLine[];
  shell: Mask;
  /** Where a door from the level below rises through this floor's slab edge (`doorsFromBelow`):
   * the slab and the raised floor's stone base are left open there. */
  slabCuts: Box[];
}

function roomInfo(room: Room): RoomInfo {
  const region = room.polygon ? regionFromText(val(room.polygon)) : undefined;
  const openAir = val(room.outdoor as never) === true;
  return {
    id: room.id,
    box: roomBox(room),
    region,
    labelAt: val(room.label_at as never),
    walled: !UNWALLED.test(room.id) && !room.polygon && !openAir,
    outdoor: OUTDOOR.has(room.id) || openAir,
    openAir: openAir || undefined,
    shared: room.shared === true,
    proposed: [room.origin, room.size, room.polygon].some((f) => status(f) === "proposed"),
  };
}

/** The top edges of stairs that arrive on this level: the design's main stair, and stairs
 * with a `box` and `rises` on this level or climbing to it from the level below. */
function stairTops(design: Design, level: Level): Array<{ box: Box; axis: "x" | "y"; line: number }> {
  const out: Array<{ box: Box; axis: "x" | "y"; line: number }> = [];
  const top = (box: Box, rises: Side) => {
    const axis: "x" | "y" = rises === "north" || rises === "south" ? "x" : "y";
    const line = { south: box[1], north: box[3], west: box[0], east: box[2] }[rises];
    out.push({ box, axis, line });
  };
  if (design.stair && design.stairSpec?.rises && level.stairs?.length) top(design.stair, design.stairSpec.rises);
  const here = typeof level.level === "number" ? level.level : undefined;
  for (const l of design.house.levels) {
    for (const s of l.stairs ?? []) {
      const box = xyBox(s.box), rises = val<Side>(s.rises as never);
      if (!box || !rises) continue;
      const to = val<number>(s.goes_to_level as never);
      if (l === level || (to !== undefined && to === here)) top(box, rises);
    }
  }
  return out;
}

/** Windows on the level below that rise past its floor-to-floor height (a double-height room's
 * glass): they continue on this level, on the same wall line. Glass that starts above the level
 * below's walls (high glass in a double-height room) is drawn only here. */
function tallFromBelow(design: Design, level: Level): Array<[Opening, boolean, Box]> {
  if (typeof level.level !== "number") return [];
  const below = design.house.levels
    .filter((l) => typeof l.level === "number" && (l.level as number) < (level.level as number))
    .sort((a, b) => (b.level as number) - (a.level as number))[0];
  if (!below) return [];
  const f2f = val<number>(below.floor_to_floor) ?? 3.2;
  const out: Array<[Opening, boolean, Box]> = [];
  for (const o of below.windows?.list ?? []) {
    const head = (o.sill ?? 0) + (o.height ?? 0);
    const room = below.rooms?.find((r) => r.id === o.room);
    // the shared stair is not in a level's room list; its box is the design's stair (as in doorsFromBelow)
    const box = room ? roomBox(room) : o.room === (design.stairSpec?.id ?? "shared_stair") ? design.stair : undefined;
    if (isOpen(o) || head <= f2f + 0.01 || !box) continue;
    const sill = Math.max(0, Math.round(((o.sill ?? 0) - f2f) * 100) / 100);
    out.push([{ ...o, sill, height: Math.round((head - f2f - sill) * 100) / 100 }, false, box]);
  }
  return out;
}

/** Doors on the level below that stand on a landing above its floor (`sill`, e.g. a stair's street
 * door on its half landing) and rise past its floor-to-floor height. Here they are a plain cut from
 * this floor up to their head, through the slab edge; the level below draws the whole leaf. */
function doorsFromBelow(design: Design, level: Level): Array<[Opening, boolean, Box]> {
  if (typeof level.level !== "number") return [];
  const below = design.house.levels
    .filter((l) => typeof l.level === "number" && (l.level as number) < (level.level as number))
    .sort((a, b) => (b.level as number) - (a.level as number))[0];
  if (!below) return [];
  const f2f = val<number>(below.floor_to_floor) ?? 3.2;
  const defaultH = below.doors?.defaults?.height ?? 2.1;
  const out: Array<[Opening, boolean, Box]> = [];
  for (const o of below.doors?.list ?? []) {
    const sill = o.sill ?? 0;
    const top = sill + (o.height ?? defaultH);
    if (isOpen(o) || sill <= 0 || top <= f2f + 0.01) continue;
    const room = below.rooms?.find((r) => r.id === o.room);
    // the shared stair is not in a level's room list; its box is the design's stair
    const box = room ? roomBox(room) : o.room === (design.stairSpec?.id ?? "shared_stair") ? design.stair : undefined;
    if (!box) continue;
    out.push([{ ...o, type: "opening", sill: 0, height: Math.round((top - f2f) * 100) / 100 }, true, box]);
  }
  return out;
}

export function buildLevel(design: Design, level: Level, lowestStairLevel: number): LevelModel {
  const { grid: g, structure, rampChannel } = design;
  const elev = elevation(level) ?? 0;
  const f2f = val<number>(level.floor_to_floor) ?? 3.2;
  const wallH = Math.round((f2f - structure.slab) * 100) / 100;
  const rooms = (level.rooms ?? []).map(roomInfo).filter((r) => r.box || r.region);
  const stair = design.stair;
  const hasStair = !!stair && !!level.stairs?.length;
  // An open stair stands free inside a room or a void; a closed one is its own walled core.
  const stairOpen = design.stairSpec?.open ?? false;
  if (stair && hasStair) {
    const id = design.stairSpec?.id ?? "shared_stair";
    rooms.push({ id, kind: "stair", box: stair, walled: !stairOpen, outdoor: false, shared: !stairOpen, proposed: true });
  }
  // Voids: the upper part of a double-height room (`open_to_below`) and any `floor_openings`,
  // such as where an outdoor stair comes up through a terrace. Space without a floor.
  const voids: Box[] = [];
  const main = xyBox(level.open_to_below);
  if (main) voids.push(main);
  const extra = val<unknown>(level.floor_openings as never);
  if (Array.isArray(extra)) for (const o of extra) { const b = xyBox(o); if (b) voids.push(b); }
  for (const b of voids) {
    const field = b === main ? level.open_to_below : level.floor_openings;
    rooms.push({ id: "open_to_below", kind: "void", box: b, walled: false, outdoor: false, shared: false, proposed: status(field) === "proposed" });
  }
  // Built-in cupboards carved out of a room's corner, opening one way (a linen cupboard onto the hall).
  const builtIns: Array<{ id: string; box: Box; opens: Side }> = [];
  const rawBuiltIns = val<unknown>(level.built_ins as never);
  if (Array.isArray(rawBuiltIns)) {
    for (const b of rawBuiltIns as Array<{ id?: string; box?: Box; opens?: Side }>) if (b?.id && b.box && b.opens) builtIns.push({ id: b.id, box: b.box, opens: b.opens });
  }
  for (const b of builtIns) rooms.push({ id: b.id, kind: "builtin", box: b.box, walled: true, outdoor: false, shared: false, proposed: status(level.built_ins) === "proposed" });

  const interiorCells = cells(structure.interior);
  const exteriorCells = cells(structure.exterior);

  // 1. Space: enclosed rooms, plus open zones closed over thin gaps within the same unit.
  let walled = g.newMask();
  for (const r of rooms) if (r.walled && r.box) g.fill(walled, r.box);
  // a built-in gets its own ring of interior wall inside the room it sits in
  for (const b of builtIns) {
    walled = g.minus(walled, g.dilate(g.box(b.box), interiorCells));
    g.fill(walled, b.box);
  }
  const walledGrown = g.dilate(walled, interiorCells);
  const groups = new Map<string, Mask>();
  for (const r of rooms) {
    if (r.walled) continue;
    // open-air rooms flagged in the spec close gaps only with each other, never with indoor zones
    const key = r.openAir ? "open-air" : r.shared ? "shared" : "private";
    const zone = groups.get(key) ?? g.newMask();
    if (r.box) g.fill(zone, r.box);
    if (r.region) {
      const free = g.minus(g.box(r.region), walledGrown);
      for (let k = 0; k < zone.length; k++) zone[k] |= free[k];
    }
    groups.set(key, zone);
  }
  const open = g.union(...[...groups.values()].map((zone) => g.erode(g.dilate(zone, interiorCells), interiorCells)));
  const space = g.union(walled, open);

  // 2. Shell: indoor space grown by the exterior wall; open-air zones are floor only.
  const outdoor = g.newMask();
  for (const r of rooms) if (r.outdoor && r.box) g.fill(outdoor, r.box);
  const indoor = g.minus(space, outdoor);
  let shell = g.union(g.dilate(indoor, exteriorCells), outdoor);
  if (elev < 0 && rampChannel) shell = g.minus(shell, g.box(rampChannel));

  // 3. Walls with openings cut into them. 1 = full height, 2.. = an opening profile.
  const wallMask = g.minus(shell, space);
  const profile = new Uint8Array(wallMask);
  const openings: Opening3D[] = [];
  const doorDefaults = level.doors?.defaults ?? {};
  const through = doorsFromBelow(design, level);
  const slabCuts: Box[] = [];
  const all: Array<[Opening, boolean, Box?]> = [
    ...(level.doors?.list ?? []).map((o): [Opening, boolean] => [o, true]),
    ...(level.windows?.list ?? []).map((o): [Opening, boolean] => [o, false]),
    ...tallFromBelow(design, level),
    ...through,
    // each built-in opens across its whole front
    ...builtIns.map((b): [Opening, boolean] => [
      { room: b.id, wall: b.opens, offset: 0, width: b.opens === "north" || b.opens === "south" ? b.box[2] - b.box[0] : b.box[3] - b.box[1], height: 2.1, type: "cupboard" } as Opening,
      true,
    ]),
  ];
  for (const [o, isDoor, given] of all) {
    if (isOpen(o)) continue;
    // high glass that starts above this level's walls belongs to the level above (tallFromBelow)
    if (!isDoor && !given && (o.sill ?? 0) >= wallH - 0.01) continue;
    const room = rooms.find((r) => r.id === o.room);
    const box = given ?? room?.box ?? room?.region;
    if (!box) continue;
    const width = o.width ?? (isDoor ? doorDefaults.width ?? 0.9 : 0);
    const axis: "x" | "y" = o.wall === "north" || o.wall === "south" ? "x" : "y";
    const line = { north: box[3], south: box[1], east: box[2], west: box[0] }[o.wall];
    const outward: 1 | -1 = o.wall === "north" || o.wall === "east" ? 1 : -1;
    const a0 = axis === "x" ? o.at_x ?? box[0] + (o.offset ?? 0) : o.at_y ?? box[1] + (o.offset ?? 0);
    const a1 = a0 + width;
    // a door may stand on a landing above this floor (`sill`); other doors start at the floor
    const sill = o.sill ?? 0;
    const top = sill + (o.height ?? (isDoor ? doorDefaults.height ?? 2.1 : 1.2));
    // glass taller than this floor (a double-height room) stops here and carries on above; a door
    // on a landing keeps its whole height (its leaf is drawn here) and the level above cuts the rest
    const head = isDoor && sill > 0 ? top : Math.min(top, wallH);
    // measure the wall thickness at the middle of the opening
    let n = 0;
    const mid = (a0 + a1) / 2;
    while (n < 20) {
      const d = (n + 0.5) * RES * outward;
      const v = axis === "x" ? g.at(wallMask, mid, line + d) : g.at(wallMask, line + d, mid);
      if (!v) break;
      n++;
    }
    const thick = Math.max(n * RES, structure.interior);
    const index = openings.length + 2;
    const cut: Box = axis === "x"
      ? [a0, Math.min(line, line + outward * 0.26), a1, Math.max(line, line + outward * 0.26)]
      : [Math.min(line, line + outward * 0.26), a0, Math.max(line, line + outward * 0.26), a1];
    const cutMask = g.box(cut);
    for (let k = 0; k < profile.length; k++) if (cutMask[k] && wallMask[k]) profile[k] = index;
    if (through.some(([d]) => d === o)) slabCuts.push(cut);
    const t = o.type ?? "";
    openings.push({
      kind: GLASS_TYPES.test(t) ? "glass" : /entry/.test(t) ? "entry" : t === "hinged" || t === "fire_door" ? "door" : "void",
      axis, line, outward, thick, a0, a1, sill, head,
      guard: typeof o.guard === "string",
      frosted: /frosted/.test(t),
      proposed: status(o) === "proposed",
    });
  }

  const walls: WallPiece[] = [];
  for (const rect of g.greedy(profile)) {
    if (rect.value === 1) {
      walls.push({ box: rect.box, z0: 0, z1: wallH });
      continue;
    }
    const op = openings[rect.value - 2];
    if (op.sill > 0.01) walls.push({ box: rect.box, z0: 0, z1: op.sill });
    if (op.head < wallH - 0.01) walls.push({ box: rect.box, z0: op.head, z1: wallH });
  }
  const plan = g.greedy(profile, (v) => v === 1).map((r) => r.box);

  // 4. Slab: the shell, open over the stair above its lowest level, and open over a void.
  let slabMask = shell;
  if (stair && hasStair && typeof level.level === "number" && level.level > lowestStairLevel) {
    // a closed U-stair keeps its back landing; an open straight stair needs its whole box
    const hole = g.box(stairOpen ? stair : [stair[0], stair[1], stair[2], stair[3] - 1.5]);
    slabMask = g.minus(slabMask, hole);
  }
  for (const b of voids) slabMask = g.minus(slabMask, g.box(b));
  for (const b of slabCuts) slabMask = g.minus(slabMask, g.box(b));
  const slab = g.greedy(slabMask).map((r) => r.box);

  // 5. Guards: wherever a void's edge meets floor, except the edge where a stair arrives.
  const guards: GuardLine[] = [];
  const tops = stairTops(design, level);
  for (const vb of voids) {
    const edges: Array<{ axis: "x" | "y"; line: number; out: 1 | -1 }> = [
      { axis: "x", line: vb[1], out: -1 }, { axis: "x", line: vb[3], out: 1 },
      { axis: "y", line: vb[0], out: -1 }, { axis: "y", line: vb[2], out: 1 },
    ];
    for (const e of edges) {
      const [from, to] = e.axis === "x" ? [vb[0], vb[2]] : [vb[1], vb[3]];
      let start: number | undefined;
      for (let a = from + RES / 2; a <= to; a += RES) {
        const out = e.line + e.out * RES * 1.5, inside = e.line - e.out * RES * 1.5;
        const [ox, oy, ix, iy] = e.axis === "x" ? [a, out, a, inside] : [out, a, inside, a];
        const arrival = tops.some((s) => s.axis === e.axis && Math.abs(s.line - e.line) < 0.01 && ix > s.box[0] && ix < s.box[2] && iy > s.box[1] && iy < s.box[3]);
        const edgeOpen = !!g.at(space, ox, oy) && !g.at(wallMask, ox, oy) && !arrival;
        if (edgeOpen && start === undefined) start = a - RES / 2;
        if ((!edgeOpen || a + RES > to) && start !== undefined) {
          const end = edgeOpen ? to : a - RES / 2;
          if (end - start > 0.3) guards.push({ axis: e.axis, line: e.line, a0: start, a1: end });
          start = undefined;
        }
      }
    }
  }

  return { key: levelKey(level), level, elev, wallH, rooms, slab, walls, plan, openings, guards, shell, slabCuts };
}

/** A sloped part of the roof (e.g. over a double-height room): its plan box, the side it
 * falls toward, and how much higher its top edge is than its low edge. */
export interface SlopedRoof {
  box: Box;
  fallsTo: Side;
  rise: number;
  proposed: boolean;
  /** Entries of the `sloped_parts` list (opt-in options below); the single `sloped_part` has none. */
  id?: string;
  listed?: boolean;
  /** `infill: walls`: the slab covers exactly `area`, and every wall of the floor below that stands
   * under the slope rises to meet it (party walls become gables, partitions reach the ceiling). */
  fitWalls?: boolean;
  /** `clerestory: { sill }`: the face at the high edge is glazed, from `sill` above the flat roof up
   * to the sloped slab's underside. */
  clerestory?: { sill: number };
  /** `solar: { count, rows, margin }`: panels laid flush on the slope, in rows from its low edge. */
  solar?: { count: number; rows: number; margin: number };
}

/** A level's `sloped_part` (area, falls_to, rise), if it has one. On the roof it is the roof's
 * own slope; on a numbered level it is the sloping roof of the level below, starting at this
 * level's floor (e.g. over a double-height room beside a roof terrace). */
export function slopedPart(level: Level): SlopedRoof | undefined {
  const spec = (level as Record<string, any>).sloped_part;
  const box = xyBox(spec?.area);
  if (!box) return undefined;
  return { box, fallsTo: val<Side>(spec.falls_to) ?? "north", rise: val<number>(spec.rise) ?? 1.5, proposed: status(spec.rise) === "proposed" };
}

/** Every sloped part of a level: the single `sloped_part` (drawn exactly as before) plus each
 * entry of the `sloped_parts` list, with its opt-in options (`infill`, `clerestory`, `solar`). */
export function slopedParts(level: Level): SlopedRoof[] {
  const out: SlopedRoof[] = [];
  const single = slopedPart(level);
  if (single) out.push(single);
  const raw = val<unknown>((level as Record<string, any>).sloped_parts);
  if (!Array.isArray(raw)) return out;
  for (const [i, spec] of (raw as Array<Record<string, any>>).entries()) {
    const box = xyBox(spec?.area);
    if (!box || isOpen(spec as never)) continue;
    const clerestory = val<{ sill?: number } | boolean>(spec.clerestory);
    const solar = val<{ count?: number; rows?: number; margin?: number }>(spec.solar);
    out.push({
      box,
      fallsTo: val<Side>(spec.falls_to) ?? "north",
      rise: val<number>(spec.rise) ?? 1.5,
      proposed: [spec.area, spec.rise, spec.falls_to].some((f) => status(f) === "proposed"),
      id: typeof spec.id === "string" ? spec.id : `sloped_${i}`,
      listed: true,
      fitWalls: val<string>(spec.infill) === "walls",
      clerestory: clerestory ? { sill: typeof clerestory === "object" ? clerestory.sill ?? 0.15 : 0.15 } : undefined,
      solar: solar && (solar.count ?? 0) > 0 ? { count: solar.count!, rows: Math.max(1, solar.rows ?? 1), margin: solar.margin ?? 0.3 } : undefined,
    });
  }
  return out;
}

/** The face at a sloped part's high edge: a strip one exterior wall thick, just outside the area. */
export function highFace(s: SlopedRoof, ext: number): Box {
  const [x0, y0, x1, y1] = s.box;
  return { north: [x0, y0 - ext, x1, y0], south: [x0, y1, x1, y1 + ext], east: [x0 - ext, y0, x0, y1], west: [x1, y0, x1 + ext, y1] }[s.fallsTo] as Box;
}

/** An outdoor stair that climbs from the top floor's terrace onto the roof. */
export interface RoofStair {
  box: Box;
  rises: Side;
  tread: number;
}

/** Roof: parapet ring around the top floor's covered shell (open-air terraces stay open), the
 * slab, any sloped part, and the stair-top room when the spec has one. */
export function buildRoof(design: Design, level: Level, top: LevelModel) {
  const { grid: g, structure } = design;
  const elev = elevation(level) ?? top.elev + top.wallH + structure.slab;
  // the roof covers the top floor's indoor shell, not its open-air terraces
  let covered = top.shell;
  for (const r of top.rooms) if (r.outdoor && r.box) covered = g.minus(covered, g.box(r.box));
  const slopes = slopedParts(level);
  const sloped = slopes[0];
  const roofStairSpec = (top.level.stairs ?? []).find((s) => xyBox(s.box) && val(s.rises as any));
  const roofStair: RoofStair | undefined = roofStairSpec
    ? { box: xyBox(roofStairSpec.box)!, rises: val<Side>(roofStairSpec.rises as any)!, tread: val<number>(roofStairSpec.tread as any) ?? 0.28 }
    : undefined;
  let ring = g.minus(covered, g.erode(covered, cells(structure.exterior)));
  for (const sp of slopes) {
    ring = g.minus(ring, g.box(sp.box));
    // a listed part that fits the walls stands its high face on the wall line: no parapet there
    if (sp.fitWalls) ring = g.minus(ring, g.box(highFace(sp, structure.exterior)));
  }
  if (roofStair) {
    // a gap in the parapet where the outdoor stair arrives (its top end)
    const [x0, y0, x1, y1] = roofStair.box, d = 1.0, e = 0.4;
    const gap: Box = { south: [x0 - e, y0, x1 + e, y0 + d], north: [x0 - e, y1 - d, x1 + e, y1], west: [x0, y0 - e, x0 + d, y1 + e], east: [x1 - d, y0 - e, x1, y1 + e] }[roofStair.rises] as Box;
    ring = g.minus(ring, g.box(gap));
  }
  const parapetH = val<number>((level.parapet as any)?.height) ?? 1.1;
  const stair = design.stair;
  const stairRoom = (level.stair_top_room ?? {}) as Record<string, unknown>;
  const stairH = val<number>(stairRoom.height as any) ?? 2.4;
  let stairWalls: WallPiece[] = [];
  const doors: Opening3D[] = [];
  let slabMask = covered;
  for (const sp of slopes) slabMask = g.minus(slabMask, g.box(sp.box));
  if (stair && level.stair_top_room) {
    const inner = g.box(stair);
    const outer = g.dilate(inner, cells(structure.exterior));
    const ring = g.minus(outer, inner);
    // Doors in the stair-top room: cut them out of its walls, like openings on a floor.
    const profile = new Uint8Array(ring);
    const defaults = level.doors?.defaults ?? {};
    for (const o of level.doors?.list ?? []) {
      if (o.room !== "stair_top_room" || isOpen(o)) continue;
      const width = o.width ?? val<number>(defaults.width as any) ?? 0.9;
      const head = o.height ?? val<number>(defaults.height as any) ?? 2.1;
      const axis: "x" | "y" = o.wall === "north" || o.wall === "south" ? "x" : "y";
      const line = { north: stair[3], south: stair[1], east: stair[2], west: stair[0] }[o.wall];
      const outward: 1 | -1 = o.wall === "north" || o.wall === "east" ? 1 : -1;
      const a0 = (axis === "x" ? stair[0] : stair[1]) + (o.offset ?? 0);
      const t = structure.exterior;
      const cut: Box = axis === "x"
        ? [a0, Math.min(line, line + outward * t), a0 + width, Math.max(line, line + outward * t)]
        : [Math.min(line, line + outward * t), a0, Math.max(line, line + outward * t), a0 + width];
      const cutMask = g.box(cut);
      for (let k = 0; k < profile.length; k++) if (cutMask[k] && ring[k]) profile[k] = 2;
      doors.push({ kind: "entry", axis, line, outward, thick: t, a0, a1: a0 + width, sill: 0, head, guard: false, frosted: false, proposed: status(defaults.height) === "proposed" });
    }
    const doorHead = doors[0]?.head ?? stairH;
    stairWalls = g.greedy(profile).map((r) => (r.value === 1 ? { box: r.box, z0: 0, z1: stairH } : { box: r.box, z0: doorHead, z1: stairH }));
    slabMask = g.minus(slabMask, inner);
  }
  return {
    key: levelKey(level),
    level,
    elev,
    parapet: g.greedy(ring).map((r) => r.box),
    parapetH,
    slab: g.greedy(slabMask).map((r) => r.box),
    stair: level.stair_top_room ? stair : undefined,
    sloped,
    /** Every sloped part (the single `sloped_part` first, then the `sloped_parts` list). */
    slopes,
    /** The top floor's full-height wall pieces, which `infill: walls` parts raise to the slope. */
    topWalls: top.walls.filter((w) => Math.abs(w.z1 - top.wallH) < 0.01),
    roofStair,
    stairWalls,
    doors,
    stairH,
    stairProposed: status(stairRoom.height) === "proposed",
  };
}

export type RoofModel = ReturnType<typeof buildRoof>;

export interface HouseModel {
  levels: LevelModel[];
  roof?: RoofModel;
}

// Caches keyed by the Design object: a design's geometry is built once and dropped with it.
const levelCache = new WeakMap<Design, Map<string, LevelModel>>();
const houseCache = new WeakMap<Design, HouseModel>();

/** Levels that hold rooms, bottom to top (the roof is separate). */
const roomLevels = (design: Design) =>
  design.house.levels.filter((l) => typeof l.level === "number" && (l.rooms?.length ?? 0) > 0);

function lowestStairLevel(design: Design) {
  const stairLevels = design.house.levels.filter((l) => l.stairs?.length && typeof l.level === "number").map((l) => l.level as number);
  return Math.min(...stairLevels);
}

/** One level's model, built on first use. The landing page's plan cards use this to build
 * only the floor they draw; the viewer then reuses it. */
export function levelModel(design: Design, key: string): LevelModel | undefined {
  let levels = levelCache.get(design);
  if (!levels) levelCache.set(design, (levels = new Map()));
  const cached = levels.get(key);
  if (cached) return cached;
  const level = roomLevels(design).find((l) => levelKey(l) === key);
  if (!level) return undefined;
  const built = buildLevel(design, level, lowestStairLevel(design));
  levels.set(key, built);
  return built;
}

/** All levels with rooms, bottom to top, plus the roof. Computed once per design. */
export function houseModel(design: Design): HouseModel {
  const cached = houseCache.get(design);
  if (cached) return cached;
  const levels = roomLevels(design).map((l) => levelModel(design, levelKey(l))!);
  const roofLevel = design.findLevel("roof");
  const top = levels[levels.length - 1];
  const model = { levels, roof: roofLevel && top ? buildRoof(design, roofLevel, top) : undefined };
  houseCache.set(design, model);
  return model;
}

/** The level a design's landing card draws: the ground floor, else the lowest level at or
 * above it, else the first level with rooms. */
export function previewLevelKey(design: Design): string | undefined {
  const keys = roomLevels(design).map((l) => l.level as number);
  const pick = keys.includes(0) ? 0 : keys.filter((k) => k > 0).sort((a, b) => a - b)[0] ?? keys[0];
  return pick === undefined ? undefined : String(pick);
}

/** A slat screen or gate from a level's `screens` list: vertical slats between two points on
 * one axis, from z0 to z1 above the level's floor (negative z0 reaches down to the street). */
export interface ScreenLine {
  id: string;
  axis: "x" | "y"; // the screen runs along this axis
  line: number; // its centre line on the other axis
  a0: number;
  a1: number;
  z0: number;
  z1: number;
  /** "slats" (default): teak-tone vertical slats in a bronze frame; "basalt": a solid dark
   * basalt cladding panel on the wall face; "wall": a rendered fin (e.g. a loggia's end). */
  kind: "slats" | "basalt" | "wall";
  /** Thickness across the run (metres); slats and cladding default to 0.05. */
  depth: number;
  proposed: boolean;
}

export function levelScreens(level: Level): ScreenLine[] {
  const raw = val<unknown>((level as Record<string, any>).screens);
  if (!Array.isArray(raw)) return [];
  const out: ScreenLine[] = [];
  for (const [i, s] of (raw as Array<Record<string, any>>).entries()) {
    const from = s?.from as [number, number] | undefined, to = s?.to as [number, number] | undefined;
    if (!from || !to || isOpen(s)) continue;
    const axis: "x" | "y" = Math.abs(to[1] - from[1]) < 1e-6 ? "x" : "y";
    if (axis === "y" && Math.abs(to[0] - from[0]) > 1e-6) continue; // only straight runs
    const [a0, a1] = axis === "x" ? [Math.min(from[0], to[0]), Math.max(from[0], to[0])] : [Math.min(from[1], to[1]), Math.max(from[1], to[1])];
    const kind = s.kind === "basalt" || s.kind === "wall" ? s.kind : "slats";
    out.push({ id: String(s.id ?? `screen_${i}`), axis, line: axis === "x" ? from[1] : from[0], a0, a1, z0: Number(s.z0 ?? 0), z1: Number(s.z1 ?? 2.4), kind, depth: Number(s.depth ?? 0.05), proposed: status(s) === "proposed" });
  }
  return out;
}

/** A level's `overhangs`: thin roof slabs at its floor height over the open space below (a
 * loggia's ceiling), with no walkable edge. Terraces beside them keep their guards. */
export function levelOverhangs(level: Level): Box[] {
  const raw = val<unknown>((level as Record<string, any>).overhangs);
  return Array.isArray(raw) ? raw.map(xyBox).filter((b): b is Box => !!b) : [];
}
