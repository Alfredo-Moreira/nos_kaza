// An open straight stair: floating treads along its box, climbing toward `rises`, with a
// solid kid-safe guard on the open side. Used for a design's main stair when the spec gives
// it a direction (design-2's living-room stair) and for outdoor roof stairs.
import { useEffect, useMemo } from "react";
import * as THREE from "three";
import type { LevelModel } from "../../geometry/levelModel";
import type { Side } from "../../spec/design";
import { useDesign } from "../../spec/DesignContext";
import type { Box } from "../../spec/read";
import { mergeSolids, metreUVs, type Solid } from "../boxes";
import type { Materials } from "../style";

const MAX_RISER = 0.18;
const TREAD_T = 0.06;

export interface Flight {
  box: Box;
  rises: Side;
  tread: number;
  rise: number; // height climbed, metres
  /** Cross-axis coordinate of the open side, where the guard goes (none if undefined). */
  guardAt?: number;
  guardH?: number;
}

/** The treads (as solids in level coordinates) and the guard panel (as a geometry). */
export function flightGeometry({ box, rises, tread, rise, guardAt, guardH = 1.0 }: Flight) {
  const alongY = rises === "north" || rises === "south";
  const n = Math.max(2, Math.ceil(rise / MAX_RISER - 1e-6));
  const step = rise / n;
  const run = (n - 1) * tread; // the last riser lands on the floor above
  const [lo, hi] = alongY ? [box[1], box[3]] : [box[0], box[2]];
  const up = rises === "north" || rises === "east" ? 1 : -1;
  const foot = up > 0 ? hi - run : lo + run; // the top of the flight is on the `rises` side
  const at = (d: number) => foot + up * d; // position along the run, d from the foot
  const [c0, c1] = alongY ? [box[0] + 0.01, box[2] - 0.01] : [box[1] + 0.01, box[3] - 0.01];
  const treads: Solid[] = [];
  for (let k = 1; k < n; k++) {
    const a = at((k - 1) * tread), b = at(k * tread);
    const [a0, a1] = [Math.min(a, b), Math.max(a, b)];
    treads.push({ box: alongY ? [c0, a0, c1, a1] : [a0, c0, a1, c1], z0: k * step - TREAD_T, z1: k * step });
  }
  let guard: THREE.BufferGeometry | null = null;
  if (guardAt !== undefined) {
    // a parallelogram panel from the foot to the top, guardH above the treads' nosings
    const slope = step / tread;
    const shape = new THREE.Shape([
      new THREE.Vector2(0, 0), new THREE.Vector2(run + tread, (run + tread) * slope),
      new THREE.Vector2(run + tread, (run + tread) * slope + guardH), new THREE.Vector2(0, guardH),
    ]);
    const g = new THREE.ExtrudeGeometry(shape, { depth: 0.04, bevelEnabled: false });
    // local x -> along the climb, local y -> up, local z -> across (three.js: spec y is -z)
    const along = alongY ? new THREE.Vector3(0, 0, -up) : new THREE.Vector3(up, 0, 0);
    const vertical = new THREE.Vector3(0, 1, 0);
    const across = new THREE.Vector3().crossVectors(along, vertical);
    const start = at(-tread);
    const origin = alongY ? new THREE.Vector3(guardAt, 0, -start) : new THREE.Vector3(start, 0, -guardAt);
    origin.addScaledVector(across, -0.02);
    g.applyMatrix4(new THREE.Matrix4().makeBasis(along, vertical, across).setPosition(origin));
    guard = metreUVs(g);
  }
  return { treads, guard };
}

/** The side of the stair box that isn't against a wall, as a cross-axis coordinate. */
export function openSide(box: Box, rises: Side, walls: Box[]): number | undefined {
  const alongY = rises === "north" || rises === "south";
  const mid = alongY ? (box[1] + box[3]) / 2 : (box[0] + box[2]) / 2;
  const inWall = (x: number, y: number) => walls.some((w) => x > w[0] && x < w[2] && y > w[1] && y < w[3]);
  const sides = alongY ? [box[0], box[2]] : [box[1], box[3]];
  const touching = sides.map((s, i) => {
    const p = s + (i === 0 ? -0.05 : 0.05);
    return alongY ? inWall(p, mid) : inWall(mid, p);
  });
  if (touching[0] && !touching[1]) return sides[1];
  if (touching[1] && !touching[0]) return sides[0];
  return undefined;
}

export function StraightStair({ model, from, to, mats, review }: { model: LevelModel; from: number; to: number; mats: Materials; review: boolean }) {
  const design = useDesign();
  const geo = useMemo(() => {
    const box = design.stair, spec = design.stairSpec;
    if (!box || !spec?.rises) return null;
    const guardAt = openSide(box, spec.rises, model.plan);
    const { treads, guard } = flightGeometry({ box, rises: spec.rises, tread: spec.tread, rise: to - from, guardAt, guardH: 1.0 });
    return { treads: mergeSolids(treads), guard };
  }, [design, model, from, to]);
  useEffect(() => () => { geo?.treads?.dispose(); geo?.guard?.dispose(); }, [geo]);
  if (!geo) return null;
  return (
    <>
      {geo.treads && <mesh geometry={geo.treads} material={mats.woodFloor} castShadow receiveShadow />}
      {geo.guard && <mesh geometry={geo.guard} material={mats.render} castShadow receiveShadow />}
      {review && geo.treads && <mesh geometry={geo.treads} material={mats.review} renderOrder={10} />}
    </>
  );
}
