// One loaded design: its exported spec plus the values every part of the viewer derives
// from it (lot, structure, stair box, ramp channel, staging, raster grid). Everything that
// used to be read from a module-level house.json now hangs off this object, so two designs
// never share derived data, and caches can be keyed by the Design itself.
import { Grid } from "../geometry/raster";
import type { StagingItem } from "../scene/furniture";
import { type Box, status, val } from "./read";
import type { DesignMeta, House, Level, MaybeField, XY } from "./types";

export interface Design {
  id: string;
  meta: DesignMeta;
  house: House;
  /** Lot in house coordinates: origin is its south-west corner (street line), size [x, y]. */
  lot: { origin: XY; size: XY; box: Box };
  structure: { exterior: number; interior: number; slab: number };
  /** The shared stair's interior box, from whichever level defines it. */
  stair?: Box;
  /** That stair's id and form: an open stair has no enclosing walls and treads drawn in plan. */
  stairSpec?: StairSpec;
  /** At-grade parking surfaces on the ground level (overview `parking` entries with x/y ranges). */
  parking: Box[];
  /** The car ramp's plan rectangle, from the overview's ramp x/y ranges (not every design has one). */
  rampChannel?: Box;
  /** Front-to-back depth of the building, from footprint.building_depth or the footprint polygon. */
  buildingDepth?: number;
  /** Level key -> floor name from the overview's floors list ("0" -> "ground"), for labels. */
  levelNames: Record<string, string>;
  /** draft designs are never loaded; plan = 2D plans only; ready = 3D and 2D. */
  has3d: boolean;
  /** True north, in degrees clockwise from plan north (+y), from `site.north_angle`; `settled`
   * is false while the spec only proposes it. The sun is placed from it (geometry/sun.ts). */
  north: { angle: number; settled: boolean };
  /** Illustrative furniture per level key (and "<key>_outdoor"). */
  staging: Record<string, StagingItem[]>;
  grid: Grid;
  findLevel(key: number | "roof"): Level | undefined;
}

function readLot(overview: Record<string, any>): Design["lot"] {
  const site = overview.site ?? {};
  const size = val<XY>(site.lot_size);
  // export_spec.py only exports designs that pass validation, which requires a lot size.
  if (!size) throw new Error("design has no site.lot_size");
  const strip = val<number>(site.front_strip);
  const origin = val<XY>(site.lot_origin) ?? [0, -(strip ?? 0)];
  return { origin, size, box: [origin[0], origin[1], origin[0] + size[0], origin[1] + size[1]] };
}

export type Side = "north" | "south" | "east" | "west";

export interface StairSpec {
  id: string;
  open: boolean;
  tread: number;
  /** The direction a person walks when going up; undefined for stairs that turn (U-shaped). */
  rises?: Side;
}

function readStair(levels: Level[]): { box?: Box; spec?: StairSpec } {
  for (const level of levels) {
    for (const s of level.stairs ?? []) {
      const b = val(s.box_interior as MaybeField<{ x: XY; y: XY }>);
      if (!b) continue;
      const type = String(val(s.type as MaybeField<string>) ?? "");
      return {
        box: [b.x[0], b.y[0], b.x[1], b.y[1]],
        spec: {
          id: typeof s.id === "string" ? s.id : "shared_stair",
          open: /\bopen\b/.test(type),
          tread: val(s.tread as MaybeField<number>) ?? 0.28,
          rises: val(s.rises as MaybeField<Side>),
        },
      };
    }
  }
  return {};
}

/** Box from a `{ x: [x0, x1], y: [y0, y1] }` value, if that's what the field holds. */
export function xyBox(field: unknown): Box | undefined {
  const v = val(field as MaybeField<{ x?: XY; y?: XY }>);
  return v && Array.isArray(v.x) && Array.isArray(v.y) ? [v.x[0], v.y[0], v.x[1], v.y[1]] : undefined;
}

function readParking(overview: Record<string, any>): Box[] {
  const parking = overview.parking ?? {};
  return Object.values(parking).map(xyBox).filter((b): b is Box => !!b);
}

function readDepth(overview: Record<string, any>): number | undefined {
  const depth = val<number>(overview.footprint?.building_depth);
  if (depth !== undefined) return depth;
  const polygon = val<XY[]>(overview.footprint?.polygon);
  return polygon?.length ? Math.max(...polygon.map((p) => p[1])) : undefined;
}

function readLevelNames(house: House): Record<string, string> {
  const names: Record<string, string> = {};
  for (const f of (house.overview.floors ?? []) as Array<{ level?: unknown; name?: unknown }>) {
    if (f && f.level !== undefined && typeof f.name === "string") names[String(f.level)] = f.name;
  }
  if (house.levels.some((l) => l.level === "roof")) names.roof ??= "roof";
  return names;
}

export function createDesign(house: House): Design {
  const overview = house.overview;
  const lot = readLot(overview);
  const ramp = overview.ramp ?? {};
  const rx = val<XY>(ramp.x_range);
  const ry = val<XY>(ramp.y_range);
  const stair = readStair(house.levels);
  return {
    id: house.design.id,
    meta: house.design,
    house,
    lot,
    structure: {
      exterior: val<number>(overview.structure?.exterior_wall) ?? 0.2,
      interior: val<number>(overview.structure?.interior_wall) ?? 0.12,
      slab: val<number>(overview.structure?.slab) ?? 0.2,
    },
    stair: stair.box,
    stairSpec: stair.spec,
    parking: readParking(overview),
    rampChannel: rx && ry ? [rx[0], ry[0], rx[1], ry[1]] : undefined,
    buildingDepth: readDepth(overview),
    levelNames: readLevelNames(house),
    has3d: house.design.stage === "ready",
    north: { angle: val<number>(overview.site?.north_angle) ?? 0, settled: status(overview.site?.north_angle) === "settled" },
    staging: (house.staging ?? {}) as Record<string, StagingItem[]>,
    grid: new Grid(lot.box),
    findLevel: (key) => house.levels.find((l) => l.level === key),
  };
}
