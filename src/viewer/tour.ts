// The guided tour's stops, made from the spec so every design gets one: the whole house,
// then each floor from the bottom up (its overview, then its rooms), then the house again.
// A floor's rooms are the ones index.json lists for the tour (export_spec.py), visited in
// walking order: the living space first, then always the nearest room not yet seen.
import { houseModel } from "../geometry/levelModel";
import { roomShape } from "../geometry/roomShape";
import type { Design } from "../spec/design";
import type { Box } from "../spec/read";
import type { DesignCounts } from "../spec/types";

export type Stop =
  | { kind: "house" }
  | { kind: "floor"; level: string }
  | { kind: "room"; level: string; room: string; box: Box }
  | { kind: "end" };

/** The floor a stop shows, or "all" for the whole house. */
export const stopFloor = (stop: Stop) => (stop.kind === "floor" || stop.kind === "room" ? stop.level : "all");

/** Seconds a stop stays before the tour moves on: longer when there is more to read. */
export const stopSeconds = (stop: Stop, words: number) => Math.min(16, Math.max(stop.kind === "room" ? 7 : 8, 4 + words * 0.32));

const bounds = (boxes: Box[]): Box => [
  Math.min(...boxes.map((b) => b[0])), Math.min(...boxes.map((b) => b[1])),
  Math.max(...boxes.map((b) => b[2])), Math.max(...boxes.map((b) => b[3])),
];
const centre = (b: Box) => [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2] as const;

export function tourStops(design: Design, floors: DesignCounts["floors"]): Stop[] {
  const stops: Stop[] = [{ kind: "house" }];
  for (const level of houseModel(design).levels) {
    const floor = floors.find((f) => f.level === level.key);
    if (!floor) continue;
    const counted = floor.bedrooms + floor.bathrooms + floor.toilets + floor.parking > 0;
    if (!counted && floor.other_rooms.length === 0) continue; // nothing to show (a cistern)
    stops.push({ kind: "floor", level: level.key });
    const rooms = floor.tour.flatMap((id) => {
      const shape = roomShape(design, level, id);
      return shape?.boxes.length ? [{ id, box: bounds(shape.boxes) }] : [];
    });
    // walking order from the first room (the living space when there is one)
    let here = rooms.shift();
    while (here) {
      stops.push({ kind: "room", level: level.key, room: here.id, box: here.box });
      const [x, y] = centre(here.box);
      rooms.sort((a, b) => Math.hypot(centre(a.box)[0] - x, centre(a.box)[1] - y) - Math.hypot(centre(b.box)[0] - x, centre(b.box)[1] - y));
      here = rooms.shift();
    }
  }
  stops.push({ kind: "end" });
  return stops;
}
