// The shared U-stair between two levels, inside the stair box from the spec.
// Flight A climbs from the back landing toward the street, a mid landing turns,
// flight B climbs back to the next level's back landing (architecture.md §6).
import { useMemo } from "react";
import { useDesign } from "../../spec/DesignContext";
import { mergeSolids, type Solid } from "../boxes";
import type { Materials } from "../style";

const LANDING = 1.5; // back landing depth, kept in the slab (levelModel)
const MID = 1.2; // mid landing depth, equal to the flight width
const MAX_RISER = 0.18;

export function Stair({ from, to, mats, review }: { from: number; to: number; mats: Materials; review: boolean }) {
  const design = useDesign();
  const geo = useMemo(() => {
    const box = design.stair;
    const { structure } = design;
    if (!box) return null;
    const [x0, y0, x1, y1] = box;
    const lane = (x1 - x0 - 0.1) / 2;
    const runStart = y0 + MID, runEnd = y1 - LANDING, run = runEnd - runStart;
    const rise = to - from, half = rise / 2;
    const n = Math.max(2, Math.ceil(half / MAX_RISER));
    const step = half / n, tread = run / n;
    const solids: Solid[] = [];
    for (let k = 1; k <= n; k++) {
      // flight A: lane 1, from back (runEnd) toward the front, top at k*step
      solids.push({ box: [x0, runEnd - k * tread, x0 + lane, runEnd - (k - 1) * tread], z0: Math.max(0, k * step - 0.3), z1: k * step });
      // flight B: lane 2, from the front back again, from half up to rise
      solids.push({ box: [x1 - lane, runStart + (k - 1) * tread, x1 - lane + lane, runStart + k * tread], z0: half + k * step - 0.3, z1: half + k * step });
    }
    solids.push({ box: [x0, y0, x1, y0 + MID], z0: half - structure.slab, z1: half }); // mid landing
    return mergeSolids(solids);
  }, [from, to, design]);
  if (!geo) return null;
  return (
    <>
      <mesh geometry={geo} material={mats.floor} castShadow receiveShadow />
      {review && <mesh geometry={geo} material={mats.review} renderOrder={10} />}
    </>
  );
}
