// Helpers to turn spec-space boxes into merged three.js geometry.
// Spec x -> three x, spec y -> three -z, height -> three y (architecture.md §3).
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import type { Box } from "../spec/read";

export interface Solid {
  box: Box;
  z0: number;
  z1: number;
}

export function solidGeometry({ box, z0, z1 }: Solid): THREE.BufferGeometry {
  const g = new THREE.BoxGeometry(box[2] - box[0], z1 - z0, box[3] - box[1]);
  g.translate((box[0] + box[2]) / 2, (z0 + z1) / 2, -(box[1] + box[3]) / 2);
  return g;
}

export function mergeSolids(solids: Solid[]): THREE.BufferGeometry | null {
  const parts = solids.filter((s) => s.box[2] > s.box[0] && s.box[3] > s.box[1] && s.z1 > s.z0).map(solidGeometry);
  if (!parts.length) return null;
  const merged = mergeGeometries(parts, false);
  parts.forEach((p) => p.dispose());
  return merged;
}

/** Vertical bars along a line, e.g. a child-safe guard. */
export function guardBars(axis: "x" | "y", line: number, a0: number, a1: number, z0: number, height: number, bar: number, gap: number): Solid[] {
  const out: Solid[] = [];
  const pitch = bar + gap;
  for (let a = a0; a <= a1 - bar + 1e-6; a += pitch) {
    const box: Box = axis === "x" ? [a, line - bar / 2, a + bar, line + bar / 2] : [line - bar / 2, a, line + bar / 2, a + bar];
    out.push({ box, z0, z1: z0 + height });
  }
  // top rail
  const rail: Box = axis === "x" ? [a0, line - 0.025, a1, line + 0.025] : [line - 0.025, a0, line + 0.025, a1];
  out.push({ box: rail, z0: z0 + height - 0.04, z1: z0 + height });
  return out;
}
