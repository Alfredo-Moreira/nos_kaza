// The walls around the lot and their gates, from the overview's `site_walls` block. Walls run
// just inside each lot edge (the street side and the three neighbour sides) and stop where the
// house itself stands on the boundary, so its own wall is the boundary there. Each wall is built
// in up to three bands: a basalt base, render above it, and an open slat screen on top. Piers are
// solid pieces that may stand taller; gates are gaps in the wall filled with a gate leaf.
// Pure data, shared by the 3D scene and the 2D plan.
import type { Design, Side } from "../spec/design";
import { type Box, status, val } from "../spec/read";
import { levelModel } from "./levelModel";
import { RES } from "./raster";

export type WallBand = "basalt" | "render" | "slats";

export interface WallPart {
  box: Box;
  z0: number; // above the street
  z1: number;
  band: WallBand;
}

export interface SiteWall {
  box: Box;
  height: number;
  side: Side;
  parts: WallPart[];
  screened: boolean; // has an open slat band on top
  proposed: boolean;
}

export interface SitePier {
  id: string;
  box: Box;
  height: number;
  basalt: boolean;
  proposed: boolean;
}

export interface SiteGate {
  id: string;
  side: Side;
  box: Box;
  height: number;
  type: string; // sliding, swing, hinged...
  sliding: boolean;
  telescopic: boolean; // two leaves
  slats: boolean; // teak-tone slats rather than a solid bronze leaf
  /** Where a sliding gate's leaf parks when open (behind the wall, on the lot side). */
  park?: Box;
  /** Swing gates: which end the hinge is at, and which way the leaf opens. */
  hinge?: "start" | "end";
  swingIn: boolean;
  wicket?: { a0: number; a1: number }; // a door in the leaf, along the edge
  proposed: boolean;
}

interface EdgeStyle {
  height?: number;
  style?: string;
  base_height?: number;
  screen?: { from?: number; style?: string };
}

interface GateSpec {
  id?: string;
  side?: Side;
  from?: number;
  to?: number;
  height?: number;
  type?: string;
  style?: string;
  parks?: [number, number];
  hinge?: string;
  swing?: string;
  wicket?: { from?: number; to?: number };
  status?: string;
}

const cache = new WeakMap<Design, { walls: SiteWall[]; piers: SitePier[]; gates: SiteGate[] }>();

export function siteWalls(design: Design): { walls: SiteWall[]; piers: SitePier[]; gates: SiteGate[] } {
  const hit = cache.get(design);
  if (hit) return hit;
  const out = build(design);
  cache.set(design, out);
  return out;
}

const alongX = (side: Side) => side === "south" || side === "north";

/** The bands of a wall of this height and edge style: basalt base, render, then slats on top. */
function bands(box: Box, height: number, edge: EdgeStyle): WallPart[] {
  const style = String(edge.style ?? "");
  const base = /basalt/i.test(style) ? Math.min(edge.base_height ?? 0.6, height) : 0;
  const solidTop = edge.screen?.from !== undefined ? Math.min(edge.screen.from, height) : height;
  const parts: WallPart[] = [];
  if (base > 0) parts.push({ box, z0: 0, z1: Math.min(base, solidTop), band: "basalt" });
  if (solidTop > base) parts.push({ box, z0: base, z1: solidTop, band: "render" });
  if (height > solidTop) parts.push({ box, z0: solidTop, z1: height, band: "slats" });
  return parts;
}

function build(design: Design): { walls: SiteWall[]; piers: SitePier[]; gates: SiteGate[] } {
  const spec = (design.house.overview.site_walls ?? undefined) as Record<string, any> | undefined;
  if (!spec) return { walls: [], piers: [], gates: [] };
  const t = val<number>(spec.thickness) ?? 0.2;
  const street = val<EdgeStyle>(spec.street) ?? {};
  const boundary = val<EdgeStyle>(spec.boundary) ?? {};
  const [x0, y0, x1, y1] = design.lot.box;
  const strips: Record<Side, Box> = {
    south: [x0, y0, x1, y0 + t],
    north: [x0, y1 - t, x1, y1],
    west: [x0, y0, x0 + t, y1],
    east: [x1 - t, y0, x1, y1],
  };
  // a strip of the edge from a to b, and the same strip pushed one wall-thickness into the lot
  const span = (side: Side, a: number, b: number, inward = 0): Box => {
    const s = strips[side];
    const d = { south: [0, inward], north: [0, -inward], west: [inward, 0], east: [-inward, 0] }[side];
    return alongX(side) ? [a, s[1] + d[1], b, s[3] + d[1]] : [s[0] + d[0], a, s[2] + d[0], b];
  };
  const edgeOf = (side: Side) => (side === "south" ? street : boundary);
  const defaultHeight = (side: Side) => edgeOf(side).height ?? (side === "south" ? 1.8 : 2.0);

  const gates: SiteGate[] = [];
  for (const g of (val<GateSpec[]>(spec.gates) ?? []) as GateSpec[]) {
    if (!g?.side || g.from === undefined || g.to === undefined) continue;
    const text = `${g.type ?? ""} ${g.style ?? ""}`;
    const sliding = /slid/i.test(g.type ?? "");
    const hingeEnd = g.hinge === "east" || g.hinge === "north" ? "end" : g.hinge ? "start" : undefined;
    gates.push({
      id: g.id ?? `${g.side}_gate`,
      side: g.side,
      box: span(g.side, g.from, g.to),
      height: g.height ?? defaultHeight(g.side),
      type: g.type ?? "swing",
      sliding,
      telescopic: /telescop/i.test(text),
      slats: /slat|teak/i.test(g.style ?? ""),
      park: sliding && g.parks ? span(g.side, g.parks[0], g.parks[1], t) : undefined,
      hinge: !sliding ? hingeEnd ?? "start" : undefined,
      swingIn: g.swing !== "out",
      wicket: g.wicket?.from !== undefined && g.wicket?.to !== undefined ? { a0: g.wicket.from, a1: g.wicket.to } : undefined,
      proposed: g.status === "proposed" || status(spec.gates) === "proposed",
    });
  }
  const piers: SitePier[] = [];
  for (const p of (val<Array<{ id?: string; side?: Side; from?: number; to?: number; height?: number; style?: string }>>(spec.piers) ?? [])) {
    if (!p?.side || p.from === undefined || p.to === undefined) continue;
    piers.push({ id: p.id ?? "pier", box: span(p.side, p.from, p.to), height: p.height ?? defaultHeight(p.side), basalt: /basalt/i.test(p.style ?? "basalt"), proposed: status(spec.piers) === "proposed" });
  }
  const segments = (val<Array<{ side?: Side; from?: number; to?: number; height?: number }>>(spec.segments) ?? []).filter(
    (s) => s?.side && s.from !== undefined && s.to !== undefined && s.height !== undefined,
  );

  // Where the house stands on the boundary, its own wall is the boundary.
  const ground = levelModel(design, "0");
  const occupied = (x: number, y: number) => (ground ? !!design.grid.at(ground.shell, x, y) : false);
  const walls: SiteWall[] = [];
  for (const side of ["south", "north", "west", "east"] as Side[]) {
    const s = strips[side];
    const along = alongX(side);
    const [from, to] = along ? [s[0], s[2]] : [s[1], s[3]];
    const mid = along ? (s[1] + s[3]) / 2 : (s[0] + s[2]) / 2;
    const edge = edgeOf(side);
    const proposed = status(side === "south" ? spec.street : spec.boundary) === "proposed";
    const inRange = (a: number, b: [number, number]) => a > b[0] && a < b[1];
    const heightAt = (a: number) => segments.find((g) => g.side === side && inRange(a, [g.from!, g.to!]))?.height ?? defaultHeight(side);
    const blocked = (a: number) =>
      gates.some((g) => g.side === side && inRange(a, along ? [g.box[0], g.box[2]] : [g.box[1], g.box[3]])) ||
      piers.some((p) => inRange(a, along ? [p.box[0], p.box[2]] : [p.box[1], p.box[3]]) && (along ? Math.abs((p.box[1] + p.box[3]) / 2 - mid) < 0.01 : Math.abs((p.box[0] + p.box[2]) / 2 - mid) < 0.01));
    let start: number | undefined;
    let runHeight = 0;
    const close = (end: number) => {
      if (start !== undefined && end - start > 0.05) {
        const box: Box = along ? [start, s[1], end, s[3]] : [s[0], start, s[2], end];
        walls.push({ box, height: runHeight, side, parts: bands(box, runHeight, edge), screened: edge.screen?.from !== undefined && runHeight > edge.screen.from, proposed });
      }
      start = undefined;
    };
    for (let a = from + RES / 2; a < to; a += RES) {
      const [x, y] = along ? [a, mid] : [mid, a];
      const free = !occupied(x, y) && !blocked(a);
      const h = heightAt(a);
      if (start !== undefined && (!free || h !== runHeight)) close(a - RES / 2);
      if (free && start === undefined) {
        start = a - RES / 2;
        runHeight = h;
      }
    }
    close(to);
  }
  return { walls, piers, gates };
}
