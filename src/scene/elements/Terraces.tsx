// A level's open-air terraces from the spec: balconies (the floor file's `balconies` entries
// with x/y ranges), the BBQ lounge with its pergola, columns and counter, solid kid-safe
// guards wherever a terrace edge meets open air, an outdoor stair up to the roof, and the
// at-grade parking surface on the ground level. Heights in the spec are above the street;
// the level group sits at its own elevation, so everything is drawn relative to it.
import { useEffect, useMemo } from "react";
import type * as THREE from "three";
import type { LevelModel } from "../../geometry/levelModel";
import { RES } from "../../geometry/raster";
import { type Side, xyBox } from "../../spec/design";
import { useDesign } from "../../spec/DesignContext";
import { type Box, elevation, val } from "../../spec/read";
import { mergeSolids, mergeSolidsTopSplit, type Solid } from "../boxes";
import type { Materials } from "../style";
import { flightGeometry, openSide } from "./StraightStair";

const LOUNGE = "bbq_lounge";
const GUARD_T = 0.12;

interface Section {
  [key: string]: unknown;
}

/** Runs along a box's four edges where the point just outside is not covered. */
function openEdges(box: Box, covered: (x: number, y: number) => boolean): Array<{ axis: "x" | "y"; line: number; a0: number; a1: number; out: 1 | -1 }> {
  const edges: Array<{ axis: "x" | "y"; line: number; out: 1 | -1 }> = [
    { axis: "x", line: box[1], out: -1 }, { axis: "x", line: box[3], out: 1 },
    { axis: "y", line: box[0], out: -1 }, { axis: "y", line: box[2], out: 1 },
  ];
  const runs: ReturnType<typeof openEdges> = [];
  for (const e of edges) {
    const [from, to] = e.axis === "x" ? [box[0], box[2]] : [box[1], box[3]];
    let start: number | undefined;
    for (let a = from + RES / 2; a < to; a += RES) {
      const p = e.line + e.out * 0.03;
      const open = !(e.axis === "x" ? covered(a, p) : covered(p, a));
      if (open && start === undefined) start = a - RES / 2;
      const last = a + RES >= to;
      if ((!open || last) && start !== undefined) {
        const end = open ? to : a - RES / 2;
        if (end - start > 0.1) runs.push({ ...e, a0: start, a1: end });
        start = undefined;
      }
    }
  }
  return runs;
}

export function Terraces({ model, mats, review }: { model: LevelModel; mats: Materials; review: boolean }) {
  const design = useDesign();
  const geo = useMemo(() => {
    const { grid: g, structure } = design;
    const level = model.level as typeof model.level & { balconies?: Section; bbq_lounge?: Section };
    const slab: Solid[] = [], guards: Solid[] = [], posts: Solid[] = [], teak: Solid[] = [], stone: Solid[] = [], dark: Solid[] = [], paving: Solid[] = [];
    const proposed: Solid[] = [];
    let stair: THREE.BufferGeometry | null = null;
    let treads: Solid[] = [];

    // Guards along the open edges of a void (a gallery over a double-height room), on the floor side.
    const voidBox = model.rooms.find((r) => r.kind === "void")?.box;
    const galleryH = val<{ height?: number }>((model.level as Record<string, any>).gallery_guard)?.height ?? 1.1;
    if (voidBox) {
      for (const gl of model.guards) {
        const [lo, hi] = gl.axis === "x" ? [voidBox[1], voidBox[3]] : [voidBox[0], voidBox[2]];
        const outside = Math.abs(gl.line - lo) < 0.01 ? [gl.line - GUARD_T, gl.line] : Math.abs(gl.line - hi) < 0.01 ? [gl.line, gl.line + GUARD_T] : undefined;
        if (!outside) continue;
        guards.push({ box: gl.axis === "x" ? [gl.a0, outside[0], gl.a1, outside[1]] : [outside[0], gl.a0, outside[1], gl.a1], z0: 0, z1: galleryH });
      }
    }

    // Ground level: the at-grade parking surface, at street level.
    if (model.key === "0") for (const b of design.parking) paving.push({ box: b, z0: -model.elev, z1: -model.elev + 0.02 });

    const balconies = Object.values(level.balconies ?? {}).map(xyBox).filter((b): b is Box => !!b);
    const lounge = model.rooms.find((r) => r.id === LOUNGE)?.box;
    const terraces = [...balconies, ...(lounge ? [lounge] : [])];
    if (terraces.length) {
      for (const b of balconies) slab.push({ box: b, z0: -structure.slab, z1: 0 });
      const cover = g.union(model.shell, ...terraces.map((b) => g.box(b)));
      const covered = (x: number, y: number) => !!g.at(cover, x, y);
      const guardH = val<number>(level.balconies?.guard_height as any) ?? 1.3;
      for (const t of terraces) {
        const h = t === lounge ? val<number>(level.bbq_lounge?.guard_height as any) ?? guardH : guardH;
        for (const e of openEdges(t, covered)) {
          const inner = e.line - e.out * GUARD_T;
          const [l0, l1] = [Math.min(e.line, inner), Math.max(e.line, inner)];
          guards.push({ box: e.axis === "x" ? [e.a0, l0, e.a1, l1] : [l0, e.a0, l1, e.a1], z0: 0, z1: h });
        }
      }
    }

    if (lounge) {
      const spec = level.bbq_lounge ?? {};
      const ph = val<number>(spec.pergola_height as any) ?? 2.6;
      const cols = val<Box[]>(spec.columns as any) ?? [];
      for (const c of cols) {
        posts.push({ box: c, z0: -model.elev, z1: -structure.slab }); // down to the ground
        posts.push({ box: c, z0: 0, z1: ph }); // and up as pergola posts
        proposed.push({ box: c, z0: -model.elev, z1: ph });
      }
      // pergola: perimeter beams on the open sides, slats across, carried by the house wall
      const [x0, y0, x1, y1] = lounge;
      teak.push({ box: [x0, y0, x1, y0 + 0.16], z0: ph, z1: ph + 0.22 });
      teak.push({ box: [x0, y1 - 0.16, x1, y1], z0: ph, z1: ph + 0.22 });
      teak.push({ box: [x1 - 0.3, y0, x1, y1], z0: ph, z1: ph + 0.22 });
      for (let x = x0 + 0.15; x < x1 - 0.3; x += 0.3) teak.push({ box: [x, y0, x + 0.06, y1], z0: ph + 0.22, z1: ph + 0.34 });
      // the built-in counter with a sink (spec fixture)
      for (const f of level.fixtures ?? []) {
        if (f.type !== "bbq_counter" || !f.from || !f.to) continue;
        const box: Box = [f.from[0], f.from[1], f.to[0], f.to[1]];
        dark.push({ box, z0: 0, z1: 0.86 });
        stone.push({ box: [box[0] - 0.02, box[1], box[2], box[3]], z0: 0.86, z1: 0.9 });
        if ((f as { sink?: boolean }).sink) {
          const cy = (box[1] + box[3]) / 2, cx = (box[0] + box[2]) / 2;
          dark.push({ box: [cx - 0.2, cy - 0.3, cx + 0.2, cy + 0.3], z0: 0.9, z1: 0.905 });
        }
      }
    }

    // An outdoor stair from this level's terrace up to the roof.
    const roof = design.findLevel("roof");
    const roofElev = roof ? elevation(roof) : undefined;
    for (const s of model.level.stairs ?? []) {
      const box = xyBox(s.box);
      const rises = val<Side>(s.rises as any);
      if (!box || !rises || roofElev === undefined) continue;
      const guardAt = openSide(box, rises, model.plan); // the side away from the house wall
      const f = flightGeometry({ box, rises, tread: val<number>(s.tread as any) ?? 0.28, rise: roofElev - model.elev, guardAt, guardH: 1.0 });
      treads = treads.concat(f.treads);
      stair = f.guard;
    }

    return {
      slab: mergeSolidsTopSplit(slab), guards: mergeSolids(guards), posts: mergeSolids(posts), teak: mergeSolids(teak),
      stone: mergeSolids(stone), dark: mergeSolids(dark), paving: mergeSolids(paving), treads: mergeSolids(treads), stairGuard: stair,
      proposed: mergeSolids(proposed),
    };
  }, [design, model]);
  useEffect(() => () => Object.values(geo).forEach((g) => g?.dispose()), [geo]);
  return (
    <group>
      {geo.paving && <mesh geometry={geo.paving} material={mats.sidewalk} receiveShadow />}
      {geo.slab && <mesh geometry={geo.slab} material={[mats.floor, mats.render]} receiveShadow castShadow />}
      {geo.guards && <mesh geometry={geo.guards} material={mats.render} receiveShadow castShadow />}
      {geo.posts && <mesh geometry={geo.posts} material={mats.render} receiveShadow castShadow />}
      {geo.teak && <mesh geometry={geo.teak} material={mats.teak} receiveShadow castShadow />}
      {geo.dark && <mesh geometry={geo.dark} material={mats.basalt} receiveShadow castShadow />}
      {geo.stone && <mesh geometry={geo.stone} material={mats.floor} receiveShadow castShadow />}
      {geo.treads && <mesh geometry={geo.treads} material={mats.floor} receiveShadow castShadow />}
      {geo.stairGuard && <mesh geometry={geo.stairGuard} material={mats.render} receiveShadow castShadow />}
      {review && geo.proposed && <mesh geometry={geo.proposed} material={mats.review} renderOrder={10} />}
    </group>
  );
}
