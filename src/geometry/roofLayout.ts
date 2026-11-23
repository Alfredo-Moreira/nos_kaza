// Lays out the roof's service kit inside the zones the spec names: 27 panels on the
// rear wing + front left; tanks, AC units and a louvre enclosure at the front right;
// one Starlink dish per apartment on the stair-top room roof.
// The spec fixes counts, sizes and zones, not exact positions, so everything here is
// "indicative". Shared by the 3D roof and the 2D roof plan so they always match.
import { type Box, house, stairBox, structure, val } from "../spec/read";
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

export function roofLayout(roof: RoofModel): RoofLayout {
  const spec = roof.level as Record<string, any>;
  const stair = stairBox();
  const out: RoofLayout = { solarZones: [], panels: [], tanks: [], ac: [], masts: [] };
  if (!stair) return out;
  const wall = structure.exterior;
  const back = val<number>(house.overview.footprint?.building_depth) ?? 11.32;
  const lotWidth = val<[number, number]>(house.overview.site?.lot_size)?.[0] ?? 17.32;

  const count = val<number>(spec.solar?.panels) ?? 0;
  const run = PANEL.d * Math.cos(PANEL.tilt);
  out.solarZones = [
    [wall + 0.3, stair[3] + 0.4, stair[0] - 0.3, back - wall - 0.3], // rear wing
    [wall + 0.3, wall + 0.4, stair[0] - 0.3, stair[3] - 0.2], // front left
  ];
  let placed = 0;
  for (const z of out.solarZones) {
    for (let y = z[1]; y + run <= z[3] && placed < count; y += run + PANEL.path) {
      for (let x = z[0]; x + PANEL.w <= z[2] && placed < count; x += PANEL.w + 0.02) {
        out.panels.push({ box: [x, y, x + PANEL.w, y + run], cx: x + PANEL.w / 2, cy: y + run / 2 });
        placed++;
      }
    }
  }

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
