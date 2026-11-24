// Helpers to turn spec-space boxes into merged three.js geometry.
// Spec x -> three x, spec y -> three -z, height -> three y (architecture.md §3).
// Every box gets UVs in metres, projected per face, so one tiled texture (render, stone,
// tiles, wood) keeps the same scale on every wall, slab and slat (textures.ts).
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import type { Box } from "../spec/read";

export interface Solid {
  box: Box;
  z0: number;
  z1: number;
}

/** Planar UVs in metres from each vertex's dominant normal axis (a box projection). */
export function metreUVs(g: THREE.BufferGeometry, grainAlong?: "x" | "y" | "z") {
  const pos = g.getAttribute("position"), nor = g.getAttribute("normal");
  if (!pos || !nor) return g;
  const uv = new Float32Array(pos.count * 2);
  for (let i = 0; i < pos.count; i++) {
    const nx = Math.abs(nor.getX(i)), ny = Math.abs(nor.getY(i)), nz = Math.abs(nor.getZ(i));
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    let u: number, v: number;
    if (ny >= nx && ny >= nz) { u = x; v = -z; if (grainAlong === "z") { u = -z; v = x; } }
    else if (nx >= nz) { u = -z; v = y; if (grainAlong === "y") { u = y; v = -z; } }
    else { u = x; v = y; if (grainAlong === "y") { u = y; v = x; } }
    uv[i * 2] = u;
    uv[i * 2 + 1] = v;
  }
  g.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  return g;
}

export function solidGeometry({ box, z0, z1 }: Solid): THREE.BufferGeometry {
  const g = new THREE.BoxGeometry(box[2] - box[0], z1 - z0, box[3] - box[1]);
  g.translate((box[0] + box[2]) / 2, (z0 + z1) / 2, -(box[1] + box[3]) / 2);
  return metreUVs(g);
}

const valid = (s: Solid) => s.box[2] > s.box[0] && s.box[3] > s.box[1] && s.z1 > s.z0;

export function mergeSolids(solids: Solid[]): THREE.BufferGeometry | null {
  const parts = solids.filter(valid).map(solidGeometry);
  if (!parts.length) return null;
  const merged = mergeGeometries(parts, false);
  parts.forEach((p) => p.dispose());
  return merged;
}

/** Like mergeSolids, with two material groups: 0 = upward faces (a floor finish), 1 = the rest. */
export function mergeSolidsTopSplit(solids: Solid[]): THREE.BufferGeometry | null {
  const merged = mergeSolids(solids);
  if (!merged) return null;
  const flat = merged.toNonIndexed();
  merged.dispose();
  const pos = flat.getAttribute("position"), nor = flat.getAttribute("normal"), uv = flat.getAttribute("uv");
  const tris = pos.count / 3;
  const top: number[] = [], rest: number[] = [];
  for (let t = 0; t < tris; t++) (nor.getY(t * 3) > 0.5 ? top : rest).push(t);
  const order = [...top, ...rest];
  const re = (attr: THREE.BufferAttribute | THREE.InterleavedBufferAttribute) => {
    const size = attr.itemSize, out = new Float32Array(attr.count * size);
    order.forEach((t, k) => {
      for (let v = 0; v < 3; v++) for (let c = 0; c < size; c++) out[(k * 3 + v) * size + c] = attr.array[(t * 3 + v) * size + c] as number;
    });
    return new THREE.BufferAttribute(out, size);
  };
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", re(pos));
  g.setAttribute("normal", re(nor));
  g.setAttribute("uv", re(uv));
  g.addGroup(0, top.length * 3, 0);
  g.addGroup(top.length * 3, rest.length * 3, 1);
  flat.dispose();
  return g;
}

/** Vertical bars along a line, e.g. a child-safe guard: bars, a flat top rail, a bottom rail
 * and a slightly heavier post every ~1.5 m. */
export function guardBars(axis: "x" | "y", line: number, a0: number, a1: number, z0: number, height: number, bar: number, gap: number): Solid[] {
  const out: Solid[] = [];
  const pitch = bar + gap;
  const along = (a: number, b: number, w: number, za: number, zb: number): Solid => ({
    box: axis === "x" ? [a, line - w / 2, b, line + w / 2] : [line - w / 2, a, line + w / 2, b],
    z0: za,
    z1: zb,
  });
  for (let a = a0; a <= a1 - bar + 1e-6; a += pitch) out.push(along(a, a + bar, bar, z0, z0 + height - 0.04));
  // posts at the ends and every ~1.5 m
  const posts = Math.max(1, Math.round((a1 - a0) / 1.5));
  for (let k = 0; k <= posts; k++) {
    const a = Math.min(a1 - 0.04, Math.max(a0, a0 + ((a1 - a0) * k) / posts - 0.02));
    out.push(along(a, a + 0.04, 0.04, z0, z0 + height - 0.04));
  }
  out.push(along(a0, a1, 0.06, z0 + height - 0.04, z0 + height)); // flat top rail
  out.push(along(a0, a1, 0.03, z0 + 0.06, z0 + 0.1)); // bottom rail, 6 cm clear of the floor
  return out;
}
