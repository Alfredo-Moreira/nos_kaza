// Doors and windows of one level, per the spec's opening types:
// - sliders, slider walls, kitchen windows, frosted strips: a dark-bronze frame with sliding
//   panels on two tracks (stiles, rails, glass); frosted glass where the spec says so;
// - glass doors: one framed glass leaf with a pull bar;
// - apartment and front entries: a closed wood-look leaf in a slim bronze frame, a pull bar
//   outside and a lever inside (the front door has its frosted glass insert);
// - hinged interior doors: flush leaves painted the wall colour, open 90° to the side the
//   spec swings them, with lever handles; pocket doors show only their edge in the wall;
// - composite-slat screens on the windows that have them, half drawn across the glass;
// - child-safe guards (french_1.30) outside the glass.
// Rendered inside the level's "walls" group, so the floor cut-away shortens them too.
import { useEffect, useMemo } from "react";
import type { LevelModel, Opening3D } from "../../geometry/levelModel";
import type { Box } from "../../spec/read";
import { guardBars, mergeSolids, type Solid } from "../boxes";
import { openingInfo } from "../openingInfo";
import { type Materials, visual } from "../style";

/** A solid aligned with an opening: `a` runs along the wall, `c` across it (spec coords). */
function along(o: Opening3D, a0: number, a1: number, c0: number, c1: number, z0: number, z1: number): Solid {
  const [ca, cb] = c0 < c1 ? [c0, c1] : [c1, c0];
  const [aa, ab] = a0 < a1 ? [a0, a1] : [a1, a0];
  const box: Box = o.axis === "x" ? [aa, ca, ab, cb] : [ca, aa, cb, ab];
  return { box, z0, z1 };
}

interface Buckets { frame: Solid[]; glass: Solid[]; frosted: Solid[]; paint: Solid[]; wood: Solid[] }

function slidingPanels(o: Opening3D, b: Buckets, n: number, frosted: boolean) {
  const f = visual.frame, s = visual.sash;
  const mid = o.line + (o.outward * o.thick) / 2;
  const { a0, a1, sill, head } = o;
  // outer frame: jambs, head and a sill (or a flush threshold track for floor-to-ceiling glass)
  b.frame.push(along(o, a0, a0 + f, mid - 0.05, mid + 0.05, sill, head));
  b.frame.push(along(o, a1 - f, a1, mid - 0.05, mid + 0.05, sill, head));
  b.frame.push(along(o, a0, a1, mid - 0.05, mid + 0.05, head - f, head));
  b.frame.push(along(o, a0, a1, mid - 0.05, mid + 0.05, sill, sill + (sill > 0 ? f : 0.02)));
  if (sill > 0) {
    // exterior sill flashing
    const out = o.line + o.outward * o.thick;
    b.frame.push(along(o, a0 - 0.03, a1 + 0.03, out - o.outward * 0.04, out + o.outward * 0.05, sill - 0.03, sill));
  }
  const inner = a1 - a0 - 2 * f, step = inner / n, lap = 0.03;
  const z0 = sill + (sill > 0 ? f : 0.02), z1 = head - f;
  for (let i = 0; i < n; i++) {
    const pa0 = Math.max(a0 + f, a0 + f + i * step - lap / 2), pa1 = Math.min(a1 - f, a0 + f + (i + 1) * step + lap / 2);
    const c = mid + o.outward * (i % 2 ? 0.022 : -0.022);
    const c0 = c - 0.018, c1 = c + 0.018;
    b.frame.push(along(o, pa0, pa0 + s, c0, c1, z0, z1), along(o, pa1 - s, pa1, c0, c1, z0, z1));
    b.frame.push(along(o, pa0, pa1, c0, c1, z0, z0 + s * 1.4), along(o, pa0, pa1, c0, c1, z1 - s, z1));
    (frosted ? b.frosted : b.glass).push(along(o, pa0 + s, pa1 - s, c - 0.005, c + 0.005, z0 + s * 1.4, z1 - s));
    // a slim pull on the inside of each sliding panel
    if (n > 1 && head - sill > 1.5) {
      const pa = i % 2 ? pa0 + s + 0.03 : pa1 - s - 0.05;
      b.frame.push(along(o, pa, pa + 0.02, c - o.outward * 0.045, c - o.outward * 0.018, 0.85, 1.25));
    }
  }
}

function build(model: LevelModel): Buckets {
  const b: Buckets = { frame: [], glass: [], frosted: [], paint: [], wood: [] };
  for (const o of model.openings) {
    const info = openingInfo(model, o);
    const { a0, a1, head } = o;
    // doors start at their sill: 0, or a landing above the floor (a stair's street door)
    const s = info.isDoor ? o.sill : 0;
    const W = a1 - a0;
    const inner = o.line, outer = o.line + o.outward * o.thick, mid = (inner + outer) / 2;
    const hingeA = info.hinge === "a0" ? a0 : a1, dirA = info.hinge === "a0" ? 1 : -1; // from hinge toward the free edge
    if (o.kind === "glass" && !info.isDoor) {
      const n = Math.max(2, Math.round(W / 1.2));
      slidingPanels(o, b, n, o.frosted);
    } else if (o.kind === "glass") {
      // framed glass door, closed, with a long pull bar on both faces near the free edge
      const f = 0.05, st = 0.07;
      b.frame.push(along(o, a0, a0 + f, mid - 0.05, mid + 0.05, s, head), along(o, a1 - f, a1, mid - 0.05, mid + 0.05, s, head), along(o, a0, a1, mid - 0.05, mid + 0.05, head - f, head));
      const la0 = a0 + f, la1 = a1 - f, c0 = mid - 0.025, c1 = mid + 0.025;
      b.frame.push(along(o, la0, la0 + st, c0, c1, s, head - f), along(o, la1 - st, la1, c0, c1, s, head - f));
      b.frame.push(along(o, la0, la1, c0, c1, s, s + 0.12), along(o, la0, la1, c0, c1, head - f - st, head - f));
      b.glass.push(along(o, la0 + st, la1 - st, mid - 0.005, mid + 0.005, s + 0.12, head - f - st));
      const free = info.hinge === "a0" ? la1 - st - 0.08 : la0 + st + 0.06;
      for (const side of [-1, 1]) b.frame.push(along(o, free, free + 0.022, mid + side * 0.03, mid + side * 0.06, s + 0.75, s + 1.55));
    } else if (o.kind === "entry") {
      // solid wood-look leaf in a slim bronze frame
      const f = 0.045;
      b.frame.push(along(o, a0, a0 + f, mid - 0.06, mid + 0.06, s, head), along(o, a1 - f, a1, mid - 0.06, mid + 0.06, s, head), along(o, a0, a1, mid - 0.06, mid + 0.06, head - f, head));
      const la0 = a0 + f + 0.004, la1 = a1 - f - 0.004, lz = head - f - 0.004;
      const c0 = mid - 0.03, c1 = mid + 0.03;
      if (info.type === "front_entry") {
        // a vertical frosted glass insert near the hinge side
        const i0 = info.hinge === "a0" ? la0 + 0.16 : la1 - 0.3, i1 = i0 + 0.14;
        b.wood.push(along(o, la0, i0, c0, c1, s, lz), along(o, i1, la1, c0, c1, s, lz));
        b.wood.push(along(o, i0, i1, c0, c1, s, s + 0.35), along(o, i0, i1, c0, c1, lz - 0.3, lz));
        b.frosted.push(along(o, i0, i1, mid - 0.006, mid + 0.006, s + 0.35, lz - 0.3));
      } else {
        b.wood.push(along(o, la0, la1, c0, c1, s, lz));
      }
      // outside: a long vertical pull bar on stand-offs; inside: a lever
      const free = info.hinge === "a0" ? la1 - 0.12 : la0 + 0.1;
      const out = o.outward;
      const pullTop = s + (info.type === "front_entry" ? 1.7 : 1.45);
      b.frame.push(along(o, free, free + 0.025, mid + out * 0.07, mid + out * 0.095, s + 0.55, pullTop));
      for (const z of [s + 0.65, pullTop - 0.1]) b.frame.push(along(o, free + 0.005, free + 0.02, mid + out * 0.03, mid + out * 0.07, z, z + 0.015));
      b.frame.push(along(o, free, free + 0.05, mid - out * 0.03, mid - out * 0.04, s + visual.handle - 0.03, s + visual.handle + 0.04));
      b.frame.push(along(o, free + (info.hinge === "a0" ? -0.1 : 0), free + (info.hinge === "a0" ? 0.04 : 0.14), mid - out * 0.04, mid - out * 0.085, s + visual.handle, s + visual.handle + 0.018));
    } else if (o.kind === "door") {
      // flush hinged leaf, open 90° on its swing side, hanging from the hinge end
      const swingOut = info.swing === "out";
      const face = swingOut ? outer : inner;
      const dir = swingOut ? o.outward : -o.outward; // across the wall, into the swing side
      const t = visual.doorLeaf, len = W - 0.02;
      const la = dirA > 0 ? [hingeA + 0.005, hingeA + 0.005 + t] : [hingeA - 0.005 - t, hingeA - 0.005];
      b.paint.push(along(o, la[0], la[1], face + dir * 0.01, face + dir * len, s, head - 0.005));
      // lever handles on both faces, near the free edge, pointing back toward the hinge
      const edge = face + dir * (len - 0.07);
      for (const side of [-1, 1]) {
        const fa = side < 0 ? la[0] : la[1];
        const hz = s + visual.handle;
        b.frame.push(along(o, fa + side * 0.012, fa, edge - 0.03, edge + 0.03, hz - 0.03, hz + 0.03));
        b.frame.push(along(o, fa + side * 0.05, fa + side * 0.035, edge, edge - dir * 0.13, hz - 0.009, hz + 0.009));
        b.frame.push(along(o, fa + side * 0.05, fa, edge - 0.009, edge + 0.009, hz - 0.009, hz + 0.009));
      }
    } else if (info.type === "pocket") {
      // the leaf is inside the wall; its edge and a recessed pull show at the jamb
      const ea = dirA > 0 ? [a0, a0 + 0.035] : [a1 - 0.035, a1];
      b.paint.push(along(o, ea[0], ea[1], mid - 0.02, mid + 0.02, s, head - 0.005));
      const pa = dirA > 0 ? ea[1] - 0.004 : ea[0];
      b.frame.push(along(o, pa, pa + 0.004, mid - 0.012, mid + 0.012, s + visual.handle - 0.06, s + visual.handle + 0.06));
    }

    if (info.screen && o.kind === "glass") {
      // sliding composite-slat screen outside the glass, on a bronze track, half drawn
      const c0 = outer + o.outward * 0.045, c1 = outer + o.outward * 0.075, cm = (c0 + c1) / 2;
      b.frame.push(along(o, a0, a1, cm - o.outward * 0.03, cm + o.outward * 0.03, head, head + 0.05));
      b.frame.push(along(o, a0, a1, cm - o.outward * 0.02, cm + o.outward * 0.02, 0, 0.02));
      const s0 = a0 + W / 2, s1 = a1, fr = 0.04, z0 = o.sill + 0.02, z1 = head;
      b.frame.push(along(o, s0, s0 + fr, c0, c1, z0, z1), along(o, s1 - fr, s1, c0, c1, z0, z1));
      b.frame.push(along(o, s0, s1, c0, c1, z0, z0 + fr), along(o, s0, s1, c0, c1, z1 - fr, z1));
      for (let a = s0 + fr + visual.slatGap; a + visual.slat <= s1 - fr; a += visual.slat + visual.slatGap) {
        b.wood.push(along(o, a, a + visual.slat, c0 + o.outward * 0.004, c1 - o.outward * 0.004, z0 + fr, z1 - fr));
      }
    }
    if (o.guard) {
      const line = o.line + o.outward * (o.thick + 0.06);
      b.frame.push(...guardBars(o.axis, line, o.a0, o.a1, 0, 1.3, visual.guardBar, visual.guardGap));
    }
  }
  return b;
}

export function Openings({ model, mats }: { model: LevelModel; mats: Materials }) {
  const geo = useMemo(() => {
    const b = build(model);
    return { frame: mergeSolids(b.frame), glass: mergeSolids(b.glass), frosted: mergeSolids(b.frosted), paint: mergeSolids(b.paint), wood: mergeSolids(b.wood) };
  }, [model]);
  useEffect(() => () => Object.values(geo).forEach((g) => g?.dispose()), [geo]);
  return (
    <>
      {geo.frame && <mesh geometry={geo.frame} material={mats.bronze} castShadow />}
      {geo.paint && <mesh geometry={geo.paint} material={mats.doorPaint} castShadow receiveShadow />}
      {geo.wood && <mesh geometry={geo.wood} material={mats.teak} castShadow receiveShadow />}
      {geo.glass && <mesh geometry={geo.glass} material={mats.glass} />}
      {geo.frosted && <mesh geometry={geo.frosted} material={mats.frosted} />}
    </>
  );
}
