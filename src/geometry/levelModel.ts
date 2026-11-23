// Turns one level of the spec into renderable data: slab rectangles, wall pieces with
// door/window holes, opening descriptions, and room info. Pure data, no three.js, so
// the 3D scene and the 2D plan draw the very same walls.
import {
  type Box,
  elevation,
  house,
  isOpen,
  levelKey,
  regionFromText,
  roomBox,
  stairBox,
  status,
  structure,
  val,
} from "../spec/read";
import type { Level, Opening, Room } from "../spec/types";
import { at, cells, dilate, erode, fill, greedy, type Mask, minus, newMask, NX, RES, union } from "./raster";

// Zones that are areas inside a larger space rather than enclosed rooms (architecture.md §5).
const UNWALLED = /^(hall|aisle.*|walkway|bikes|ramp_link|ramp_landing|turning_area|parking_.*|bbq_area)$/;
// Zones that are open-air: they get a floor but no enclosing walls.
const OUTDOOR = new Set(["bbq_area"]);
const GLASS_TYPES = /slider|window|frosted|fixed|glass_door/;

export interface RoomInfo {
  id: string;
  box?: Box; // rectangular rooms
  region?: Box; // "remainder of ..." zones such as the open living area
  walled: boolean;
  outdoor: boolean;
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
  shell: Mask;
}

const ramp = house.overview.ramp ?? {};
export const rampChannel: Box | undefined = (() => {
  const x = val<[number, number]>(ramp.x_range);
  const y = val<[number, number]>(ramp.y_range);
  return x && y ? [x[0], y[0], x[1], y[1]] : undefined;
})();

function roomInfo(room: Room): RoomInfo {
  const region = room.polygon ? regionFromText(val(room.polygon)) : undefined;
  return {
    id: room.id,
    box: roomBox(room),
    region,
    walled: !UNWALLED.test(room.id) && !room.polygon,
    outdoor: OUTDOOR.has(room.id),
    shared: room.shared === true,
    proposed: [room.origin, room.size, room.polygon].some((f) => status(f) === "proposed"),
  };
}

export function buildLevel(level: Level, lowestStairLevel: number): LevelModel {
  const elev = elevation(level) ?? 0;
  const f2f = val<number>(level.floor_to_floor) ?? 3.2;
  const wallH = Math.round((f2f - structure.slab) * 100) / 100;
  const rooms = (level.rooms ?? []).map(roomInfo).filter((r) => r.box || r.region);
  const stair = stairBox();
  if (stair && level.stairs?.length) {
    rooms.push({ id: "shared_stair", box: stair, walled: true, outdoor: false, shared: true, proposed: true });
  }

  const interiorCells = cells(structure.interior);
  const exteriorCells = cells(structure.exterior);

  // 1. Space: enclosed rooms, plus open zones closed over thin gaps within the same unit.
  const walled = newMask();
  for (const r of rooms) if (r.walled && r.box) fill(walled, r.box);
  const walledGrown = dilate(walled, interiorCells);
  const groups = new Map<string, Mask>();
  for (const r of rooms) {
    if (r.walled) continue;
    const key = r.shared ? "shared" : "private";
    const g = groups.get(key) ?? newMask();
    if (r.box) fill(g, r.box);
    if (r.region) {
      const region = newMask();
      fill(region, r.region);
      const free = minus(region, walledGrown);
      for (let k = 0; k < g.length; k++) g[k] |= free[k];
    }
    groups.set(key, g);
  }
  const open = union(...[...groups.values()].map((g) => erode(dilate(g, interiorCells), interiorCells)));
  const space = union(walled, open);

  // 2. Shell: indoor space grown by the exterior wall; open-air zones are floor only.
  const outdoor = newMask();
  for (const r of rooms) if (r.outdoor && r.box) fill(outdoor, r.box);
  const indoor = minus(space, outdoor);
  let shell = union(dilate(indoor, exteriorCells), outdoor);
  const below = elev < 0 && rampChannel ? (() => { const c = newMask(); fill(c, rampChannel); return c; })() : undefined;
  if (below) shell = minus(shell, below);

  // 3. Walls with openings cut into them. 1 = full height, 2.. = an opening profile.
  const wallMask = minus(shell, space);
  const profile = new Uint8Array(wallMask);
  const openings: Opening3D[] = [];
  const doorDefaults = level.doors?.defaults ?? {};
  const all: Array<[Opening, boolean]> = [
    ...(level.doors?.list ?? []).map((o): [Opening, boolean] => [o, true]),
    ...(level.windows?.list ?? []).map((o): [Opening, boolean] => [o, false]),
  ];
  for (const [o, isDoor] of all) {
    if (isOpen(o)) continue;
    const room = rooms.find((r) => r.id === o.room);
    const box = room?.box ?? room?.region;
    if (!box) continue;
    const width = o.width ?? (isDoor ? doorDefaults.width ?? 0.9 : 0);
    const axis: "x" | "y" = o.wall === "north" || o.wall === "south" ? "x" : "y";
    const line = { north: box[3], south: box[1], east: box[2], west: box[0] }[o.wall];
    const outward: 1 | -1 = o.wall === "north" || o.wall === "east" ? 1 : -1;
    const a0 = axis === "x" ? o.at_x ?? box[0] + (o.offset ?? 0) : o.at_y ?? box[1] + (o.offset ?? 0);
    const a1 = a0 + width;
    const sill = isDoor ? 0 : o.sill ?? 0;
    const head = isDoor ? o.height ?? doorDefaults.height ?? 2.1 : sill + (o.height ?? 1.2);
    // measure the wall thickness at the middle of the opening
    let n = 0;
    const mid = (a0 + a1) / 2;
    while (n < 20) {
      const d = (n + 0.5) * RES * outward;
      const v = axis === "x" ? at(wallMask, mid, line + d) : at(wallMask, line + d, mid);
      if (!v) break;
      n++;
    }
    const thick = Math.max(n * RES, structure.interior);
    const index = openings.length + 2;
    const cut: Box = axis === "x"
      ? [a0, Math.min(line, line + outward * 0.26), a1, Math.max(line, line + outward * 0.26)]
      : [Math.min(line, line + outward * 0.26), a0, Math.max(line, line + outward * 0.26), a1];
    const cutMask = newMask();
    fill(cutMask, cut);
    for (let k = 0; k < profile.length; k++) if (cutMask[k] && wallMask[k]) profile[k] = index;
    const t = o.type ?? "";
    openings.push({
      kind: GLASS_TYPES.test(t) ? "glass" : /entry/.test(t) ? "entry" : t === "hinged" ? "door" : "void",
      axis, line, outward, thick, a0, a1, sill, head,
      guard: typeof o.guard === "string",
      frosted: /frosted/.test(t),
      proposed: status(o) === "proposed",
    });
  }

  const walls: WallPiece[] = [];
  for (const rect of greedy(profile)) {
    if (rect.value === 1) {
      walls.push({ box: rect.box, z0: 0, z1: wallH });
      continue;
    }
    const op = openings[rect.value - 2];
    if (op.sill > 0.01) walls.push({ box: rect.box, z0: 0, z1: op.sill });
    if (op.head < wallH - 0.01) walls.push({ box: rect.box, z0: op.head, z1: wallH });
  }
  const plan = greedy(profile, (v) => v === 1).map((r) => r.box);

  // 4. Slab: the shell, open over the stair above its lowest level.
  let slabMask = shell;
  if (stair && level.stairs?.length && typeof level.level === "number" && level.level > lowestStairLevel) {
    const hole = newMask();
    fill(hole, [stair[0], stair[1], stair[2], stair[3] - 1.5]); // keep the back landing
    slabMask = minus(shell, hole);
  }
  const slab = greedy(slabMask).map((r) => r.box);

  return { key: levelKey(level), level, elev, wallH, rooms, slab, walls, plan, openings, shell };
}

/** Roof: parapet ring around the top floor's shell, the slab, and the stair-top room. */
export function buildRoof(level: Level, top: LevelModel) {
  const elev = elevation(level) ?? top.elev + top.wallH + structure.slab;
  const ring = minus(top.shell, erode(top.shell, cells(structure.exterior)));
  const parapetH = val<number>((level.parapet as any)?.height) ?? 1.1;
  const stair = stairBox();
  const stairRoom = (level.stair_top_room ?? {}) as Record<string, unknown>;
  const stairH = val<number>(stairRoom.height as any) ?? 2.4;
  let stairWalls: WallPiece[] = [];
  const doors: Opening3D[] = [];
  let slabMask = top.shell;
  if (stair) {
    const inner = newMask();
    fill(inner, stair);
    const outer = dilate(inner, cells(structure.exterior));
    const ring = minus(outer, inner);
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
      const cutMask = newMask();
      fill(cutMask, cut);
      for (let k = 0; k < profile.length; k++) if (cutMask[k] && ring[k]) profile[k] = 2;
      doors.push({ kind: "entry", axis, line, outward, thick: t, a0, a1: a0 + width, sill: 0, head, guard: false, frosted: false, proposed: status(defaults.height) === "proposed" });
    }
    const doorHead = doors[0]?.head ?? stairH;
    stairWalls = greedy(profile).map((r) => (r.value === 1 ? { box: r.box, z0: 0, z1: stairH } : { box: r.box, z0: doorHead, z1: stairH }));
    slabMask = minus(top.shell, inner);
  }
  return {
    key: levelKey(level),
    level,
    elev,
    parapet: greedy(ring).map((r) => r.box),
    parapetH,
    slab: greedy(slabMask).map((r) => r.box),
    stair,
    stairWalls,
    doors,
    stairH,
    stairProposed: status(stairRoom.height) === "proposed",
  };
}

export type RoofModel = ReturnType<typeof buildRoof>;

let cache: { levels: LevelModel[]; roof?: RoofModel } | undefined;

/** All levels with rooms, bottom to top, plus the roof. Computed once. */
export function houseModel() {
  if (cache) return cache;
  const stairLevels = house.levels.filter((l) => l.stairs?.length && typeof l.level === "number").map((l) => l.level as number);
  const lowest = Math.min(...stairLevels);
  const levels = house.levels.filter((l) => typeof l.level === "number" && (l.rooms?.length ?? 0) > 0).map((l) => buildLevel(l, lowest));
  const roofLevel = house.levels.find((l) => l.level === "roof");
  const top = levels[levels.length - 1];
  cache = { levels, roof: roofLevel && top ? buildRoof(roofLevel, top) : undefined };
  return cache;
}

export const debugGrid = { NX, RES };
