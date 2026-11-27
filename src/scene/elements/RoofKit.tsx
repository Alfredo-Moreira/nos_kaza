// Roof: slab (white reflective membrane, spec insulation), parapet, stair-top room with its
// two lockable service doors, and the service kit laid out by geometry/roofLayout.ts
// (indicative positions, tinted in Review mode): solar panels on aluminium legs, ribbed
// water tanks, AC outdoor units, the louvre enclosure and the Starlink dishes on short masts.
import { useEffect, useMemo } from "react";
import * as THREE from "three";
import type { RoofModel } from "../../geometry/levelModel";
import { PANEL, roofLayout } from "../../geometry/roofLayout";
import { useDesign } from "../../spec/DesignContext";
import { val } from "../../spec/read";
import { mergeSolids, mergeSolidsTopSplit, metreUVs, type Solid } from "../boxes";
import { type Materials, visual } from "../style";
import { mergeAll } from "./Outdoor";

/** A vertical poly tank: ribbed sides, a domed shoulder and a screw lid. */
function tank(x: number, y: number, r: number, h: number) {
  const pts: THREE.Vector2[] = [new THREE.Vector2(0, 0), new THREE.Vector2(r * 0.97, 0), new THREE.Vector2(r, 0.04)];
  const ribs = Math.max(3, Math.round((h - 0.3) / 0.22));
  for (let k = 1; k <= ribs; k++) {
    const z = 0.04 + ((h - 0.34) * k) / ribs;
    pts.push(new THREE.Vector2(r, z - 0.05), new THREE.Vector2(r * 1.025, z - 0.025), new THREE.Vector2(r, z));
  }
  pts.push(new THREE.Vector2(r * 0.96, h - 0.2), new THREE.Vector2(r * 0.8, h - 0.08), new THREE.Vector2(r * 0.42, h - 0.02), new THREE.Vector2(r * 0.25, h), new THREE.Vector2(r * 0.25, h + 0.06), new THREE.Vector2(0, h + 0.07));
  const g = new THREE.LatheGeometry(pts, 28);
  g.translate(x, 0, -y);
  return metreUVs(g);
}

export function RoofKit({ roof, mats, review }: { roof: RoofModel; mats: Materials; review: boolean }) {
  const design = useDesign();
  const geo = useMemo(() => {
    const { structure } = design;
    const layout = roofLayout(design, roof);
    const stair = roof.stair;
    const wall = structure.exterior;
    const sin = Math.sin(PANEL.tilt), cos = Math.cos(PANEL.tilt);
    const lift = PANEL.raise + (PANEL.d * sin) / 2;

    // solar: one merged mesh of panels (cells mapped over each panel's face), aluminium frames and legs
    const panels: THREE.BufferGeometry[] = [], alu: THREE.BufferGeometry[] = [];
    const legs: Solid[] = [];
    const tilt = new THREE.Matrix4().makeRotationX(PANEL.tilt);
    for (const p of layout.panels) {
      const place = new THREE.Matrix4().makeTranslation(p.cx, lift, -p.cy).multiply(tilt);
      const face = new THREE.BoxGeometry(PANEL.w - 0.03, 0.035, PANEL.d - 0.03);
      panels.push(face.applyMatrix4(place));
      for (const [w, d, x, z] of [[PANEL.w, 0.03, 0, PANEL.d / 2 - 0.015], [PANEL.w, 0.03, 0, -PANEL.d / 2 + 0.015], [0.03, PANEL.d, PANEL.w / 2 - 0.015, 0], [0.03, PANEL.d, -PANEL.w / 2 + 0.015, 0]]) {
        const rim = new THREE.BoxGeometry(w, 0.045, d);
        rim.translate(x, -0.002, z);
        alu.push(metreUVs(rim.applyMatrix4(place)));
      }
      // legs: low at the front (spec south edge), tall at the back
      const yf = p.box[1] + 0.12, yb = p.box[3] - 0.12, top = (y: number) => PANEL.raise + ((y - p.box[1]) / (PANEL.d * cos)) * PANEL.d * sin - 0.03;
      for (const x of [p.box[0] + 0.15, p.box[2] - 0.19]) {
        legs.push({ box: [x, yf, x + 0.04, yf + 0.04], z0: 0, z1: top(yf) });
        legs.push({ box: [x, yb - 0.04, x + 0.04, yb], z0: 0, z1: top(yb) });
        legs.push({ box: [x - 0.02, yf - 0.03, x + 0.06, yb + 0.03], z0: 0, z1: 0.04 }); // base rail
      }
    }
    const louvres: Solid[] = [];
    const enc = layout.enclosure;
    if (enc) {
      for (let y = enc[1]; y < enc[3]; y += 0.16) louvres.push({ box: [enc[0], y, enc[0] + 0.04, y + 0.1], z0: 0.05, z1: 1.8 });
      louvres.push({ box: [enc[0] - 0.01, enc[1], enc[0] + 0.05, enc[3]], z0: 1.8, z1: 1.86 }, { box: [enc[0] - 0.01, enc[1], enc[0] + 0.05, enc[3]], z0: 0, z1: 0.05 });
    }

    // AC outdoor units: a white casing, the fan face toward the stair-top room, on feet
    const acBody: Solid[] = [], acFaces: THREE.BufferGeometry[] = [];
    for (const box of layout.ac) {
      acBody.push({ box: [box[0], box[1], box[2], box[3]], z0: 0.1, z1: 0.75 });
      legs.push({ box: [box[0] + 0.03, box[1] + 0.05, box[2] - 0.03, box[1] + 0.1], z0: 0, z1: 0.1 }, { box: [box[0] + 0.03, box[3] - 0.1, box[2] - 0.03, box[3] - 0.05], z0: 0, z1: 0.1 });
      const f = new THREE.PlaneGeometry(box[3] - box[1] - 0.02, 0.63);
      f.rotateY(-Math.PI / 2);
      f.translate(box[0] - 0.003, 0.425, -(box[1] + box[3]) / 2);
      acFaces.push(f);
    }

    // the stair-top room: its roof slab, the service doors (closed, dark bronze, lever) and the Starlink masts
    const roomTop: Solid[] = [], doorLeaves: Solid[] = [], hardware: Solid[] = [];
    const dishes: THREE.BufferGeometry[] = [];
    if (stair) {
      roomTop.push({ box: [stair[0] - wall, stair[1] - wall, stair[2] + wall, stair[3] + wall], z0: roof.stairH, z1: roof.stairH + structure.slab });
      const top = roof.stairH + structure.slab;
      for (const m of layout.masts) {
        hardware.push({ box: [m.x - 0.025, m.y - 0.025, m.x + 0.025, m.y + 0.025], z0: top, z1: top + 0.9 });
        hardware.push({ box: [m.x - 0.12, m.y - 0.12, m.x + 0.12, m.y + 0.12], z0: top, z1: top + 0.02 });
        // a rectangular dish, tilted up toward the sky
        const d = new THREE.BoxGeometry(0.51, 0.035, 0.3);
        d.rotateX(-Math.PI / 3.2);
        d.translate(m.x, top + 0.98, -m.y);
        dishes.push(metreUVs(d));
      }
    }
    // a roof with no stair-top room may still give its Starlink masts a height (`starlink.mast_height`):
    // they then stand on the flat roof itself
    const mastH = val<number>((roof.level as Record<string, any>).starlink?.mast_height);
    if (!stair && mastH) {
      for (const m of layout.masts) {
        hardware.push({ box: [m.x - 0.025, m.y - 0.025, m.x + 0.025, m.y + 0.025], z0: 0, z1: mastH });
        hardware.push({ box: [m.x - 0.15, m.y - 0.15, m.x + 0.15, m.y + 0.15], z0: 0, z1: 0.04 });
        const d = new THREE.BoxGeometry(0.51, 0.035, 0.3);
        d.rotateX(-Math.PI / 3.2);
        d.translate(m.x, mastH + 0.08, -m.y);
        dishes.push(metreUVs(d));
      }
    }
    for (const o of roof.doors) {
      const c = o.line + (o.outward * o.thick) / 2;
      const along = (a0: number, a1: number, c0: number, c1: number, z0: number, z1: number): Solid =>
        ({ box: o.axis === "x" ? [a0, Math.min(c0, c1), a1, Math.max(c0, c1)] : [Math.min(c0, c1), a0, Math.max(c0, c1), a1], z0, z1 });
      hardware.push(along(o.a0, o.a0 + 0.05, c - 0.06, c + 0.06, 0, o.head), along(o.a1 - 0.05, o.a1, c - 0.06, c + 0.06, 0, o.head), along(o.a0, o.a1, c - 0.06, c + 0.06, o.head - 0.05, o.head));
      doorLeaves.push(along(o.a0 + 0.05, o.a1 - 0.05, c - 0.025, c + 0.025, 0.01, o.head - 0.05));
      for (const side of [-1, 1]) {
        const lc = c + side * 0.025;
        hardware.push(along(o.a1 - 0.17, o.a1 - 0.12, lc, lc + side * 0.012, visual.handle - 0.06, visual.handle + 0.08));
        hardware.push(along(o.a1 - 0.3, o.a1 - 0.13, lc + side * 0.045, lc + side * 0.06, visual.handle, visual.handle + 0.018));
        hardware.push(along(o.a1 - 0.15, o.a1 - 0.135, lc, lc + side * 0.06, visual.handle, visual.handle + 0.018));
      }
    }
    const indicative: Solid[] = [...layout.solarZones, ...(layout.kitZone ? [layout.kitZone] : [])].map((box) => ({ box, z0: 0, z1: 0.05 }));
    return {
      slab: mergeSolidsTopSplit(roof.slab.map((box) => ({ box, z0: -structure.slab, z1: 0 }))),
      parapet: mergeSolids(roof.parapet.map((box) => ({ box, z0: 0, z1: roof.parapetH }))),
      stairWalls: mergeSolids(roof.stairWalls),
      roomTop: mergeSolidsTopSplit(roomTop),
      doors: mergeSolids(doorLeaves),
      panels: mergeAll(panels),
      aluminium: mergeAll([...alu, ...(legs.length ? [mergeSolids(legs)!] : [])]),
      louvres: mergeSolids(louvres),
      bronze: mergeSolids(hardware),
      acBody: mergeSolids(acBody),
      acFaces: mergeAll(acFaces),
      tanks: mergeAll(layout.tanks.map((t) => tank(t.x, t.y, t.r, t.h))),
      dishes: mergeAll(dishes),
      indicative: mergeSolids(indicative),
    };
  }, [roof, design]);
  useEffect(() => () => Object.values(geo).forEach((g) => g?.dispose()), [geo]);

  return (
    <group>
      {geo.slab && <mesh geometry={geo.slab} material={[mats.membrane, mats.render]} receiveShadow castShadow />}
      {geo.parapet && <mesh geometry={geo.parapet} material={mats.render} castShadow receiveShadow />}
      {geo.stairWalls && <mesh geometry={geo.stairWalls} material={mats.render} castShadow receiveShadow />}
      {geo.roomTop && <mesh geometry={geo.roomTop} material={[mats.membrane, mats.render]} castShadow receiveShadow />}
      {geo.doors && <mesh geometry={geo.doors} material={mats.bronze} castShadow />}
      {geo.bronze && <mesh geometry={geo.bronze} material={mats.bronze} castShadow />}
      {geo.louvres && <mesh geometry={geo.louvres} material={mats.bronze} castShadow />}
      {geo.panels && <mesh geometry={geo.panels} material={mats.solar} castShadow receiveShadow />}
      {geo.aluminium && <mesh geometry={geo.aluminium} material={mats.aluminium} castShadow />}
      {geo.acBody && <mesh geometry={geo.acBody} material={mats.plastic} castShadow receiveShadow />}
      {geo.acFaces && <mesh geometry={geo.acFaces} material={mats.acFace} />}
      {geo.tanks && <mesh geometry={geo.tanks} material={mats.tank} castShadow receiveShadow />}
      {geo.dishes && <mesh geometry={geo.dishes} material={mats.plastic} castShadow />}
      {review && geo.indicative && <mesh geometry={geo.indicative} material={mats.review} renderOrder={10} />}
    </group>
  );
}
