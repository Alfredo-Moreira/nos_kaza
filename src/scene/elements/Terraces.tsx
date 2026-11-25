// A level's open-air terraces from the spec: balconies (the floor file's `balconies` entries
// with x/y ranges), the BBQ lounge with its pergola, columns and counter, solid kid-safe
// guards wherever a terrace edge meets open air, an outdoor stair up to the roof, and the
// at-grade parking surface on the ground level. Heights in the spec are above the street;
// the level group sits at its own elevation, so everything is drawn relative to it.
import { useEffect, useMemo } from "react";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { levelOverhangs, levelScreens, type LevelModel } from "../../geometry/levelModel";
import { RES } from "../../geometry/raster";
import { type Side, xyBox } from "../../spec/design";
import { useDesign } from "../../spec/DesignContext";
import { type Box, elevation, val } from "../../spec/read";
import { mergeSolids, mergeSolidsTopSplit, type Solid } from "../boxes";
import type { Materials } from "../style";
import { flightGeometry, openSide } from "./StraightStair";
import { emptyParts, planting } from "../foliage";
import { mergeAll } from "./Outdoor";
import { canopyPanels, PANEL } from "../../geometry/roofLayout";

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
    const proposed: Solid[] = [], concrete: Solid[] = [], water: Solid[] = [], grating: Solid[] = [], soil: Solid[] = [];
    const plants = emptyParts();
    const solar: THREE.BufferGeometry[] = [];
    const guardGeos: THREE.BufferGeometry[] = [];
    let treads: Solid[] = [];

    // Guards along the open edges of a void (a gallery over a double-height room), on the floor side.
    const voidBoxes = model.rooms.filter((r) => r.kind === "void" && r.box).map((r) => r.box!);
    const galleryH = val<{ height?: number }>((model.level as Record<string, any>).gallery_guard)?.height ?? 1.1;
    for (const gl of model.guards) {
      // put each guard on the floor side of the void edge it belongs to
      const vb = voidBoxes.find((b) => {
        const [lo, hi] = gl.axis === "x" ? [b[1], b[3]] : [b[0], b[2]];
        const [s0, s1] = gl.axis === "x" ? [b[0], b[2]] : [b[1], b[3]];
        return (Math.abs(gl.line - lo) < 0.01 || Math.abs(gl.line - hi) < 0.01) && gl.a0 >= s0 - 0.01 && gl.a1 <= s1 + 0.01;
      });
      if (!vb) continue;
      const lo = gl.axis === "x" ? vb[1] : vb[0];
      const outside = Math.abs(gl.line - lo) < 0.01 ? [gl.line - GUARD_T, gl.line] : [gl.line, gl.line + GUARD_T];
      guards.push({ box: gl.axis === "x" ? [gl.a0, outside[0], gl.a1, outside[1]] : [outside[0], gl.a0, outside[1], gl.a1], z0: 0, z1: galleryH });
    }

    // A buried tank below this level's slab (design-2's cistern under the pump room and WC).
    const tank = val<{ box?: Box; depth?: number }>((model.level as Record<string, any>).cistern?.tank);
    if (tank?.box && tank.depth) {
      const [x0, y0, x1, y1] = tank.box, w = 0.2;
      const top = -structure.slab, bottom = top - tank.depth - 0.3;
      concrete.push({ box: [x0, y0, x1, y1], z0: bottom - w, z1: bottom });
      for (const b of [[x0, y0, x1, y0 + w], [x0, y1 - w, x1, y1], [x0, y0, x0 + w, y1], [x1 - w, y0, x1, y1]] as Box[]) concrete.push({ box: b, z0: bottom, z1: top });
      water.push({ box: [x0 + w, y0 + w, x1 - w, y1 - w], z0: bottom, z1: bottom + tank.depth });
      proposed.push({ box: tank.box, z0: bottom - w, z1: top });
    }

    // A light well outside rooms below grade: retaining walls, floor, and a walkable grating at street level.
    const well = xyBox((model.level as Record<string, any>).light_well?.area);
    if (well) {
      const [x0, y0, x1, y1] = well, w = 0.2;
      const street = -model.elev; // street level, relative to this floor
      concrete.push({ box: [x0, y0 - w, x1 + w, y0], z0: -structure.slab, z1: street });
      concrete.push({ box: [x1, y0, x1 + w, y1], z0: -structure.slab, z1: street });
      concrete.push({ box: [x0, y0, x1, y1], z0: -structure.slab, z1: 0 });
      for (let x = x0 + 0.04; x < x1 - 0.02; x += 0.08) grating.push({ box: [x, y0, x + 0.025, y1], z0: street - 0.03, z1: street + 0.02 });
      grating.push({ box: [x0, y0, x1, y0 + 0.05], z0: street - 0.05, z1: street + 0.02 });
      grating.push({ box: [x0, y1 - 0.05, x1, y1], z0: street - 0.05, z1: street + 0.02 });
      proposed.push({ box: well, z0: 0, z1: street });
    }

    // Ground level: the at-grade parking surface at street level, and its pergola and columns.
    if (model.key === "0") {
      for (const b of design.parking) paving.push({ box: b, z0: -model.elev, z1: -model.elev + 0.02 });
      const parking = (design.house.overview.parking ?? {}) as Record<string, any>;
      const pergola = val<{ box?: Box; height?: number }>(parking.pergola);
      if (pergola?.box) {
        const [x0, y0, x1, y1] = pergola.box, h = (pergola.height ?? 2.6) - model.elev, p = 0.12;
        // posts on the open corners (the house wall carries the back and the left)
        for (const [px, py] of [[x1 - p, y0], [x1 - p, y1 - p], [x0, y0]] as Array<[number, number]>) {
          teak.push({ box: [px, py, px + p, py + p], z0: -model.elev, z1: h });
        }
        teak.push({ box: [x0, y0, x1, y0 + 0.14], z0: h, z1: h + 0.2 });
        teak.push({ box: [x1 - 0.14, y0, x1, y1], z0: h, z1: h + 0.2 });
        for (let x = x0 + 0.1; x < x1 - 0.15; x += 0.18) teak.push({ box: [x, y0, x + 0.05, y1], z0: h + 0.2, z1: h + 0.3 });
      }
      const upper = design.house.levels.find((l) => l.level === 1);
      const upperElev = upper ? elevation(upper) : undefined;
      for (const c of val<Box[]>(parking.columns) ?? []) {
        posts.push({ box: c, z0: -model.elev, z1: (upperElev ?? model.elev + 3.2) - model.elev - structure.slab });
        proposed.push({ box: c, z0: -model.elev, z1: 0.1 });
      }
    }

    // roof overhangs at this floor's height (a loggia's ceiling): slab only, no guard of their own
    const roofSlab: Solid[] = levelOverhangs(model.level).map((box) => ({ box, z0: -structure.slab, z1: 0 }));
    const balconies = Object.values(level.balconies ?? {}).map(xyBox).filter((b): b is Box => !!b);
    const lounge = model.rooms.find((r) => r.id === LOUNGE)?.box;
    // open-air rooms the spec marks `outdoor: true` (a roof terrace, an outdoor stair landing) are
    // terraces too wherever their floor is a real drop above the ground (CTE art. 131: 0.50 m)
    const openAir = model.elev >= 0.5 ? model.rooms.filter((r) => r.openAir && r.box).map((r) => r.box!) : [];
    const terraces = [...balconies, ...(lounge ? [lounge] : []), ...openAir];
    if (terraces.length) {
      for (const b of balconies) slab.push({ box: b, z0: -structure.slab, z1: 0 });
      const cover = g.union(model.shell, ...terraces.map((b) => g.box(b)));
      const covered = (x: number, y: number) => !!g.at(cover, x, y);
      const guardH = val<number>(level.balconies?.guard_height as any) ?? 1.3;
      // planter boxes on the balconies (house side, away from the guards), on greywater drip
      for (const [i, pb] of (val<Box[]>(level.balconies?.planters as any) ?? []).entries()) {
        teak.push({ box: pb, z0: 0, z1: 0.45 });
        const s: Box = [pb[0] + 0.04, pb[1] + 0.04, pb[2] - 0.04, pb[3] - 0.04];
        soil.push({ box: s, z0: 0.39, z1: 0.43 });
        planting(s, 0.42, 900 + i, 0.5, 0.5, plants);
      }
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
      // posts run down to the ground, unless the spec stands them on the slab (a roof-terrace lounge)
      const toGround = val<boolean>(spec.columns_to_ground as any) !== false;
      for (const c of cols) {
        if (toGround) posts.push({ box: c, z0: -model.elev, z1: -structure.slab }); // down to the ground
        posts.push({ box: c, z0: 0, z1: ph }); // and up as pergola posts
        proposed.push({ box: c, z0: toGround ? -model.elev : 0, z1: ph });
      }
      // pergola: perimeter beams on the open sides, slats across, carried by the house wall
      const [x0, y0, x1, y1] = lounge;
      // posts on the west edge too mean no house wall carries that side: it gets its own beam
      if (cols.some((c) => c[0] <= x0 + 0.01)) teak.push({ box: [x0, y0, x0 + 0.3, y1], z0: ph, z1: ph + 0.22 });
      // the strip over an outdoor stair to the roof stays open (no slats or panels over people's heads)
      const roofStairs = (model.level.stairs ?? []).map((s) => (val(s.goes_to_level as any) === undefined ? xyBox(s.box) : undefined)).filter((b): b is Box => !!b);
      const slatsFrom = Math.max(x0 + 0.15, ...roofStairs.filter((b) => b[0] <= x0 + 0.01).map((b) => b[2] + 0.05));
      teak.push({ box: [x0, y0, x1, y0 + 0.16], z0: ph, z1: ph + 0.22 });
      teak.push({ box: [x0, y1 - 0.16, x1, y1], z0: ph, z1: ph + 0.22 });
      teak.push({ box: [x1 - 0.3, y0, x1, y1], z0: ph, z1: ph + 0.22 });
      for (let x = slatsFrom; x < x1 - 0.3; x += 0.3) teak.push({ box: [x, y0, x + 0.06, y1], z0: ph + 0.22, z1: ph + 0.34 });
      // a solar pergola: the roof spec lays panels on top of the slats
      for (const [x, y] of canopyPanels(design.findLevel("roof") as Record<string, any> | undefined)) {
        // one box per panel with 0..1 UVs, so the cell texture maps once per panel (as on the roof)
        const pg = new THREE.BoxGeometry(PANEL.w, 0.04, PANEL.d);
        pg.translate(x + PANEL.w / 2, ph + 0.36, -(y + PANEL.d / 2));
        solar.push(pg.toNonIndexed());
        pg.dispose();
      }
      // the built-in counter with a sink (spec fixture)
      for (const f of level.fixtures ?? []) {
        if (f.type === "bbq_cupboard" && f.from && f.to) {
          teak.push({ box: [f.from[0], f.from[1], f.to[0], f.to[1]], z0: 0, z1: 1.0 }); // weatherproof cupboard
          continue;
        }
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

    // Outdoor stairs from this level: to the level the spec names, or else up to the roof.
    const roof = design.findLevel("roof");
    // solid screens (a sunken garden's retaining wall, a fin) count as walls when finding a stair's open side
    const solid: Box[] = levelScreens(model.level).filter((s) => s.kind !== "slats").map((s) => {
      const [c0, c1] = [s.line - s.depth / 2, s.line + s.depth / 2];
      return s.axis === "x" ? [s.a0, c0, s.a1, c1] : [c0, s.a0, c1, s.a1];
    });
    for (const s of model.level.stairs ?? []) {
      const box = xyBox(s.box);
      const rises = val<Side>(s.rises as any);
      const to = val<number>(s.goes_to_level as any);
      const target = to !== undefined ? design.findLevel(to) : roof;
      const targetElev = target ? elevation(target) : undefined;
      if (!box || !rises || targetElev === undefined) continue;
      const guardAt = openSide(box, rises, [...model.plan, ...solid]); // the side away from the house wall
      const f = flightGeometry({ box, rises, tread: val<number>(s.tread as any) ?? 0.28, rise: targetElev - model.elev, guardAt, guardH: 1.0 });
      treads = treads.concat(f.treads);
      if (f.guard) guardGeos.push(f.guard);
    }

    return {
      slab: mergeSolidsTopSplit(slab), roofSlab: mergeSolidsTopSplit(roofSlab), guards: mergeSolids(guards), posts: mergeSolids(posts), teak: mergeSolids(teak),
      stone: mergeSolids(stone), dark: mergeSolids(dark), paving: mergeSolids(paving), treads: mergeSolids(treads), stairGuard: guardGeos.length ? mergeGeometries(guardGeos.map((g) => (g.index ? g.toNonIndexed() : g)), false) : null,
      proposed: mergeSolids(proposed), concrete: mergeSolids(concrete), water: mergeSolids(water), grating: mergeSolids(grating),
      soil: mergeSolids(soil), solar: solar.length ? mergeGeometries(solar, false) : null, bark: mergeAll(plants.bark), stem: mergeAll(plants.stem), leaves: mergeAll(plants.leaves), core: mergeAll(plants.core),
    };
  }, [design, model]);
  useEffect(() => () => Object.values(geo).forEach((g) => g?.dispose()), [geo]);
  return (
    <group>
      {geo.paving && <mesh geometry={geo.paving} material={mats.sidewalk} receiveShadow />}
      {geo.slab && <mesh geometry={geo.slab} material={[mats.floor, mats.render]} receiveShadow castShadow />}
      {geo.roofSlab && <mesh geometry={geo.roofSlab} material={[mats.membrane, mats.render]} receiveShadow castShadow />}
      {geo.guards && <mesh geometry={geo.guards} material={mats.render} receiveShadow castShadow />}
      {geo.posts && <mesh geometry={geo.posts} material={mats.render} receiveShadow castShadow />}
      {geo.teak && <mesh geometry={geo.teak} material={mats.teak} receiveShadow castShadow />}
      {geo.dark && <mesh geometry={geo.dark} material={mats.basalt} receiveShadow castShadow />}
      {geo.stone && <mesh geometry={geo.stone} material={mats.floor} receiveShadow castShadow />}
      {geo.treads && <mesh geometry={geo.treads} material={mats.floor} receiveShadow castShadow />}
      {geo.stairGuard && <mesh geometry={geo.stairGuard} material={mats.render} receiveShadow castShadow />}
      {geo.concrete && <mesh geometry={geo.concrete} material={mats.concrete} receiveShadow castShadow />}
      {geo.water && <mesh geometry={geo.water} material={mats.water} />}
      {geo.grating && <mesh geometry={geo.grating} material={mats.steel} receiveShadow castShadow />}
      {geo.soil && <mesh geometry={geo.soil} material={mats.soil} receiveShadow />}
      {geo.solar && <mesh geometry={geo.solar} material={mats.solar} castShadow receiveShadow />}
      {geo.bark && <mesh geometry={geo.bark} material={mats.bark} castShadow receiveShadow />}
      {geo.stem && <mesh geometry={geo.stem} material={mats.stem} castShadow receiveShadow />}
      {geo.core && <mesh geometry={geo.core} material={mats.foliage} castShadow receiveShadow />}
      {geo.leaves && <mesh geometry={geo.leaves} material={mats.leaf} customDepthMaterial={mats.leafDepth} castShadow receiveShadow />}
      {review && geo.proposed && <mesh geometry={geo.proposed} material={mats.review} renderOrder={10} />}
    </group>
  );
}
