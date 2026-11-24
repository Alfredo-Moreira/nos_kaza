// Extra detail for the openings levelModel cuts: the spec's door or window type, swing,
// screen, and which end a hinged door hangs from. Read from the same spec entries, matched
// by position (wall line + start), so the 3D leaves and the 2D swings agree.
import type { LevelModel, Opening3D } from "../geometry/levelModel";
import { isOpen } from "../spec/read";
import type { Opening } from "../spec/types";

export interface OpeningInfo {
  type: string;
  isDoor: boolean;
  swing?: "in" | "out";
  screen?: string;
  /** Hinged doors: the end the leaf hangs from. The spec gives no hinge side, so the leaf
   * hangs from the end nearer its room's corner and opens back against that side wall
   * (the usual choice). Pocket doors slide into the same side. */
  hinge: "a0" | "a1";
}

const cache = new WeakMap<LevelModel, Map<Opening3D, OpeningInfo>>();

export function openingInfo(model: LevelModel, o: Opening3D): OpeningInfo {
  let map = cache.get(model);
  if (!map) {
    map = new Map();
    cache.set(model, map);
    const level = model.level;
    const all: Array<[Opening, boolean]> = [
      ...(level.doors?.list ?? []).map((d): [Opening, boolean] => [d, true]),
      ...(level.windows?.list ?? []).map((w): [Opening, boolean] => [w, false]),
    ];
    for (const [spec, isDoor] of all) {
      if (isOpen(spec)) continue;
      const room = model.rooms.find((r) => r.id === spec.room);
      const box = room?.box ?? room?.region;
      if (!box) continue;
      const axis = spec.wall === "north" || spec.wall === "south" ? "x" : "y";
      const line = { north: box[3], south: box[1], east: box[2], west: box[0] }[spec.wall];
      const a0 = axis === "x" ? spec.at_x ?? box[0] + (spec.offset ?? 0) : spec.at_y ?? box[1] + (spec.offset ?? 0);
      const match = model.openings.find((m) => m.axis === axis && Math.abs(m.line - line) < 1e-6 && Math.abs(m.a0 - a0) < 1e-6);
      if (!match || map.has(match)) continue;
      const start = axis === "x" ? box[0] : box[1], end = axis === "x" ? box[2] : box[3];
      map.set(match, {
        type: spec.type ?? "",
        isDoor,
        swing: spec.swing === "in" || spec.swing === "out" ? spec.swing : undefined,
        screen: typeof spec.screen === "string" ? spec.screen : undefined,
        hinge: match.a0 - start <= end - match.a1 ? "a0" : "a1",
      });
    }
  }
  return map.get(o) ?? { type: "", isDoor: o.kind !== "glass", hinge: "a0" };
}
