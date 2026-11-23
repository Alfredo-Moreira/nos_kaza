// Roof: slab, parapet, stair-top room with its two doors, and the service kit laid out
// by geometry/roofLayout.ts (indicative positions, tinted in Review mode).
import { useMemo } from "react";
import type { RoofModel } from "../../geometry/levelModel";
import { PANEL, roofLayout } from "../../geometry/roofLayout";
import { type Box, structure } from "../../spec/read";
import { mergeSolids, type Solid } from "../boxes";
import type { Materials } from "../style";

export function RoofKit({ roof, mats, review }: { roof: RoofModel; mats: Materials; review: boolean }) {
  const geo = useMemo(() => {
    const layout = roofLayout(roof);
    const stair = roof.stair;
    const wall = structure.exterior;
    const lift = PANEL.raise + (PANEL.d * Math.sin(PANEL.tilt)) / 2;
    const frames: Solid[] = layout.panels.map((p) => ({ box: [p.box[0] + 0.05, p.box[1] + 0.05, p.box[2] - 0.05, p.box[1] + 0.15], z0: 0, z1: PANEL.raise }));
    const louvres: Solid[] = [];
    const enc = layout.enclosure;
    if (enc) for (let y = enc[1]; y < enc[3]; y += 0.16) louvres.push({ box: [enc[0], y, enc[0] + 0.04, y + 0.1], z0: 0, z1: 1.8 });
    const kit: Solid[] = layout.ac.map((box) => ({ box, z0: 0, z1: 0.75 }));
    if (stair) {
      kit.push({ box: [stair[0] - wall, stair[1] - wall, stair[2] + wall, stair[3] + wall], z0: roof.stairH, z1: roof.stairH + structure.slab });
      for (const m of layout.masts) kit.push({ box: [m.x - 0.03, m.y - 0.03, m.x + 0.03, m.y + 0.03], z0: roof.stairH + structure.slab, z1: roof.stairH + structure.slab + 1.0 });
    }
    const indicative: Solid[] = [...layout.solarZones, ...(layout.kitZone ? [layout.kitZone] : [])].map((box) => ({ box, z0: 0, z1: 0.05 }));
    return {
      slab: mergeSolids(roof.slab.map((box) => ({ box, z0: -structure.slab, z1: 0 }))),
      parapet: mergeSolids(roof.parapet.map((box) => ({ box, z0: 0, z1: roof.parapetH }))),
      stairWalls: mergeSolids(roof.stairWalls),
      doors: mergeSolids(roof.doors.map((o) => {
        const c = o.line + (o.outward * o.thick) / 2;
        const box: Box = o.axis === "x" ? [o.a0, c - 0.025, o.a1, c + 0.025] : [c - 0.025, o.a0, c + 0.025, o.a1];
        return { box, z0: 0, z1: o.head };
      })),
      panels: layout.panels.map((p) => ({ x: p.cx, y: p.cy, z: lift })),
      frames: mergeSolids([...frames, ...louvres]),
      kit: mergeSolids(kit),
      indicative: mergeSolids(indicative),
      tanks: layout.tanks,
      masts: stair ? layout.masts.map((m) => ({ ...m, z: roof.stairH + structure.slab + 1.0 })) : [],
    };
  }, [roof]);

  return (
    <group>
      {geo.slab && <mesh geometry={geo.slab} material={mats.floor} receiveShadow castShadow />}
      {geo.parapet && <mesh geometry={geo.parapet} material={mats.render} castShadow receiveShadow />}
      {geo.stairWalls && <mesh geometry={geo.stairWalls} material={mats.render} castShadow receiveShadow />}
      {geo.doors && <mesh geometry={geo.doors} material={mats.bronze} castShadow />}
      {geo.kit && <mesh geometry={geo.kit} material={mats.steel} castShadow receiveShadow />}
      {geo.frames && <mesh geometry={geo.frames} material={mats.bronze} castShadow />}
      {geo.panels.map((p, i) => (
        <mesh key={i} position={[p.x, p.z, -p.y]} rotation={[PANEL.tilt, 0, 0]} material={mats.solar} castShadow receiveShadow>
          <boxGeometry args={[PANEL.w, 0.04, PANEL.d]} />
        </mesh>
      ))}
      {geo.tanks.map((t, i) => (
        <mesh key={i} position={[t.x, t.h / 2, -t.y]} material={mats.interior} castShadow receiveShadow>
          <cylinderGeometry args={[t.r, t.r, t.h, 24]} />
        </mesh>
      ))}
      {geo.masts.map((m, i) => (
        <mesh key={i} position={[m.x, m.z, -m.y]} rotation={[-Math.PI / 3, 0, 0]} material={mats.interior} castShadow>
          <cylinderGeometry args={[0.28, 0.28, 0.04, 24]} />
        </mesh>
      ))}
      {review && geo.indicative && <mesh geometry={geo.indicative} material={mats.review} renderOrder={10} />}
    </group>
  );
}
