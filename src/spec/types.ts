// Types for src/data/house.json, generated from docs/house/ by export_spec.py.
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

export interface House {
  overview: Record<string, any>;
  levels: Level[];
}
