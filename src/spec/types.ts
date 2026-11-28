// Types for src/data/designs/<id>.json and index.json, generated from docs/designs/ by export_spec.py.
// The spec grows as the family decides things, so types stay permissive:
// known fields are typed, everything else is carried through as unknown.

export type Status = "settled" | "proposed" | "open";

/** Most spec values are wrapped as { value, status }; some are plain. */
export interface Field<T> {
  value: T;
  status?: Status;
  [extra: string]: unknown;
}
export type MaybeField<T> = T | Field<T>;

export type Wall = "north" | "south" | "east" | "west";
export type XY = [number, number];

export interface Room {
  id: string;
  name?: string;
  origin?: Field<XY>;
  size?: Field<XY>;
  polygon?: Field<string>;
  shared?: boolean;
  [extra: string]: unknown;
}

export interface Opening {
  room: string;
  wall: Wall;
  type: string;
  offset?: number;
  at_x?: number;
  at_y?: number;
  width?: number;
  height?: number;
  sill?: number;
  guard?: string;
  to?: string;
  status?: Status;
  [extra: string]: unknown;
}

export interface Fixture {
  type: string;
  from?: XY;
  to?: XY;
  center?: XY;
  size?: XY;
  status?: Status;
  [extra: string]: unknown;
}

export interface Outdoor {
  id: string;
  from?: XY;
  to?: XY;
  guard?: string; // e.g. "1.30 m vertical bronze"
  guard_edges?: Array<"south" | "north" | "west" | "east">; // which edges of from/to carry it
  status?: Status;
  [extra: string]: unknown;
}

export interface Level {
  level: number | "roof";
  source: string;
  ffl_above_street?: MaybeField<number | null>;
  roof_level_above_street?: MaybeField<number>;
  floor_to_floor?: MaybeField<number>;
  ceiling_height?: MaybeField<number>;
  rooms?: Room[];
  doors?: { defaults?: { height?: number; width?: number }; list: Opening[] };
  windows?: { list: Opening[] };
  fixtures?: Fixture[];
  outdoor?: Outdoor[];
  stairs?: Array<Record<string, unknown>>;
  zones?: Record<string, Field<{ x: XY; y: XY }>>;
  [extra: string]: unknown;
}

export type Stage = "draft" | "ready";

/** The overview's `design` block, as plain values (export_spec.py). */
/** Who a design is for, and so which tab of the landing page lists it. */
export type DesignGroup = "family" | "brothers";

export interface DesignMeta {
  id: string;
  name: string | null;
  summary: string | null;
  stage: Stage;
  group: DesignGroup;
}

/** One design's exported spec: src/data/designs/<id>.json. */
export interface House {
  design: DesignMeta;
  overview: Record<string, any>;
  levels: Level[];
  staging?: Record<string, unknown[]>;
}

/**
 * Bedrooms, full bathrooms, half baths (separate WCs) and parking spaces, counted by
 * export_spec.py from room ids (and the overview's parking.cars).
 */
export interface RoomTally {
  bedrooms: number;
  bathrooms: number;
  toilets: number;
  parking: number;
}

/** Room counts for the whole house (landing page cards) and per floor (the viewer). */
export interface DesignCounts extends RoomTally {
  levels: number;
  /**
   * Every floor file, bottom to top; `level` is the site's level key ("-1", "0", "roof").
   * `other_rooms`: the floor's other room ids worth naming (no passages, closets, technical
   * rooms or parking bays), living spaces first, storage last.
   * `tour`: the rooms the guided tour stops at (bedrooms, full bathrooms and the other named
   * rooms, not half baths or storage), living spaces first.
   */
  floors: Array<RoomTally & { level: string; other_rooms: string[]; tour: string[] }>;
}

/** One entry of src/data/designs/index.json. Only `exported` designs have a <id>.json. */
export interface DesignIndexEntry extends DesignMeta {
  exported: boolean;
  errors: number;
  counts: DesignCounts | null;
}
