// Lays out the roof's service kit inside the zones the spec names: 27 panels on the
// rear wing + front left; tanks, AC units and a louvre enclosure at the front right;
// one Starlink dish per apartment on the stair-top room roof.
// The spec fixes counts, sizes and zones, not exact positions, so everything here is
// "indicative". Shared by the 3D roof and the 2D roof plan so they always match.
import { type Design, xyBox } from "../spec/design";
import { type Box, val } from "../spec/read";
import type { RoofModel } from "./levelModel";

/** Portrait solar panel (about 450 W): width along x, depth before tilt, tilt, raise. */
export const PANEL = { w: 1.13, d: 1.76, tilt: (12 * Math.PI) / 180, raise: 0.3, path: 0.6 };
const TANK_HEIGHT = 1.3;

export interface RoofLayout {
  solarZones: Box[];
  kitZone?: Box;
  panels: Array<{ box: Box; cx: number; cy: number }>; // footprint on the roof
  tanks: Array<{ x: number; y: number; r: number; h: number }>;
  ac: Box[];
  enclosure?: Box;
  masts: Array<{ x: number; y: number }>; // one Starlink dish per apartment
}

/** Rows of panels filling the zones in order, up to `count`. */
function fillPanels(zones: Box[], count: number, out: RoofLayout) {
  const run = PANEL.d * Math.cos(PANEL.tilt);
  let placed = 0;
  for (const z of zones) {
    for (let y = z[1]; y + run <= z[3] && placed < count; y += run + PANEL.path) {
      for (let x = z[0]; x + PANEL.w <= z[2] && placed < count; x += PANEL.w + 0.02) {
        out.panels.push({ box: [x, y, x + PANEL.w, y + run], cx: x + PANEL.w / 2, cy: y + run / 2 });
        placed++;
      }
    }
  }
}

/** A roof whose spec places the kit itself: solar zones and count, tank centres, AC boxes,
 * the louvre enclosure and Starlink masts (design-2 onward). */
/** A spec value that should be a list; descriptive text (design-1's zones) counts as none. */
const list = <T,>(field: unknown): T[] => {
  const v = val<unknown>(field as any);
  return Array.isArray(v) ? (v as T[]) : [];
};

function explicitLayout(spec: Record<string, any>): RoofLayout | undefined {
  const zones = list<unknown>(spec.solar?.zones).map(xyBox).filter((b): b is Box => !!b);
  // a roof whose panels are all elsewhere (on a solar canopy) still places its kit by tank centres
  if (!zones.length && !list<unknown>(spec.water_tanks?.centers).length) return undefined;
  const out: RoofLayout = { solarZones: zones, panels: [], tanks: [], ac: [], masts: [] };
  const count = val<number>(spec.solar?.flat_count) ?? val<number>(spec.solar?.panels) ?? 0;
  fillPanels(zones, typeof count === "number" ? count : 0, out);
  const raw = val<unknown>(spec.water_tanks?.volumes_l);
  const volumes = Array.isArray(raw) ? (raw as number[]) : Object.values((raw ?? {}) as Record<string, number>);
  const centres = list<[number, number]>(spec.water_tanks?.centers);
  volumes.forEach((litres, i) => {
    const c = centres[i];
    if (c) out.tanks.push({ x: c[0], y: c[1], r: Math.sqrt(litres / 1000 / (Math.PI * TANK_HEIGHT)), h: TANK_HEIGHT });
  });
  out.ac = list<Box>(spec.ac_boxes);
  const enclosure = val<unknown>(spec.kit_enclosure);
  out.enclosure = Array.isArray(enclosure) ? (enclosure as Box) : undefined;
  out.kitZone = out.enclosure;
  out.masts = list<[number, number]>(spec.starlink?.masts).map(([x, y]) => ({ x, y }));
  return out;
}

export function roofLayout(design: Design, roof: RoofModel): RoofLayout {
  const spec = roof.level as Record<string, any>;
  const explicit = explicitLayout(spec);
  if (explicit) return explicit;
  const stair = design.stair;
  const out: RoofLayout = { solarZones: [], panels: [], tanks: [], ac: [], masts: [] };
  const back = design.buildingDepth;
  if (!stair || back === undefined) return out;
  const wall = design.structure.exterior;
  const lotWidth = design.lot.size[0];

  const count = val<number>(spec.solar?.panels) ?? 0;
  out.solarZones = [
    [wall + 0.3, stair[3] + 0.4, stair[0] - 0.3, back - wall - 0.3], // rear wing
    [wall + 0.3, wall + 0.4, stair[0] - 0.3, stair[3] - 0.2], // front left
  ];
  fillPanels(out.solarZones, count, out);

  const zone: Box = [stair[2] + wall + 0.3, wall + 0.3, lotWidth - wall - 0.3, stair[3]];
  out.kitZone = zone;
  const volumes = Object.values(val<Record<string, number>>(spec.water_tanks?.volumes_l) ?? {});
  const cx = zone[2] - 1.0;
  volumes.forEach((litres, i) => {
    const r = Math.sqrt(litres / 1000 / (Math.PI * TANK_HEIGHT));
    const y = zone[1] + 0.8 + i * ((zone[3] - zone[1] - 1.6) / Math.max(1, volumes.length - 1));
    out.tanks.push({ x: cx, y, r, h: TANK_HEIGHT });
    out.ac.push([zone[0], zone[1] + 0.2 + i * 1.3, zone[0] + 0.45, zone[1] + 1.1 + i * 1.3]); // one AC unit per apartment
  });
  out.enclosure = [cx - 0.95, zone[1], zone[2] + 0.1, zone[3] - 0.1];
  // Starlink: one dish per apartment, spread along the stair-top room roof.
  const dishes = val<number>(spec.starlink?.dishes) ?? 0;
  const mx = (stair[0] + stair[2]) / 2;
  for (let i = 0; i < dishes; i++) out.masts.push({ x: mx, y: stair[1] + ((i + 1) * (stair[3] - stair[1])) / (dishes + 1) });
  return out;
}

/** Panels on a solar canopy (the roof spec's `solar.pergola_zone` and `pergola_count`), laid flat
 * in rows from the zone's south-west corner. Shared by the 3D canopy and the roof plan. */
export function canopyPanels(roofSpec: Record<string, any> | undefined): Box[] {
  const solar = roofSpec?.solar ?? {};
  const zone = xyBox(solar.pergola_zone);
  const count = val<number>(solar.pergola_count) ?? 0;
  const out: Box[] = [];
  if (!zone || !(count > 0)) return out;
  for (let y = zone[1]; y + PANEL.d <= zone[3] + 1e-6 && out.length < count; y += PANEL.d + 0.04) {
    for (let x = zone[0]; x + PANEL.w <= zone[2] + 1e-6 && out.length < count; x += PANEL.w + 0.04) {
      out.push([x, y, x + PANEL.w, y + PANEL.d]);
    }
  }
  return out;
}
