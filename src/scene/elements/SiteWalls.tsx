// The street wall, boundary walls, piers and gates from the overview's `site_walls` (geometry in
// src/geometry/siteWalls.ts). Drawn at street level in the site group:
// - walls in bands: dark basalt base, off-white render, and an open slat screen in a bronze frame;
// - piers: basalt (or render), possibly taller than the wall;
// - gates shown closed: a bronze frame with teak-tone slats or a solid bronze leaf, two staggered
//   leaves for a telescopic slider, and the outline of a walk-in door where the spec has one.
import { useEffect, useMemo } from "react";
import type { Side } from "../../spec/design";
import { siteWalls } from "../../geometry/siteWalls";
import { useDesign } from "../../spec/DesignContext";
import { type Box } from "../../spec/read";
import { mergeSolids, type Solid } from "../boxes";
import type { Materials } from "../style";

const alongX = (side: Side) => side === "south" || side === "north";

/** A thin piece centred in a strip along its edge, from a0 to a1 (along the edge). */
function piece(side: Side, strip: Box, a0: number, a1: number, z0: number, z1: number, depth: number, offset = 0): Solid {
  const along = alongX(side);
  const mid = (along ? (strip[1] + strip[3]) / 2 : (strip[0] + strip[2]) / 2) + offset;
  return { box: along ? [a0, mid - depth / 2, a1, mid + depth / 2] : [mid - depth / 2, a0, mid + depth / 2, a1], z0, z1 };
}

/** Vertical slats with a bronze frame between z0 and z1 over a stretch of the edge. */
function slats(side: Side, strip: Box, a0: number, a1: number, z0: number, z1: number, teak: Solid[], bronze: Solid[], offset = 0) {
  bronze.push(piece(side, strip, a0, a1, z1 - 0.05, z1, 0.07, offset));
  bronze.push(piece(side, strip, a0, a0 + 0.05, z0, z1, 0.07, offset), piece(side, strip, a1 - 0.05, a1, z0, z1, 0.07, offset));
  for (let a = a0 + 0.08; a < a1 - 0.08; a += 0.1) teak.push(piece(side, strip, a, a + 0.05, z0, z1 - 0.05, 0.04, offset));
}

export function SiteWalls({ mats, review }: { mats: Materials; review: boolean }) {
  const design = useDesign();
  const geo = useMemo(() => {
    const { walls, piers, gates } = siteWalls(design);
    const render: Solid[] = [], basalt: Solid[] = [], teak: Solid[] = [], bronze: Solid[] = [], proposed: Solid[] = [];
    for (const w of walls) {
      const [a0, a1] = alongX(w.side) ? [w.box[0], w.box[2]] : [w.box[1], w.box[3]];
      for (const p of w.parts) {
        if (p.band === "basalt") basalt.push({ box: p.box, z0: p.z0, z1: p.z1 });
        else if (p.band === "render") render.push({ box: p.box, z0: p.z0, z1: p.z1 });
        else slats(w.side, w.box, a0, a1, p.z0, p.z1, teak, bronze);
      }
      if (w.proposed) proposed.push({ box: w.box, z0: 0, z1: w.height });
    }
    for (const p of piers) {
      (p.basalt ? basalt : render).push({ box: p.box, z0: 0, z1: p.height });
      if (p.proposed) proposed.push({ box: p.box, z0: 0, z1: p.height });
    }
    for (const g of gates) {
      const [a0, a1] = alongX(g.side) ? [g.box[0], g.box[2]] : [g.box[1], g.box[3]];
      const leaves = g.telescopic ? [[a0, (a0 + a1) / 2 + 0.05, -0.04], [(a0 + a1) / 2 - 0.05, a1, 0.04]] : [[a0, a1, 0]];
      for (const [l0, l1, off] of leaves) {
        bronze.push(piece(g.side, g.box, l0, l1, 0.04, 0.1, 0.06, off));
        if (g.slats) slats(g.side, g.box, l0, l1, 0.1, g.height, teak, bronze, off);
        else {
          bronze.push(piece(g.side, g.box, l0, l1, 0.1, g.height, 0.03, off));
          bronze.push(piece(g.side, g.box, l0, l1, g.height - 0.06, g.height, 0.07, off));
        }
      }
      if (g.wicket) {
        // the walk-in door's frame inside the leaf
        const top = Math.min(2.05, g.height - 0.1);
        bronze.push(piece(g.side, g.box, g.wicket.a0, g.wicket.a0 + 0.05, 0.04, top, 0.09));
        bronze.push(piece(g.side, g.box, g.wicket.a1 - 0.05, g.wicket.a1, 0.04, top, 0.09));
        bronze.push(piece(g.side, g.box, g.wicket.a0, g.wicket.a1, top - 0.05, top, 0.09));
      }
      if (g.proposed) proposed.push({ box: g.box, z0: 0, z1: g.height });
    }
    return { render: mergeSolids(render), basalt: mergeSolids(basalt), teak: mergeSolids(teak), bronze: mergeSolids(bronze), proposed: mergeSolids(proposed) };
  }, [design]);
  useEffect(() => () => Object.values(geo).forEach((g) => g?.dispose()), [geo]);
  return (
    <group name="site-walls">
      {geo.render && <mesh geometry={geo.render} material={mats.render} castShadow receiveShadow />}
      {geo.basalt && <mesh geometry={geo.basalt} material={mats.basalt} castShadow receiveShadow />}
      {geo.teak && <mesh geometry={geo.teak} material={mats.teak} castShadow receiveShadow />}
      {geo.bronze && <mesh geometry={geo.bronze} material={mats.bronze} castShadow receiveShadow />}
      {review && geo.proposed && <mesh geometry={geo.proposed} material={mats.review} renderOrder={10} />}
    </group>
  );
}
