// Renders a level's staging (illustrative furniture) plus the spec's own kitchen and
// dining fixtures, merged into one mesh per material so many items stay cheap to draw.
import { useMemo } from "react";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import type { FurnMat, Part, StagingItem } from "../furniture";
import { modelParts } from "../furniture";

const ANGLE = { south: 0, north: Math.PI, east: Math.PI / 2, west: -Math.PI / 2 };

const COLOURS: Record<FurnMat, THREE.MeshStandardMaterialParameters> = {
  fabric: { color: "#e4dfd6", roughness: 0.95 },
  linen: { color: "#f5f2ec", roughness: 0.95 },
  duvet: { color: "#dcd3c4", roughness: 0.95 },
  wood: { color: "#c39b6e", roughness: 0.65 },
  white: { color: "#f3f1ec", roughness: 0.6 },
  stone: { color: "#e6dfd3", roughness: 0.4 },
  dark: { color: "#25282b", roughness: 0.4, metalness: 0.2 },
  steel: { color: "#c3c7cb", roughness: 0.3, metalness: 0.75 },
  porcelain: { color: "#fbfbfa", roughness: 0.2 },
  glass: { color: "#b9d6e2", roughness: 0.05, transparent: true, opacity: 0.35, depthWrite: false },
  mirror: { color: "#dfe7ea", roughness: 0.05, metalness: 0.9 },
  rug: { color: "#d6c8b0", roughness: 1 },
  leaf: { color: "#5f7d4c", roughness: 0.9 },
  pot: { color: "#e8e1d6", roughness: 0.9 },
  basalt: { color: "#3a3c3e", roughness: 0.95 },
  carA: { color: "#6c7c88", roughness: 0.35, metalness: 0.5 },
  carB: { color: "#b8a88f", roughness: 0.35, metalness: 0.5 },
  carC: { color: "#3c4146", roughness: 0.35, metalness: 0.5 },
  tyre: { color: "#1b1c1d", roughness: 0.9 },
  books1: { color: "#9a5b3f", roughness: 0.8 },
  books2: { color: "#58708a", roughness: 0.8 },
  books3: { color: "#c9b37d", roughness: 0.8 },
  tank: { color: "#5b6b5e", roughness: 0.6 },
  pump: { color: "#3d6fa8", roughness: 0.5, metalness: 0.3 },
};

let materials: Record<FurnMat, THREE.Material> | undefined;
export function furnitureMaterials() {
  materials ??= Object.fromEntries(
    Object.entries(COLOURS).map(([k, p]) => [k, new THREE.MeshStandardMaterial(p)]),
  ) as unknown as Record<FurnMat, THREE.Material>;
  return materials;
}

function partGeometry(p: Part): THREE.BufferGeometry {
  if (p.shape === "box") return new THREE.BoxGeometry(...p.size);
  if (p.shape === "ico") return new THREE.IcosahedronGeometry(p.size[0], 0);
  const g = new THREE.CylinderGeometry(p.size[0], p.size[2], p.size[1], 16);
  if (p.axis === "x") g.rotateZ(Math.PI / 2);
  if (p.axis === "z") g.rotateX(Math.PI / 2);
  return g;
}

/** Spec coordinates -> parts placed in the level's frame, grouped by material. */
export function buildFurniture(items: StagingItem[]) {
  const byMat = new Map<FurnMat, THREE.BufferGeometry[]>();
  items.forEach((item, index) => {
    const [x0, y0, x1, y1] = item.box;
    const sideways = item.facing === "east" || item.facing === "west";
    const W = sideways ? y1 - y0 : x1 - x0;
    const D = sideways ? x1 - x0 : y1 - y0;
    const place = new THREE.Matrix4().makeRotationY(ANGLE[item.facing] ?? 0).setPosition((x0 + x1) / 2, 0, -(y0 + y1) / 2);
    const parts = item.type === "shower" ? showerParts(item) : modelParts(item, W, D, index);
    for (const p of parts) {
      const g = partGeometry(p);
      g.translate(...p.pos);
      if (item.type !== "shower") g.applyMatrix4(place);
      const list = byMat.get(p.mat) ?? [];
      list.push(g);
      byMat.set(p.mat, list);
    }
  });
  const out: Array<{ mat: FurnMat; geometry: THREE.BufferGeometry }> = [];
  for (const [mat, list] of byMat) {
    const merged = mergeGeometries(list.map((g) => (g.index ? g.toNonIndexed() : g)), false);
    list.forEach((g) => g.dispose());
    if (merged) out.push({ mat, geometry: merged });
  }
  return out;
}

/** Showers are drawn in world space: a tray plus glass on the sides the spec names. */
function showerParts(item: StagingItem): Part[] {
  const [x0, y0, x1, y1] = item.box;
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, w = x1 - x0, d = y1 - y0;
  const parts: Part[] = [{ shape: "box", size: [w, 0.02, d], pos: [cx, 0.01, -cy], mat: "stone" }];
  const sides = String(item.glass ?? "").split(",").map((s) => s.trim());
  const panel = (sw: number, sd: number, px: number, py: number): Part => ({ shape: "box", size: [sw, 2.0, sd], pos: [px, 1.0, -py], mat: "glass" });
  if (sides.includes("south")) parts.push(panel(w, 0.01, cx, y0));
  if (sides.includes("north")) parts.push(panel(w, 0.01, cx, y1));
  if (sides.includes("west")) parts.push(panel(0.01, d, x0, cy));
  if (sides.includes("east")) parts.push(panel(0.01, d, x1, cy));
  parts.push({ shape: "cyl", size: [0.12, 0.02, 0.12], pos: [cx, 2.1, -cy], mat: "steel" });
  return parts;
}

export function Furniture({ items }: { items: StagingItem[] }) {
  const meshes = useMemo(() => buildFurniture(items), [items]);
  const mats = furnitureMaterials();
  return (
    <group name="furniture">
      {meshes.map(({ mat, geometry }) => (
        <mesh key={mat} geometry={geometry} material={mats[mat]} castShadow={mat !== "rug" && mat !== "glass"} receiveShadow />
      ))}
    </group>
  );
}
