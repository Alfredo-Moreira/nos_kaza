// The street around the lot, for the whole-house view only (an opened floor hides it): the
// neighbours' houses on the lots beside, behind and across the street, the far sidewalk,
// street lamps and a few street trees. None of it is in the spec: the neighbours are drawn
// as placeholders, like a skeleton loading screen (plain pale blocks with a slow shimmer
// sweeping across them), so they give the street life without passing for real buildings.
// At night their windows light up here and there and the street lamps come on (night.ts).
import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { reducedMotion } from "../../animation/buildSequence";
import { useDesign } from "../../spec/DesignContext";
import { mergeSolids, type Solid } from "../boxes";
import { emptyParts, mango, seeded } from "../foliage";
import type { Materials } from "../style";
import { mergeAll } from "./Outdoor";

/** Street widths matching Site.tsx: our sidewalk 2.2 m, the street 8.8 m, then the far sidewalk. */
const SIDEWALK = 2.2, STREET = 8.8, STOREY = 3.0;

/** Spec box -> a rounded block in three's axes (x, up, -y). */
function block(x0: number, y0: number, x1: number, y1: number, z0: number, z1: number, r = 0.22) {
  const g = new RoundedBoxGeometry(x1 - x0, z1 - z0, y1 - y0, 2, r);
  g.translate((x0 + x1) / 2, (z0 + z1) / 2, -(y0 + y1) / 2);
  return g;
}

/** A lit window: a small quad on a façade facing the street (`south`: toward -y). */
function pane(x: number, y: number, z: number, south: boolean) {
  const g = new THREE.PlaneGeometry(1.1, 1.3);
  if (!south) g.rotateY(Math.PI);
  g.translate(x, z, -y);
  return g;
}

/** One neighbour's house on the lot [x0, y0]-[x0 + w, y0 + d], its street side `south` or north. */
function house(x0: number, y0: number, w: number, d: number, south: boolean, maxFloors: number, seed: number, out: { body: THREE.BufferGeometry[]; panes: THREE.BufferGeometry[] }) {
  const r = seeded(seed);
  const setback = 1.5 + r() * 2, left = 0.8 + r() * 1.2, right = 0.8 + r() * 1.2, depth = Math.min(d - setback - 2.5, 9 + r() * 4);
  const floors = 2 + Math.floor(r() * (maxFloors - 1));
  const hx0 = x0 + left, hx1 = x0 + w - right;
  const [hy0, hy1] = south ? [y0 + setback, y0 + setback + depth] : [y0 + d - setback - depth, y0 + d - setback];
  const top = floors * STOREY;
  out.body.push(block(hx0, hy0, hx1, hy1, 0, top - (r() < 0.5 ? STOREY : 0)));
  // the top floor often steps back from the street, and a stair room stands on the roof
  if (r() < 0.5) {
    const step = 2 + r() * 2;
    out.body.push(south ? block(hx0, hy0 + step, hx1, hy1, top - STOREY, top) : block(hx0, hy0, hx1, hy1 - step, top - STOREY, top));
  } else out.body.push(block(hx0, hy0, hx1, hy1, top - STOREY, top));
  const sx = hx0 + 1 + r() * (hx1 - hx0 - 4);
  out.body.push(block(sx, hy0 + depth * 0.4, sx + 3, hy0 + depth * 0.4 + 3, top, top + 2.6));
  // a low wall along the street line
  const line = south ? y0 : y0 + d;
  out.body.push(block(x0 + 0.05, line - 0.1, x0 + w - 0.05, line + 0.1, 0, 1.1, 0.06));
  // windows on the street façade, about half of them lit after dark
  const face = south ? hy0 - 0.03 : hy1 + 0.03;
  for (let f = 0; f < floors - 1; f++) {
    for (let x = hx0 + 1.5; x < hx1 - 1; x += 3) if (r() < 0.55) out.panes.push(pane(x, face, f * STOREY + 1.6, south));
  }
}

/** Skeleton placeholder: pale, a little see-through, a soft highlight sweeping across. */
function skeletonMaterial(time: { value: number }, sweep: { value: number }) {
  const m = new THREE.MeshStandardMaterial({ color: "#e2e5ea", roughness: 0.95, transparent: true, opacity: 0.78 });
  m.onBeforeCompile = (s) => {
    s.uniforms.skelTime = time;
    s.uniforms.skelSweep = sweep;
    s.vertexShader = s.vertexShader
      .replace("#include <common>", "#include <common>\nvarying float vSkel;")
      .replace("#include <project_vertex>", "#include <project_vertex>\n\tvec4 skelW = modelMatrix * vec4(transformed, 1.0);\n\tvSkel = skelW.x - skelW.z * 0.4;");
    s.fragmentShader = s.fragmentShader
      .replace("#include <common>", "#include <common>\nvarying float vSkel;\nuniform float skelTime;\nuniform float skelSweep;")
      .replace(
        "#include <emissivemap_fragment>",
        "#include <emissivemap_fragment>\n\tfloat skelB = fract(vSkel / 70.0 - skelTime * 0.06);\n\ttotalEmissiveRadiance += vec3(0.16) * skelSweep * smoothstep(0.0, 0.07, skelB) * smoothstep(0.16, 0.07, skelB);",
      );
  };
  m.customProgramCacheKey = () => "skeleton";
  return m;
}

/** A soft round pool of lamp light on the ground. */
function poolTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d")!;
  const grad = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  grad.addColorStop(0, "rgba(255,214,160,0.85)");
  grad.addColorStop(0.45, "rgba(255,200,140,0.35)");
  grad.addColorStop(1, "rgba(255,190,130,0)");
  g.fillStyle = grad;
  g.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export function Neighbourhood({ mats, dark }: { mats: Materials; dark: number }) {
  const { lot } = useDesign();
  const [lx, ly] = lot.origin;
  const [lw, ld] = lot.size;
  const time = useMemo(() => ({ value: 0 }), []);
  const sweep = useMemo(() => ({ value: reducedMotion() ? 0 : 1 }), []);
  const materials = useMemo(() => ({
    skeleton: skeletonMaterial(time, sweep),
    window: new THREE.MeshBasicMaterial({ color: "#ffcf8f", transparent: true, opacity: 0, depthWrite: false }),
    pole: new THREE.MeshStandardMaterial({ color: "#3b3d40", roughness: 0.6, metalness: 0.4 }),
    head: new THREE.MeshStandardMaterial({ color: "#d9d6cf", emissive: new THREE.Color("#ffd9a6"), emissiveIntensity: 0 }),
    pool: new THREE.MeshBasicMaterial({ map: poolTexture(), transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }),
  }), [time, sweep]);

  const geo = useMemo(() => {
    const out = { body: [] as THREE.BufferGeometry[], panes: [] as THREE.BufferGeometry[] };
    const far = ly - SIDEWALK - STREET; // the far side of the street
    for (let k = -2; k <= 2; k++) {
      const x0 = lx + k * lw;
      // beside us (lower next door, so they do not hide our house), behind us, and across the street
      if (k !== 0) house(x0, ly, lw, ld, true, Math.abs(k) === 1 ? 3 : 4, 11 + k, out);
      house(x0, ly + ld, lw, ld, false, 4, 31 + k, out); // these face the next street north
      house(x0, far - SIDEWALK - ld, lw, ld, false, 3, 51 + k, out);
    }
    // the street and sidewalks beyond Site.tsx's 30 m each way, the far sidewalk, and ground all round
    const W0 = lx - 60, W1 = lx + lw + 60;
    const ground: Solid[] = [
      { box: [W0, far - SIDEWALK - 60, W1, far - SIDEWALK], z0: -0.14, z1: -0.12 },
      { box: [W0, ly, lx - 30, ly + ld + 60], z0: -0.14, z1: -0.12 },
      { box: [lx + lw + 30, ly, W1, ly + ld + 60], z0: -0.14, z1: -0.12 },
      { box: [lx - 30, ly + ld + 30, lx + lw + 30, ly + ld + 60], z0: -0.14, z1: -0.12 },
    ];
    const street: Solid[] = [{ box: [W0, far, lx - 30, ly - SIDEWALK], z0: -0.12, z1: -0.08 }, { box: [lx + lw + 30, far, W1, ly - SIDEWALK], z0: -0.12, z1: -0.08 }];
    const walk: Solid[] = [
      { box: [W0, far - SIDEWALK, W1, far], z0: -0.1, z1: 0.04 },
      { box: [W0, ly - SIDEWALK, lx - 30, ly], z0: -0.1, z1: 0.04 },
      { box: [lx + lw + 30, ly - SIDEWALK, W1, ly], z0: -0.1, z1: 0.04 },
    ];
    // street lamps on the kerbs, at the lot lines on our side and between them across the street
    const lamps: Array<[number, number, number]> = []; // x, kerb y, the street's side (+1: the street is north of the pole)
    for (let k = -1; k <= 2; k++) lamps.push([lx + k * lw, ly - SIDEWALK + 0.4, -1]);
    for (let k = -1; k <= 1; k++) lamps.push([lx + (k + 0.5) * lw, far - 0.4, 1]);
    const poles: THREE.BufferGeometry[] = [], heads: THREE.BufferGeometry[] = [], pools: THREE.BufferGeometry[] = [];
    for (const [x, y, s] of lamps) {
      const p = new THREE.CylinderGeometry(0.06, 0.09, 6, 10);
      p.translate(x, 3, -y);
      const arm = new THREE.BoxGeometry(0.08, 0.08, 1.4);
      arm.translate(x, 5.95, -(y + s * 0.7));
      poles.push(p, arm);
      heads.push(block(x - 0.18, y + s * 1.25 - 0.3, x + 0.18, y + s * 1.25 + 0.3, 5.78, 5.9, 0.04));
      const pool = new THREE.CircleGeometry(3.8, 32);
      pool.rotateX(-Math.PI / 2);
      pool.translate(x, 0.05, -(y + s * 1.5));
      pools.push(pool);
    }
    // a few mango trees along the far kerb
    const trees = emptyParts();
    [-1.3, -0.35, 0.6, 1.55].forEach((k, i) => mango(new THREE.Vector3(lx + k * lw + lw / 2, 0.04, -(far - 0.7)), 70 + i, 1.4, trees));
    const merge = mergeAll;
    return {
      body: merge(out.body), panes: merge(out.panes), poles: merge(poles), heads: merge(heads), pools: merge(pools),
      ground: mergeSolids(ground), street: mergeSolids(street), walk: mergeSolids(walk),
      bark: merge(trees.bark), leaves: merge(trees.leaves), core: merge(trees.core),
    };
  }, [lx, ly, lw, ld]);
  useEffect(() => () => Object.values(geo).forEach((g) => g?.dispose()), [geo]);
  useEffect(() => () => { Object.values(materials).forEach((m) => m.dispose()); materials.pool.map?.dispose(); }, [materials]);

  useEffect(() => {
    materials.window.opacity = 0.9 * dark;
    materials.head.emissiveIntensity = 4 * dark;
    materials.pool.opacity = 0.5 * dark;
    materials.window.visible = materials.pool.visible = dark > 0.01;
    materials.skeleton.color.set(dark > 0.5 ? "#9aa3b2" : "#e2e5ea");
  }, [dark, materials]);
  useFrame((_, dt) => { time.value += dt; });

  return (
    <group name="neighbourhood">
      {geo.ground && <mesh geometry={geo.ground} material={mats.ground} receiveShadow />}
      {geo.street && <mesh geometry={geo.street} material={mats.street} receiveShadow />}
      {geo.walk && <mesh geometry={geo.walk} material={mats.sidewalk} receiveShadow />}
      {geo.body && <mesh geometry={geo.body} material={materials.skeleton} receiveShadow />}
      {geo.panes && <mesh geometry={geo.panes} material={materials.window} />}
      {geo.poles && <mesh geometry={geo.poles} material={materials.pole} castShadow />}
      {geo.heads && <mesh geometry={geo.heads} material={materials.head} />}
      {geo.pools && <mesh geometry={geo.pools} material={materials.pool} renderOrder={2} />}
      {geo.bark && <mesh geometry={geo.bark} material={mats.bark} castShadow receiveShadow />}
      {geo.core && <mesh geometry={geo.core} material={mats.foliage} castShadow receiveShadow />}
      {geo.leaves && <mesh geometry={geo.leaves} material={mats.leaf} customDepthMaterial={mats.leafDepth} castShadow receiveShadow />}
    </group>
  );
}
