// The car ramp, built from the overview's ramp profile: a waiting area, two gentle
// transitions and the steep main run, dropping from the street to the garage floor.
import { useMemo } from "react";
import * as THREE from "three";
import { useDesign } from "../../spec/DesignContext";
import { elevation, val } from "../../spec/read";
import { metreUVs } from "../boxes";
import type { Materials } from "../style";

/** Parse "5.00 m @4% waiting, 3.50 m @9%, main @18%, 3.50 m @9%" into segments. */
function profile(text: string, total: number) {
  const parts = text.split(",").map((p) => {
    const len = p.match(/([\d.]+)\s*m/);
    const grade = p.match(/@\s*([\d.]+)\s*%/);
    return { len: len ? Number(len[1]) : undefined, grade: grade ? Number(grade[1]) / 100 : 0 };
  });
  const fixed = parts.reduce((s, p) => s + (p.len ?? 0), 0);
  return parts.map((p) => ({ len: p.len ?? total - fixed, grade: p.grade }));
}

export function Ramp({ mats }: { mats: Materials }) {
  const design = useDesign();
  const geo = useMemo(() => {
    const { rampChannel } = design;
    const ramp = design.house.overview.ramp ?? {};
    const garage = design.findLevel(-1);
    const bottom = garage ? elevation(garage) : undefined;
    const text = val<string>(ramp.profile);
    if (!rampChannel || bottom === undefined || !text) return null;
    const [x0, y0, x1, y1] = rampChannel;
    const segs = profile(text, y1 - y0);
    // walk the profile; scale so it lands exactly on the garage floor
    const pts: Array<[number, number]> = [[y0, 0]];
    let y = y0, z = 0;
    for (const s of segs) {
      y += s.len;
      z -= s.len * s.grade;
      pts.push([y, z]);
    }
    const k = bottom / z;
    const shape = pts.map(([py, pz]) => [py, pz * k] as [number, number]);
    const pos: number[] = [];
    const quad = (a: number[], b: number[], c: number[], d: number[]) => pos.push(...a, ...b, ...c, ...a, ...c, ...d);
    for (let i = 0; i < shape.length - 1; i++) {
      const [ya, za] = shape[i], [yb, zb] = shape[i + 1];
      quad([x0, za, -ya], [x1, za, -ya], [x1, zb, -yb], [x0, zb, -yb]);
    }
    const surface = new THREE.BufferGeometry();
    surface.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    surface.computeVertexNormals();
    metreUVs(surface);
    // retaining wall on the boundary side, from the ramp up to street level
    const wall: number[] = [];
    const wx = x1 + 0.0;
    for (let i = 0; i < shape.length - 1; i++) {
      const [ya, za] = shape[i], [yb, zb] = shape[i + 1];
      wall.push(wx, za, -ya, wx, 0, -ya, wx, 0, -yb, wx, za, -ya, wx, 0, -yb, wx, zb, -yb);
    }
    const retaining = new THREE.BufferGeometry();
    retaining.setAttribute("position", new THREE.Float32BufferAttribute(wall, 3));
    retaining.computeVertexNormals();
    metreUVs(retaining);
    return { surface, retaining };
  }, [design]);
  if (!geo) return null;
  return (
    <group>
      <mesh geometry={geo.surface} material={mats.ramp} receiveShadow />
      <mesh geometry={geo.retaining} material={mats.retaining} receiveShadow />
    </group>
  );
}
