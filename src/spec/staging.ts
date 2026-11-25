// Furniture for one level: the spec's own fixtures (decided, always shown) plus the
// illustrative staging from docs/designs/<id>/staging.md (shown when "Furniture" is on).
import type { StagingItem } from "../scene/furniture";
import type { Design } from "./design";
import { type Box, status, val } from "./read";
import type { Level } from "./types";

export function stagingItems(design: Design, level: Level): StagingItem[] {
  const key = String(level.level);
  return [...(design.staging[key] ?? []), ...(design.staging[`${key}_outdoor`] ?? [])];
}

/** The spec's kitchen and dining fixtures, turned into the same furniture models. */
export function specFixtureItems(level: Level): StagingItem[] {
  const out: StagingItem[] = [];
  const kitchen = val(level.zones?.kitchen);
  const living = val(level.zones?.living);
  for (const f of level.fixtures ?? []) {
    if (status(f) === "open") continue;
    if ((f.type === "kitchen_counter" || f.type === "kitchen_island") && f.from && f.to) {
      const box: Box = [f.from[0], f.from[1], f.to[0], f.to[1]];
      const alongY = box[3] - box[1] > box[2] - box[0];
      let facing: StagingItem["facing"];
      const given = (f as { facing?: unknown }).facing;
      if (given === "north" || given === "south" || given === "east" || given === "west") {
        facing = given; // the spec says which way the counter faces
      } else if (f.type === "kitchen_island") {
        facing = living && (living.x[0] + living.x[1]) / 2 < (box[0] + box[2]) / 2 ? "west" : "east";
      } else if (alongY) {
        facing = kitchen && box[2] >= kitchen.x[1] - 0.05 ? "west" : "east";
      } else {
        facing = kitchen && box[3] >= kitchen.y[1] - 0.05 ? "south" : "north";
      }
      out.push({ room: "living_kitchen", type: f.type === "kitchen_island" ? "island" : "kitchen_base", box, facing });
    }
    if (f.type === "dining_table" && f.center && f.size) {
      const [cx, cy] = f.center, [w, d] = f.size;
      // a table running north-south (size [short, long]) faces east, so its chairs line its long sides
      const given = (f as { facing?: unknown }).facing;
      const facing: StagingItem["facing"] = given === "north" || given === "south" || given === "east" || given === "west" ? given : d > w ? "east" : "south";
      out.push({ room: "living_kitchen", type: "dining_table", box: [cx - w / 2, cy - d / 2, cx + w / 2, cy + d / 2], facing, seats: Number(f.seats ?? 4) });
    }
  }
  return out;
}

/** Rooms with wood-look floors. The parents' finishes list them; the upper floors are "same as". */
export function woodFloorRooms(design: Design): string[] {
  const ground = design.findLevel(0);
  const list = (ground?.finishes as { floor_private?: { rooms?: string[] } } | undefined)?.floor_private?.rooms;
  return list ?? [];
}
