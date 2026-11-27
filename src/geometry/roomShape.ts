// The floor a room covers, as rectangles plus its area: what a tapped room highlights and
// what its card says. A rectangular room is its box (exact). A "remainder of ..." zone
// (the open living area) is its region less the other rooms on the level and the walls
// round the walled ones, measured on the design's 2 cm grid, so its area is "about".
import type { Design } from "../spec/design";
import type { Box } from "../spec/read";
import type { LevelModel, RoomInfo } from "./levelModel";
import { cells, RES } from "./raster";

export interface RoomShape {
  boxes: Box[];
  /** Square metres. */
  area: number;
  /** A rectangle (exact), or measured from the remainder of a region (about). */
  exact: boolean;
}

/** Rooms a person can pick on a floor: not the stair, a void or a built-in cupboard. */
export const pickable = (r: RoomInfo) => !r.kind && r.id !== "shared_stair" && !!(r.box || r.region);

const cache = new WeakMap<LevelModel, Map<string, RoomShape | undefined>>();

export function roomShape(design: Design, level: LevelModel, id: string): RoomShape | undefined {
  let byId = cache.get(level);
  if (!byId) cache.set(level, (byId = new Map()));
  if (!byId.has(id)) byId.set(id, measure(design, level, id));
  return byId.get(id);
}

function measure(design: Design, level: LevelModel, id: string): RoomShape | undefined {
  const room = level.rooms.find((r) => r.id === id);
  if (!room) return undefined;
  if (room.box) {
    const [x0, y0, x1, y1] = room.box;
    return { boxes: [room.box], area: (x1 - x0) * (y1 - y0), exact: true };
  }
  if (!room.region) return undefined;
  const g = design.grid;
  const walled = g.newMask(), others = g.newMask();
  for (const r of level.rooms) {
    if (r === room || !r.box) continue;
    g.fill(r.walled ? walled : others, r.box);
  }
  const taken = g.union(g.dilate(walled, cells(design.structure.interior)), others);
  const floor = g.minus(g.box(room.region), taken);
  for (let k = 0; k < floor.length; k++) floor[k] &= level.shell[k];
  let n = 0;
  for (let k = 0; k < floor.length; k++) n += floor[k];
  return { boxes: g.greedy(floor).map((r) => r.box), area: n * RES * RES, exact: false };
}

/** The pickable room under a point of the floor (metres, plan coordinates): the smallest
 * rectangle that holds it, else a region whose floor does (not its walls). None in a wall. */
export function roomAt(design: Design, level: LevelModel, x: number, y: number): string | undefined {
  const inside = (b: Box) => x >= b[0] && x <= b[2] && y >= b[1] && y <= b[3];
  const size = (b: Box) => (b[2] - b[0]) * (b[3] - b[1]);
  const rooms = level.rooms.filter(pickable);
  const boxed = rooms.filter((r) => r.box && inside(r.box)).sort((a, b) => size(a.box!) - size(b.box!));
  if (boxed[0]) return boxed[0].id;
  return rooms.find((r) => r.region && inside(r.region) && roomShape(design, level, r.id)?.boxes.some(inside))?.id;
}
