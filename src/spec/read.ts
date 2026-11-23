import houseJson from "../data/house.json";
import type { Field, House, Level, MaybeField, Room, Status } from "./types";
import type { Box } from "./text";

export { regionFromText, yRangeFromText } from "./text";
export type { Box } from "./text";

export const house = houseJson as unknown as House;

export function val<T>(field: MaybeField<T> | undefined): T | undefined {
  if (field && typeof field === "object" && "value" in (field as object)) return (field as Field<T>).value;
  return field as T | undefined;
}

export function status(field: unknown): Status {
  if (field && typeof field === "object" && "status" in field) {
    const s = (field as { status?: unknown }).status;
    if (s === "proposed" || s === "open" || s === "settled") return s;
  }
  return "settled";
}

export const isOpen = (field: unknown) => status(field) === "open";

export function roomBox(room: Room): Box | undefined {
  if (isOpen(room.origin) || isOpen(room.size)) return undefined;
  const o = val(room.origin);
  const s = val(room.size);
  if (!o || !s) return undefined;
  return [o[0], o[1], round(o[0] + s[0]), round(o[1] + s[1])];
}

export const round = (n: number) => Math.round(n * 1000) / 1000;

export const levelKey = (level: Level) => String(level.level);

export function elevation(level: Level): number | undefined {
  return val(level.ffl_above_street) ?? val(level.roof_level_above_street) ?? undefined;
}

export const structure = {
  exterior: val<number>(house.overview.structure?.exterior_wall) ?? 0.2,
  interior: val<number>(house.overview.structure?.interior_wall) ?? 0.12,
  slab: val<number>(house.overview.structure?.slab) ?? 0.2,
};

export function findLevel(key: number | "roof"): Level | undefined {
  return house.levels.find((l) => l.level === key);
}

/** The shared stair box, read from whichever level defines it (ground floor). */
export function stairBox(): Box | undefined {
  for (const level of house.levels) {
    for (const s of level.stairs ?? []) {
      const b = val(s.box_interior as MaybeField<{ x: [number, number]; y: [number, number] }>);
      if (b) return [b.x[0], b.y[0], b.x[1], b.y[1]];
    }
  }
  return undefined;
}

export interface ProposedItem {
  level: string;
  path: string;
}

/** Every proposed field in a level, as readable paths ("rooms[office].size"). */
export function proposedItems(level: Level): ProposedItem[] {
  const out: ProposedItem[] = [];
  const walk = (node: unknown, path: string) => {
    if (Array.isArray(node)) {
      node.forEach((child, i) => {
        const label = child && typeof child === "object" ? ((child as any).id ?? (child as any).room ?? (child as any).type) : undefined;
        walk(child, `${path}[${label ?? i}]`);
      });
    } else if (node && typeof node === "object") {
      const obj = node as Record<string, unknown>;
      if (obj.status === "proposed") out.push({ level: levelKey(level), path });
      for (const [k, v] of Object.entries(obj)) if (k !== "status") walk(v, path ? `${path}.${k}` : k);
    }
  };
  walk(level, "");
  return out;
}
