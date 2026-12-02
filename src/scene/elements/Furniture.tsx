// Renders a level's staging (illustrative furniture) plus the spec's own kitchen and
// dining fixtures. Every part of every item is merged into one mesh per material class
// (finishes differ by vertex colour), so a furnished floor costs about fifteen draw calls.
// Parts flagged `high` (mirrors, the hood, shower heads, glass above the cut) go in a second
// layer that hides while the floor is cut down to its 1.20 m section, as walls are.
import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { metreUVs } from "../boxes";
import { FINISH, itemParts, type MatClass, type Part, type StagingItem } from "../furniture";
import { glowsAtNight, litIndoors } from "../night";
import { leafMaterial } from "../style";
import { atlasCell, booksTexture, brushedTexture, fabricTexture, hobTexture, roomReflectionTexture, rugTexture, woodGrainTexture, worktopTexture } from "../textures";

const ANGLE = { south: 0, north: Math.PI, east: Math.PI / 2, west: -Math.PI / 2 };

/** Classes whose textures are mapped in metres (box projection); the rest keep their own UVs. */
const METRE_UV = new Set<MatClass>(["fabric", "wood", "stone", "metal", "matte", "satin", "paint"]);

let materials: Record<MatClass, THREE.Material> | undefined;
let leafDepth: THREE.Material | undefined;
export function furnitureMaterials() {
  if (!materials) {
    const std = (p: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial({ vertexColors: true, ...p });
    const leaf = leafMaterial();
    leafDepth = leaf.depth;
    // polished things stand indoors: they reflect a bright room (textures.ts), not the sky dome's sand
    const room = roomReflectionTexture();
    materials = {
      // cloth: a soft sheen at grazing angles, like a woven cover catching the light
      fabric: new THREE.MeshPhysicalMaterial({ vertexColors: true, map: fabricTexture(), roughness: 0.92, sheen: 0.7, sheenRoughness: 0.65, sheenColor: new THREE.Color("#fff6ea") }),
      wood: std({ map: woodGrainTexture(), roughness: 0.5 }),
      stone: std({ map: worktopTexture(), roughness: 0.22 }),
      matte: std({ roughness: 0.8 }),
      satin: std({ roughness: 0.38 }),
      gloss: std({ roughness: 0.08, envMap: room, envMapIntensity: 1.1 }),
      metal: std({ map: brushedTexture(), roughness: 0.34, metalness: 0.55, envMapIntensity: 1.2 }),
      chrome: std({ roughness: 0.14, metalness: 0.9, envMap: room, envMapIntensity: 1.4 }),
      paint: std({ roughness: 0.22, metalness: 0.55, envMapIntensity: 1.4 }),
      glass: new THREE.MeshPhysicalMaterial({ color: "#d6e6ec", roughness: 0.04, transparent: true, opacity: 0.22, envMapIntensity: 2, depthWrite: false }),
      mirror: std({ roughness: 0.03, metalness: 1, envMap: room, envMapIntensity: 1.3 }),
      // the fringe at the rug's ends is cut out of its texture
      rug: std({ map: rugTexture(), roughness: 1, alphaTest: 0.5 }),
      books: std({ map: booksTexture(), roughness: 0.75 }),
      hob: std({ map: hobTexture(), roughness: 0.12 }),
      leaf: leaf.material,
      // lamp shades: a soft glow by day, lit (and blooming) at night
      glow: glowsAtNight(std({ roughness: 0.6 }), "#ffe6c0", 0.35, 3.2),
    };
    // everything solid is lit by the room's lights after dark (night.ts); glass and leaves are not
    for (const [cls, m] of Object.entries(materials)) if (cls !== "glass" && cls !== "leaf" && cls !== "glow") litIndoors(m);
    // glass and leaves keep their own colours (no vertex colour)
    (materials.glass as THREE.MeshPhysicalMaterial).vertexColors = false;
  }
  return materials;
}

// ---------------------------------------------------------------- geometry

const geoCache = new Map<string, THREE.BufferGeometry>();

function lathePoints(pts: Array<[number, number]>) {
  return pts.map(([r, y]) => new THREE.Vector2(Math.max(0, r), y));
}

/** A cushion: a box puffed along its thinnest side, a full crown falling to a seam at the
 * edges (a softer crown pinched the sleeping pillows into pointed boats). */
function pillowGeometry(w: number, h: number, d: number) {
  const dims = [w, h, d];
  const thin = dims.indexOf(Math.min(w, h, d));
  const segs = dims.map((_, i) => (i === thin ? 1 : 10)) as [number, number, number];
  const g = new THREE.BoxGeometry(w, h, d, ...segs);
  const pos = g.getAttribute("position");
  const [ua, va] = [0, 1, 2].filter((i) => i !== thin);
  const get = (i: number, axis: number) => (axis === 0 ? pos.getX(i) : axis === 1 ? pos.getY(i) : pos.getZ(i));
  const set = (i: number, axis: number, v: number) => (axis === 0 ? pos.setX(i, v) : axis === 1 ? pos.setY(i, v) : pos.setZ(i, v));
  for (let i = 0; i < pos.count; i++) {
    const u = get(i, ua) / (dims[ua] / 2), v = get(i, va) / (dims[va] / 2);
    const k = 0.24 + 0.76 * Math.max(0, (1 - u * u * 0.97) * (1 - v * v * 0.97)) ** 0.32;
    set(i, thin, get(i, thin) * k);
    // a softer outline: corners drawn in a little
    set(i, ua, get(i, ua) * (1 - 0.07 * v * v));
    set(i, va, get(i, va) * (1 - 0.07 * u * u));
  }
  g.computeVertexNormals();
  return g;
}

/** The base geometry of a part, before its rotation and position (cached by shape key). */
function baseGeometry(p: Part): THREE.BufferGeometry {
  const key = p.shape === "tube" || p.shape === "card" ? "" : JSON.stringify([p.shape, p.size, p.r, p.seg, p.pts, p.depth]);
  const hit = key && geoCache.get(key);
  if (hit) return hit.clone();
  let g: THREE.BufferGeometry;
  const [a, b, c] = p.size;
  switch (p.shape) {
    case "rbox": {
      const r = Math.max(0.001, Math.min(p.r ?? 0.015, Math.min(a, b, c) / 2 - 0.0005));
      g = new RoundedBoxGeometry(a, b, c, p.seg ?? 1, r);
      break;
    }
    case "pillow": g = pillowGeometry(a, b, c); break;
    case "cyl": g = new THREE.CylinderGeometry(a, c, b, p.seg ?? 20); break;
    case "sphere": g = new THREE.SphereGeometry(1, 10, 6); g.scale(a, b, c); break;
    case "torus": g = new THREE.TorusGeometry(a, b, 6, 28, c); break;
    case "lathe": g = new THREE.LatheGeometry(lathePoints(p.pts ?? []), p.seg ?? 24); g.scale(a, b, c); break;
    case "tube": {
      const pts = (p.path ?? []).map(([x, y, z]) => new THREE.Vector3(x, y, z));
      const curve = pts.length > 2 ? new THREE.CatmullRomCurve3(pts, false, "catmullrom", 0.1) : new THREE.LineCurve3(pts[0], pts[1]);
      g = new THREE.TubeGeometry(curve, Math.max(1, (pts.length - 1) * 4), p.r ?? 0.01, p.seg ?? 6, false);
      break;
    }
    case "card": {
      g = new THREE.PlaneGeometry(a, b);
      const [u0, v0, u1, v1] = atlasCell(p.cell ?? 3);
      const uv = g.getAttribute("uv");
      for (let i = 0; i < uv.count; i++) uv.setXY(i, u0 + uv.getX(i) * (u1 - u0), v0 + uv.getY(i) * (v1 - v0));
      break;
    }
    case "extrude": {
      const shape = new THREE.Shape((p.pts ?? []).map(([x, y]) => new THREE.Vector2(x, y)));
      const bevel = p.r ?? 0;
      g = new THREE.ExtrudeGeometry(shape, { depth: p.depth ?? 1, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 2, curveSegments: 4 });
      break;
    }
    default: g = new THREE.BoxGeometry(a, b, c);
  }
  // one attribute layout for merging: indexed, position + normal + uv
  if (!g.index) g.setIndex([...Array(g.getAttribute("position").count).keys()]);
  if (!g.getAttribute("normal")) g.computeVertexNormals();
  if (!g.getAttribute("uv")) g.setAttribute("uv", new THREE.BufferAttribute(new Float32Array(g.getAttribute("position").count * 2), 2));
  for (const name of Object.keys(g.attributes)) if (!["position", "normal", "uv"].includes(name)) g.deleteAttribute(name);
  g.clearGroups();
  if (key) geoCache.set(key, g);
  return key ? g.clone() : g;
}

const tmpColor = new THREE.Color();
const euler = new THREE.Euler();
const m4 = new THREE.Matrix4();

function partGeometry(p: Part, place: THREE.Matrix4 | null): THREE.BufferGeometry {
  const g = baseGeometry(p);
  const [cls, col] = FINISH[p.fin];
  if (p.shape !== "tube") {
    m4.makeRotationFromEuler(euler.set(p.rot?.[0] ?? 0, p.rot?.[1] ?? 0, p.rot?.[2] ?? 0));
    m4.setPosition(p.pos[0], p.pos[1], p.pos[2]);
    g.applyMatrix4(m4);
  }
  if (METRE_UV.has(cls)) {
    // wood grain follows the part's longest side
    const [a, b, c] = p.size;
    const grain = p.shape === "box" || p.shape === "rbox" ? (b > a && b > c ? "y" : c > a ? "z" : "x") : undefined;
    metreUVs(g, grain);
  }
  if (place) g.applyMatrix4(place);
  tmpColor.set(col);
  const n = g.getAttribute("position").count, colors = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { colors[i * 3] = tmpColor.r; colors[i * 3 + 1] = tmpColor.g; colors[i * 3 + 2] = tmpColor.b; }
  g.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  return g;
}

type Layer = Map<MatClass, THREE.BufferGeometry[]>;

/** Spec coordinates -> merged geometry per material class, in two layers (base and high). */
export function buildFurniture(items: StagingItem[]) {
  const layers: [Layer, Layer] = [new Map(), new Map()];
  items.forEach((item, index) => {
    const [x0, y0, x1, y1] = item.box;
    const sideways = item.facing === "east" || item.facing === "west";
    const W = sideways ? y1 - y0 : x1 - x0;
    const D = sideways ? x1 - x0 : y1 - y0;
    const z = typeof item.z === "number" ? item.z : 0;
    const place = new THREE.Matrix4().makeRotationY(ANGLE[item.facing] ?? 0).setPosition((x0 + x1) / 2, z, -(y0 + y1) / 2);
    const { parts, world } = itemParts(item, W, D, index);
    const lift = world && z ? new THREE.Matrix4().makeTranslation(0, z, 0) : null;
    for (const p of parts) {
      const g = partGeometry(p, world ? lift : place);
      const layer = layers[p.high ? 1 : 0];
      const cls = FINISH[p.fin][0];
      const list = layer.get(cls) ?? [];
      list.push(g);
      layer.set(cls, list);
    }
  });
  return layers.map((layer) => {
    const out: Array<{ cls: MatClass; geometry: THREE.BufferGeometry }> = [];
    for (const [cls, list] of layer) {
      const merged = mergeGeometries(list, false);
      list.forEach((g) => g.dispose());
      if (merged) out.push({ cls, geometry: merged });
    }
    return out;
  });
}

const NO_SHADOW = new Set<MatClass>(["rug", "glass", "mirror"]);

export function Furniture({ items }: { items: StagingItem[] }) {
  const [base, high] = useMemo(() => buildFurniture(items), [items]);
  useEffect(() => () => [...base, ...high].forEach((m) => m.geometry.dispose()), [base, high]);
  const mats = furnitureMaterials();
  const highRef = useRef<THREE.Group>(null);
  const walls = useRef<THREE.Object3D | null>(null);
  // Wall-mounted parts hide while the level's walls are cut down (floor isolation, build-up).
  useFrame(() => {
    const g = highRef.current;
    if (!g) return;
    walls.current ??= g.parent?.parent?.parent?.getObjectByName("walls") ?? null;
    const cut = walls.current ? walls.current.scale.y < 0.999 : false;
    if (g.visible === cut) g.visible = !cut;
  });
  const mesh = ({ cls, geometry }: { cls: MatClass; geometry: THREE.BufferGeometry }) => (
    <mesh key={cls} geometry={geometry} material={mats[cls]} castShadow={!NO_SHADOW.has(cls)} receiveShadow customDepthMaterial={cls === "leaf" ? leafDepth : undefined} />
  );
  return (
    <group name="furniture">
      {base.map(mesh)}
      <group ref={highRef}>{high.map(mesh)}</group>
    </group>
  );
}
