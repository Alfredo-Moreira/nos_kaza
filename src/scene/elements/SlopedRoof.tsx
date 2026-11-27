// The parts of a roof that aren't flat: a single-slope roof over a double-height room (its
// slab, the triangular infill on the walls along its sides, and the face at its high edge),
// plus skylights over rooms the spec lists. Drawn in the roof group: z = 0 is the top of the
// flat roof slab, so the top floor's walls end at z = -slab. SlopedPart draws the same slope
// for a numbered level's `sloped_part` (the roof of the level below, beside a roof terrace),
// in that level's group, so it lifts away with it when a lower floor is opened.
// Parts of a `sloped_parts` list may opt in to more (fittedSlope): walls of the floor below that
// rise to meet the slope, a glazed clerestory in the high face, and solar panels laid flush on it.
import { useEffect, useMemo } from "react";
import * as THREE from "three";
import { highFace, type RoofModel, type SlopedRoof as Slope, type WallPiece } from "../../geometry/levelModel";
import { PANEL, slopeFraction, slopePanels } from "../../geometry/roofLayout";
import { useDesign } from "../../spec/DesignContext";
import { type Box, roomBox, val } from "../../spec/read";
import { mergeSolids, metreUVs, type Solid } from "../boxes";
import type { Materials } from "../style";
import { mergeAll } from "./Outdoor";

/** A slab of constant vertical thickness whose top rises from 0 to `rise` across `box`. */
function tiltedSlab(box: Box, fallsTo: string, rise: number, thick: number) {
  const [x0, y0, x1, y1] = box;
  const w = x1 - x0, d = y1 - y0;
  const g = new THREE.BoxGeometry(w, thick, d);
  const pos = g.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const lx = pos.getX(i), lz = pos.getZ(i);
    // three.js z = -spec y, so local z = -d/2 is the north (high spec y) edge
    const t = fallsTo === "north" ? (lz + d / 2) / d : fallsTo === "south" ? (d / 2 - lz) / d : fallsTo === "east" ? (w / 2 - lx) / w : (lx + w / 2) / w;
    pos.setY(i, pos.getY(i) + t * rise);
  }
  g.computeVertexNormals();
  g.translate((x0 + x1) / 2, -thick / 2, -(y0 + y1) / 2);
  return metreUVs(g);
}

/** A right triangle standing on a wall line: full height `h` at one end, nothing at the other. */
function gable(axisY: boolean, line: number, thick: number, from: number, to: number, highAt: number, base: number, h: number) {
  const shape = new THREE.Shape([new THREE.Vector2(from, 0), new THREE.Vector2(to, 0), new THREE.Vector2(highAt, h)]);
  const g = new THREE.ExtrudeGeometry(shape, { depth: thick, bevelEnabled: false });
  // shape x runs along the wall (spec y or x), shape y is up, extrusion is across the wall
  const m = axisY
    ? new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 0, -1), new THREE.Vector3(0, 1, 0), new THREE.Vector3(1, 0, 0)).setPosition(line, base, 0)
    : new THREE.Matrix4().makeBasis(new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, 0, 1)).setPosition(0, base, -line - thick);
  g.applyMatrix4(m);
  return metreUVs(g);
}

/** A single-slope roof over `s.box`: the tilted slab, the triangles on the walls along its
 * sides, and the face at its high edge. z = 0 is the flat roof (or terrace floor) beside it. */
export function slopeGeometry(s: Slope, structure: { slab: number; exterior: number; interior: number }) {
  const parts: THREE.BufferGeometry[] = [];
  const solids: Solid[] = [];
  const [x0, y0, x1, y1] = s.box;
  const slab = structure.slab, ext = structure.exterior, int = structure.interior;
  // the slab spans the side walls too (the inner side wall stands just outside the box)
  const alongY = s.fallsTo === "north" || s.fallsTo === "south";
  const box: Box = alongY ? [x0, y0, x1 + int, y1] : [x0, y0, x1, y1 + int];
  parts.push(tiltedSlab(box, s.fallsTo, s.rise, slab));
  // triangles on the side walls, from the top floor's wall top up to the slab's underside
  const base = -slab;
  if (alongY) {
    const high = s.fallsTo === "north" ? y0 : y1, low = s.fallsTo === "north" ? y1 : y0;
    parts.push(gable(true, x0, ext, low, high, high, base, s.rise));
    parts.push(gable(true, x1, int, low, high, high, base, s.rise));
    // the face at the high edge, standing on the flat roof next to it
    const yy = high === y0 ? [y0 - ext, y0] : [y1, y1 + ext];
    solids.push({ box: [x0, yy[0], x1 + int, yy[1]], z0: 0, z1: s.rise });
  } else {
    const high = s.fallsTo === "east" ? x0 : x1, low = s.fallsTo === "east" ? x1 : x0;
    parts.push(gable(false, y0, ext, low, high, high, base, s.rise));
    parts.push(gable(false, y1, int, low, high, high, base, s.rise));
    const xx = high === x0 ? [x0 - ext, x0] : [x1, x1 + ext];
    solids.push({ box: [xx[0], y0, xx[1], y1 + int], z0: 0, z1: s.rise });
  }
  return { parts, solids };
}

/** A box whose bottom stays at z0 and whose top follows `top(x, y)` (spec plan coordinates). */
function liftedBox(b: Box, z0: number, top: (x: number, y: number) => number) {
  const g = new THREE.BoxGeometry(b[2] - b[0], 1, b[3] - b[1]);
  g.translate((b[0] + b[2]) / 2, 0.5, -(b[1] + b[3]) / 2);
  const pos = g.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = -pos.getZ(i);
    pos.setY(i, pos.getY(i) > 0.5 ? top(x, y) : z0);
  }
  g.computeVertexNormals();
  return metreUVs(g);
}

export interface FittedSlope {
  parts: THREE.BufferGeometry[]; // render: the slab and the raised walls
  solids: Solid[]; // render: the high face (or the bands around its clerestory)
  glass: Solid[];
  frames: Solid[]; // bronze clerestory frames and mullions
  panels: THREE.BufferGeometry[]; // solar faces, one 0..1 UV set each
  rails: THREE.BufferGeometry[]; // aluminium frames under the panels
}

/** A listed sloped part: the slab over exactly its area; with `infill: walls`, every wall piece
 * below that stands under it rising to the slab's underside; its high face (glazed when it has a
 * `clerestory`); and its flush panels. z = 0 is the flat roof beside it; the walls below end at
 * z = -slab. */
export function fittedSlope(s: Slope, structure: { slab: number; exterior: number }, walls: WallPiece[]): FittedSlope {
  const out: FittedSlope = { parts: [], solids: [], glass: [], frames: [], panels: [], rails: [] };
  const slab = structure.slab, ext = structure.exterior;
  const [x0, y0, x1, y1] = s.box;
  const alongY = s.fallsTo === "north" || s.fallsTo === "south";
  out.parts.push(tiltedSlab(s.box, s.fallsTo, s.rise, slab));
  // the slab's underside, above the walls' tops
  const underside = (x: number, y: number) => -slab + slopeFraction(s, x, y) * s.rise;
  if (s.fitWalls) {
    for (const w of walls) {
      const b: Box = [Math.max(w.box[0], x0), Math.max(w.box[1], y0), Math.min(w.box[2], x1), Math.min(w.box[3], y1)];
      if (b[2] - b[0] < 0.005 || b[3] - b[1] < 0.005) continue;
      const highest = Math.max(underside(b[0], b[1]), underside(b[2], b[3]), underside(b[0], b[3]), underside(b[2], b[1]));
      if (highest < -slab + 0.01) continue; // along the low edge there is nothing to fill
      out.parts.push(liftedBox(b, -slab, underside));
    }
  }
  // the face at the high edge, from the flat roof up to the slab's top
  const face = highFace(s, ext);
  if (!s.clerestory) {
    out.solids.push({ box: face, z0: 0, z1: s.rise });
  } else {
    const sill = s.clerestory.sill, head = s.rise - slab;
    const [a0, a1] = alongY ? [face[0], face[2]] : [face[1], face[3]];
    const [c0, c1] = alongY ? [face[1], face[3]] : [face[0], face[2]];
    const along = (b0: number, b1: number, d0: number, d1: number, z0: number, z1: number): Solid =>
      ({ box: alongY ? [b0, d0, b1, d1] : [d0, b0, d1, b1], z0, z1 });
    out.solids.push(along(a0, a1, c0, c1, 0, sill), along(a0, a1, c0, c1, head, s.rise));
    // solid ends over the walls at each end, glass between
    out.solids.push(along(a0, a0 + ext, c0, c1, sill, head), along(a1 - ext, a1, c0, c1, sill, head));
    const g0 = a0 + ext, g1 = a1 - ext, mid = (c0 + c1) / 2;
    out.glass.push(along(g0, g1, mid - 0.01, mid + 0.01, sill, head));
    const bays = Math.max(1, Math.round((g1 - g0) / 1.2));
    for (let k = 0; k <= bays; k++) {
      const m = g0 + ((g1 - g0) * k) / bays;
      out.frames.push(along(Math.max(g0, m - 0.03), Math.min(g1, m + 0.03), mid - 0.04, mid + 0.04, sill, head));
    }
    out.frames.push(along(g0, g1, mid - 0.04, mid + 0.04, sill, sill + 0.05), along(g0, g1, mid - 0.04, mid + 0.04, head - 0.05, head));
  }
  // panels flush on the slope, on low rails
  const depth = alongY ? y1 - y0 : x1 - x0;
  const angle = Math.atan2(s.rise, depth);
  const tilt = s.fallsTo === "south" ? new THREE.Matrix4().makeRotationX(angle)
    : s.fallsTo === "north" ? new THREE.Matrix4().makeRotationX(-angle)
    : s.fallsTo === "west" ? new THREE.Matrix4().makeRotationZ(angle) : new THREE.Matrix4().makeRotationZ(-angle);
  for (const p of slopePanels(s)) {
    const place = new THREE.Matrix4().makeTranslation(p.cx, p.z + 0.1, -p.cy).multiply(tilt);
    const [w, d] = alongY ? [PANEL.w, PANEL.d] : [PANEL.d, PANEL.w];
    out.panels.push(new THREE.BoxGeometry(w - 0.03, 0.035, d - 0.03).applyMatrix4(place));
    const rim = new THREE.BoxGeometry(w, 0.03, d);
    rim.translate(0, -0.02, 0);
    out.rails.push(metreUVs(rim.applyMatrix4(place)));
  }
  return out;
}

/** The meshes of one listed sloped part (shared by the roof and a numbered level's slopes). */
function FittedMeshes({ geo, mats, review, proposed }: { geo: ReturnType<typeof mergeFitted>; mats: Materials; review: boolean; proposed: boolean }) {
  return (
    <group>
      {geo.parts && <mesh geometry={geo.parts} material={mats.render} castShadow receiveShadow />}
      {geo.solids && <mesh geometry={geo.solids} material={mats.render} castShadow receiveShadow />}
      {geo.frames && <mesh geometry={geo.frames} material={mats.bronze} castShadow />}
      {geo.glass && <mesh geometry={geo.glass} material={mats.glass} />}
      {geo.panels && <mesh geometry={geo.panels} material={mats.solar} castShadow receiveShadow />}
      {geo.rails && <mesh geometry={geo.rails} material={mats.aluminium} castShadow />}
      {review && proposed && geo.parts && <mesh geometry={geo.parts} material={mats.review} renderOrder={10} />}
    </group>
  );
}

function mergeFitted(f: FittedSlope) {
  return {
    parts: mergeAll(f.parts), solids: mergeSolids(f.solids), glass: mergeSolids(f.glass), frames: mergeSolids(f.frames),
    panels: mergeAll(f.panels), rails: mergeAll(f.rails),
  };
}

/** Every listed (fitted) part of a list of slopes, merged per material. */
export function FittedSlopes({ slopes, walls, mats, review }: { slopes: Slope[]; walls: WallPiece[]; mats: Materials; review: boolean }) {
  const design = useDesign();
  const geo = useMemo(() => slopes.filter((s) => s.listed).map((s) => ({ s, g: mergeFitted(fittedSlope(s, design.structure, walls)) })), [design, slopes, walls]);
  useEffect(() => () => geo.forEach(({ g }) => Object.values(g).forEach((m) => m?.dispose())), [geo]);
  return <>{geo.map(({ s, g }, i) => <FittedMeshes key={s.id ?? i} geo={g} mats={mats} review={review} proposed={s.proposed} />)}</>;
}

/** A numbered level's `sloped_part`, drawn at that level's floor. */
export function SlopedPart({ slope, mats, review }: { slope: Slope; mats: Materials; review: boolean }) {
  const design = useDesign();
  const geo = useMemo(() => {
    const { parts, solids } = slopeGeometry(slope, design.structure);
    return { parts, solids: mergeSolids(solids) };
  }, [design, slope]);
  useEffect(() => () => { geo.parts.forEach((p) => p.dispose()); geo.solids?.dispose(); }, [geo]);
  return (
    <group>
      {geo.parts.map((p, i) => <mesh key={i} geometry={p} material={mats.render} castShadow receiveShadow />)}
      {geo.solids && <mesh geometry={geo.solids} material={mats.render} castShadow receiveShadow />}
      {review && slope.proposed && geo.parts.map((p, i) => <mesh key={`r${i}`} geometry={p} material={mats.review} renderOrder={10} />)}
    </group>
  );
}

export function SlopedRoof({ roof, mats, review }: { roof: RoofModel; mats: Materials; review: boolean }) {
  const design = useDesign();
  const geo = useMemo(() => {
    const { structure } = design;
    // the single `sloped_part` keeps its own geometry; listed parts are drawn by FittedSlopes
    const s = roof.slopes.find((p) => !p.listed);
    const parts: THREE.BufferGeometry[] = [];
    const solids: Solid[] = [];
    const glass: Solid[] = [];
    const frames: Solid[] = [];
    const collectors: THREE.BufferGeometry[] = [];
    const tanks: THREE.BufferGeometry[] = [];
    if (s) {
      const g = slopeGeometry(s, structure);
      parts.push(...g.parts);
      solids.push(...g.solids);
    }
    // solar water heating: tilted collectors, with the hot-water tank on a frame behind them
    const hw = (roof.level as Record<string, any>).hot_water ?? {};
    for (const c of val<Box[]>(hw.collectors) ?? []) {
      // a box with 0..1 UVs tilted up toward the back, so the cell texture maps once per collector
      const w = c[2] - c[0], d = c[3] - c[1];
      const g = new THREE.BoxGeometry(w, 0.08, d);
      g.rotateX(Math.atan2(0.6, d));
      g.translate((c[0] + c[2]) / 2, 0.65, -(c[1] + c[3]) / 2);
      collectors.push(g);
      for (const [lx, ly] of [[c[0] + 0.05, c[1] + 0.05], [c[2] - 0.1, c[1] + 0.05], [c[0] + 0.05, c[3] - 0.1], [c[2] - 0.1, c[3] - 0.1]]) {
        frames.push({ box: [lx, ly, lx + 0.05, ly + 0.05], z0: 0, z1: ly > c[1] + 0.5 ? 0.9 : 0.3 });
      }
    }
    const tank = val<{ box?: Box }>(hw.tank)?.box;
    if (tank) {
      const r = (tank[3] - tank[1]) / 2, len = tank[2] - tank[0];
      const g = new THREE.CylinderGeometry(r, r, len, 20);
      g.rotateZ(Math.PI / 2);
      g.translate((tank[0] + tank[2]) / 2, 1.05 + r, -(tank[1] + tank[3]) / 2);
      tanks.push(metreUVs(g));
      for (const lx of [tank[0] + 0.1, tank[2] - 0.15]) frames.push({ box: [lx, tank[1] + 0.1, lx + 0.05, tank[3] - 0.1], z0: 0, z1: 1.05 });
    }

    // skylights over the top floor's rooms that the spec lists
    const top = design.house.levels.filter((l) => typeof l.level === "number").sort((a, b) => (b.level as number) - (a.level as number))[0];
    const sky = val<{ rooms?: string[]; size?: [number, number] }>((top as Record<string, any> | undefined)?.skylights);
    for (const id of sky?.rooms ?? []) {
      const room = top?.rooms?.find((r) => r.id === id);
      // the shared stair is not in a level's room list: a roof light over it uses the stair's box
      const b = room ? roomBox(room) : id === (design.stairSpec?.id ?? "shared_stair") ? design.stair : undefined;
      if (!b) continue;
      const [w, d] = sky?.size ?? [0.8, 0.8];
      const cx = (b[0] + b[2]) / 2, cy = (b[1] + b[3]) / 2;
      frames.push({ box: [cx - w / 2 - 0.06, cy - d / 2 - 0.06, cx + w / 2 + 0.06, cy + d / 2 + 0.06], z0: 0, z1: 0.12 });
      glass.push({ box: [cx - w / 2, cy - d / 2, cx + w / 2, cy + d / 2], z0: 0.12, z1: 0.16 });
    }
    const merged = parts.length ? parts : null;
    return { parts: merged, solids: mergeSolids(solids), frames: mergeSolids(frames), glass: mergeSolids(glass), collectors, tanks };
  }, [design, roof]);
  useEffect(() => () => {
    geo.parts?.forEach((p) => p.dispose()); geo.solids?.dispose(); geo.frames?.dispose(); geo.glass?.dispose();
    geo.collectors.forEach((g) => g.dispose()); geo.tanks.forEach((g) => g.dispose());
  }, [geo]);
  return (
    <group>
      {geo.parts?.map((p, i) => <mesh key={i} geometry={p} material={mats.render} castShadow receiveShadow />)}
      {geo.solids && <mesh geometry={geo.solids} material={mats.render} castShadow receiveShadow />}
      {geo.frames && <mesh geometry={geo.frames} material={mats.bronze} castShadow receiveShadow />}
      {geo.glass && <mesh geometry={geo.glass} material={mats.glass} />}
      {geo.collectors.map((g, i) => <mesh key={`c${i}`} geometry={g} material={mats.solar} castShadow receiveShadow />)}
      {geo.tanks.map((g, i) => <mesh key={`t${i}`} geometry={g} material={mats.tank} castShadow receiveShadow />)}
      {review && roof.slopes.some((p) => !p.listed && p.proposed) && geo.parts?.map((p, i) => <mesh key={`r${i}`} geometry={p} material={mats.review} renderOrder={10} />)}
      <FittedSlopes slopes={roof.slopes} walls={roof.topWalls} mats={mats} review={review} />
    </group>
  );
}
