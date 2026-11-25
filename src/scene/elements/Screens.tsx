// A level's slat screens and gates (the spec's `screens` list): vertical teak-tone slats
// between two points, with a slim dark-bronze frame (top and bottom rails, end posts).
// Used for brise-soleil veils on a loggia and for slatted gates. `kind: basalt` makes a solid
// dark basalt cladding panel instead (a stone base on a façade, the carport's walls), and
// `kind: wall` a rendered fin of the given `depth` (the ends of a loggia). Rendered in the level's
// "walls" group, so the floor cut-away shortens them with the walls.
import { useEffect, useMemo } from "react";
import { levelScreens, type LevelModel } from "../../geometry/levelModel";
import type { Box } from "../../spec/read";
import { mergeSolids, type Solid } from "../boxes";
import { type Materials, visual } from "../style";

const DEPTH = 0.05; // slat depth across the screen
const RAIL = 0.04;

export function Screens({ model, mats, review }: { model: LevelModel; mats: Materials; review: boolean }) {
  const geo = useMemo(() => {
    const slats: Solid[] = [], frame: Solid[] = [], stone: Solid[] = [], fins: Solid[] = [], proposed: Solid[] = [];
    for (const s of levelScreens(model.level)) {
      const depth = s.kind === "slats" ? DEPTH : s.depth;
      const c0 = s.line - depth / 2, c1 = s.line + depth / 2;
      const box = (a0: number, a1: number, d0 = c0, d1 = c1): Box => (s.axis === "x" ? [a0, d0, a1, d1] : [d0, a0, d1, a1]);
      if (s.kind !== "slats") {
        // a solid panel, no frame: basalt cladding or a rendered fin
        (s.kind === "basalt" ? stone : fins).push({ box: box(s.a0, s.a1), z0: s.z0, z1: s.z1 });
        if (s.proposed) proposed.push({ box: box(s.a0, s.a1, c0 - 0.02, c1 + 0.02), z0: s.z0, z1: s.z1 });
        continue;
      }
      frame.push({ box: box(s.a0, s.a1, c0 - 0.01, c1 + 0.01), z0: s.z1 - RAIL, z1: s.z1 });
      frame.push({ box: box(s.a0, s.a1, c0 - 0.01, c1 + 0.01), z0: s.z0, z1: s.z0 + RAIL });
      frame.push({ box: box(s.a0, s.a0 + RAIL), z0: s.z0, z1: s.z1 }, { box: box(s.a1 - RAIL, s.a1), z0: s.z0, z1: s.z1 });
      for (let a = s.a0 + RAIL + visual.slatGap; a + visual.slat <= s.a1 - RAIL; a += visual.slat + visual.slatGap) {
        slats.push({ box: box(a, a + visual.slat), z0: s.z0 + RAIL, z1: s.z1 - RAIL });
      }
      if (s.proposed) proposed.push({ box: box(s.a0, s.a1, c0 - 0.02, c1 + 0.02), z0: s.z0, z1: s.z1 });
    }
    return { slats: mergeSolids(slats), frame: mergeSolids(frame), stone: mergeSolids(stone), fins: mergeSolids(fins), proposed: mergeSolids(proposed) };
  }, [model]);
  useEffect(() => () => Object.values(geo).forEach((g) => g?.dispose()), [geo]);
  return (
    <>
      {geo.slats && <mesh geometry={geo.slats} material={mats.teak} castShadow receiveShadow />}
      {geo.frame && <mesh geometry={geo.frame} material={mats.bronze} castShadow />}
      {geo.stone && <mesh geometry={geo.stone} material={mats.basalt} castShadow receiveShadow />}
      {geo.fins && <mesh geometry={geo.fins} material={mats.render} castShadow receiveShadow />}
      {review && geo.proposed && <mesh geometry={geo.proposed} material={mats.review} renderOrder={10} />}
    </>
  );
}
