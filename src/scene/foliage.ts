// Procedural plants: banana clumps, small mango trees, flowering shrubs and ground cover.
// Each builder returns plain geometries (in metres, three's axes, base at the origin) grouped
// by material, so a level can merge every plant into a few meshes: bark, leaves (one shared
// alpha-tested atlas, textures.ts) and a dark canopy core that keeps the crown dense.
import * as THREE from "three";
import { atlasCell } from "./textures";

export interface PlantParts {
  bark: THREE.BufferGeometry[];
  stem: THREE.BufferGeometry[]; // banana pseudostems (green-brown)
  leaves: THREE.BufferGeometry[];
  core: THREE.BufferGeometry[];
}

export const emptyParts = (): PlantParts => ({ bark: [], stem: [], leaves: [], core: [] });

/** Small deterministic random generator, so a plant looks the same on every load. */
export function seeded(seed: number) {
  let a = (seed * 2654435761) >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A tapered tube along a path (trunks, branches, stems). */
function limb(points: THREE.Vector3[], r0: number, r1: number, radial = 6): THREE.BufferGeometry {
  const curve = new THREE.CatmullRomCurve3(points);
  const seg = Math.max(2, points.length * 2);
  const g = new THREE.TubeGeometry(curve, seg, 1, radial, false);
  // taper: scale each ring around the curve
  const pos = g.getAttribute("position");
  const v = new THREE.Vector3();
  for (let i = 0; i <= seg; i++) {
    const t = i / seg, p = curve.getPointAt(t), r = r0 + (r1 - r0) * t;
    for (let j = 0; j <= radial; j++) {
      const k = i * (radial + 1) + j;
      v.fromBufferAttribute(pos, k).sub(p).multiplyScalar(r).add(p);
      pos.setXYZ(k, v.x, v.y, v.z);
    }
  }
  g.computeVertexNormals();
  return g;
}

/** A quad leaf card with the given atlas cell; normals bent outward from `centre` for soft volume. */
function card(w: number, h: number, cellIndex: number, m: THREE.Matrix4, centre?: THREE.Vector3): THREE.BufferGeometry {
  const g = new THREE.PlaneGeometry(w, h);
  const [u0, v0, u1, v1] = atlasCell(cellIndex);
  const uv = g.getAttribute("uv");
  for (let i = 0; i < uv.count; i++) uv.setXY(i, u0 + uv.getX(i) * (u1 - u0), v0 + uv.getY(i) * (v1 - v0));
  g.applyMatrix4(m);
  if (centre) {
    const pos = g.getAttribute("position"), nor = g.getAttribute("normal");
    const n = new THREE.Vector3(), d = new THREE.Vector3();
    for (let i = 0; i < pos.count; i++) {
      d.fromBufferAttribute(pos, i).sub(centre).normalize();
      n.fromBufferAttribute(nor, i);
      if (n.dot(d) < 0) n.negate();
      n.lerp(d, 0.7).normalize();
      nor.setXYZ(i, n.x, n.y, n.z);
    }
  }
  return g;
}

/** A banana leaf: a long blade that rises from the stem top and droops, folded along its midrib. */
function bananaLeaf(base: THREE.Vector3, heading: number, rise: number, length: number, width: number): THREE.BufferGeometry {
  const segs = 10;
  const [u0, v0, u1, v1] = atlasCell(0);
  const pos: number[] = [], uv: number[] = [], idx: number[] = [];
  const dir = new THREE.Vector3(Math.cos(heading), 0, Math.sin(heading));
  const side = new THREE.Vector3(-dir.z, 0, dir.x);
  const p = base.clone();
  const step = length / segs;
  let pitch = rise;
  for (let i = 0; i <= segs; i++) {
    const t = i / segs;
    const w = width * Math.sin(Math.PI * Math.min(1, 0.08 + t * 0.95)) * 0.5;
    const up = new THREE.Vector3(0, 1, 0);
    const fold = w * 0.35; // V fold: edges lower than the midrib
    for (const s of [-1, 0, 1]) {
      const q = p.clone().addScaledVector(side, s * w).addScaledVector(up, s === 0 ? 0 : -fold);
      pos.push(q.x, q.y, q.z);
      uv.push(u0 + (u1 - u0) * (0.5 + s * 0.5 * 0.92), v0 + (v1 - v0) * (0.02 + t * 0.96));
    }
    const d = dir.clone().multiplyScalar(Math.cos(pitch)).add(new THREE.Vector3(0, Math.sin(pitch), 0));
    p.addScaledVector(d, step);
    pitch -= 0.17 + t * 0.06; // gravity bends it down
  }
  for (let i = 0; i < segs; i++) {
    const a = i * 3, b = (i + 1) * 3;
    idx.push(a, b, a + 1, a + 1, b, b + 1, a + 1, b + 1, a + 2, a + 2, b + 1, b + 2);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

/** A banana clump: a main pseudostem, two suckers, each crowned with arching leaves. */
export function banana(at: THREE.Vector3, seed: number, scale = 1, out = emptyParts()): PlantParts {
  const r = seeded(seed);
  const stems = [
    { dx: 0, dz: 0, h: 2.3 * scale, leaves: 9 },
    { dx: 0.32, dz: 0.12, h: 1.35 * scale, leaves: 6 },
    { dx: -0.2, dz: -0.26, h: 0.8 * scale, leaves: 5 },
  ];
  for (const s of stems) {
    const lean = (r() - 0.5) * 0.12;
    const b0 = new THREE.Vector3(at.x + s.dx, at.y, at.z + s.dz);
    const top = new THREE.Vector3(b0.x + lean * s.h, at.y + s.h, b0.z + lean * s.h * 0.5);
    out.stem.push(limb([b0, b0.clone().lerp(top, 0.5), top], 0.095 * (s.h / 2.3 * 0.5 + 0.5), 0.06 * (s.h / 2.3 * 0.5 + 0.5), 8));
    for (let k = 0; k < s.leaves; k++) {
      const heading = (k / s.leaves) * Math.PI * 2 + r() * 0.5;
      const age = k / s.leaves; // older leaves droop more
      const rise = 1.2 - age * 0.9 + (r() - 0.5) * 0.2;
      const len = (1.1 + r() * 0.5) * (s.h / 2.3 * 0.6 + 0.4) * scale;
      out.leaves.push(bananaLeaf(top.clone().add(new THREE.Vector3(0, -0.05 * k, 0)), heading, rise, len, len * 0.34));
    }
  }
  // a hanging bunch on the main stem
  const main = stems[0];
  const bunch = new THREE.Vector3(at.x + 0.25, at.y + main.h * 0.78, at.z + 0.1);
  const g = new THREE.CylinderGeometry(0.11, 0.05, 0.34, 8, 1);
  g.translate(bunch.x, bunch.y, bunch.z);
  out.core.push(g);
  return out;
}

/** A small mango tree: a short trunk splitting into limbs under a dense rounded crown. */
export function mango(at: THREE.Vector3, seed: number, scale = 1, out = emptyParts()): PlantParts {
  const r = seeded(seed);
  const trunkH = 0.9 * scale;
  const crown = new THREE.Vector3(at.x, at.y + trunkH + 1.05 * scale, at.z);
  const rx = 1.25 * scale, ry = 1.0 * scale;
  const fork = new THREE.Vector3(at.x, at.y + trunkH, at.z);
  out.bark.push(limb([at.clone(), at.clone().lerp(fork, 0.5).add(new THREE.Vector3(0.03, 0, 0)), fork], 0.13 * scale, 0.09 * scale, 7));
  for (let k = 0; k < 4; k++) {
    const a = k * 1.6 + r();
    const end = new THREE.Vector3(at.x + Math.cos(a) * rx * 0.55, crown.y + (r() - 0.2) * ry * 0.5, at.z + Math.sin(a) * rx * 0.55);
    out.bark.push(limb([fork, fork.clone().lerp(end, 0.5).add(new THREE.Vector3(0, 0.15, 0)), end], 0.07 * scale, 0.03 * scale, 5));
  }
  // a lumpy crown: a few overlapping clumps, each a dark core under a shell of leaf sprays
  const clumps = [
    { o: new THREE.Vector3(0, 0.1, 0), k: 0.78 },
    { o: new THREE.Vector3(0.5, -0.15, 0.25), k: 0.6 },
    { o: new THREE.Vector3(-0.45, -0.1, 0.3), k: 0.58 },
    { o: new THREE.Vector3(0.1, -0.2, -0.5), k: 0.6 },
    { o: new THREE.Vector3(-0.2, 0.35, -0.1), k: 0.5 },
  ];
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
  for (const c of clumps) {
    const centre = crown.clone().add(new THREE.Vector3(c.o.x * rx, c.o.y * ry, c.o.z * rx));
    const cr = c.k * rx, cy = c.k * ry * 1.05;
    const core = new THREE.IcosahedronGeometry(1, 1);
    core.scale(cr * 0.82, cy * 0.8, cr * 0.82);
    core.translate(centre.x, centre.y, centre.z);
    out.core.push(core);
    const n = Math.round(60 * c.k * c.k * scale * scale + 14);
    for (let i = 0; i < n; i++) {
      const y = 1 - ((i + 0.5) / n) * 1.8, rad = Math.sqrt(Math.max(0, 1 - y * y)), th = i * 2.39996 + r() * 0.4;
      const d = 0.86 + r() * 0.22;
      const p = new THREE.Vector3(centre.x + Math.cos(th) * rad * cr * d, centre.y + y * cy * d, centre.z + Math.sin(th) * rad * cr * d);
      const outward = p.clone().sub(centre).normalize();
      q.setFromUnitVectors(new THREE.Vector3(0, 0, 1), outward);
      e.set((r() - 0.5) * 1.1, (r() - 0.5) * 1.1, r() * Math.PI * 2);
      q.multiply(new THREE.Quaternion().setFromEuler(e));
      const s = (0.48 + r() * 0.24) * scale;
      m.compose(p, q, new THREE.Vector3(s, s, s));
      out.leaves.push(card(1, 1, 1, m, crown));
    }
  }
  return out;
}

/** A low flowering shrub: three crossed cards. */
export function shrub(at: THREE.Vector3, size: number, seed: number, out = emptyParts()): PlantParts {
  const r = seeded(seed);
  const centre = at.clone().add(new THREE.Vector3(0, size * 0.25, 0));
  const m = new THREE.Matrix4(), q = new THREE.Quaternion();
  for (let k = 0; k < 3; k++) {
    q.setFromEuler(new THREE.Euler(-0.25 + r() * 0.2, (k / 3) * Math.PI + r() * 0.4, 0));
    m.compose(new THREE.Vector3(at.x, at.y + size * 0.4, at.z), q, new THREE.Vector3(size, size * 0.85, size));
    out.leaves.push(card(1, 1, 2, m, centre));
  }
  // one card lying on top, so it reads from above too
  q.setFromEuler(new THREE.Euler(-Math.PI / 2, 0, r() * 6));
  m.compose(new THREE.Vector3(at.x, at.y + size * 0.62, at.z), q, new THREE.Vector3(size * 0.95, size * 0.95, 1));
  out.leaves.push(card(1, 1, 2, m, centre));
  return out;
}

/** Shrubs scattered along a planter top (spec coords box, three's frame), about one per `spacing` m. */
export function planting(box: [number, number, number, number], top: number, seed: number, spacing = 0.55, maxSize = 0.7, out = emptyParts()) {
  const r = seeded(seed);
  const [x0, y0, x1, y1] = box;
  const w = x1 - x0, d = y1 - y0;
  const along = Math.max(1, Math.round(Math.max(w, d) / spacing));
  const across = Math.max(1, Math.round(Math.min(w, d) / spacing));
  for (let i = 0; i < along; i++) {
    for (let j = 0; j < across; j++) {
      const fa = (i + 0.2 + r() * 0.6) / along, fb = (j + 0.2 + r() * 0.6) / across;
      const [fx, fy] = w >= d ? [fa, fb] : [fb, fa];
      const size = Math.min(maxSize, Math.max(Math.min(w, d) * 1.5, 0.38)) * (0.7 + r() * 0.45);
      shrub(new THREE.Vector3(x0 + fx * w, top, -(y0 + fy * d)), size, seed * 31 + i * 7 + j, out);
    }
  }
  return out;
}
