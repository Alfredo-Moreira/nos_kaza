// Street, sidewalk, the front strip at street level and a dashed lot outline.
// Boundary and street wall heights are not in the spec yet (open question), so the
// lot edge is shown as an outline rather than as walls.
import { Line } from "@react-three/drei";
import { useMemo } from "react";
import { useDesign } from "../../spec/DesignContext";
import { mergeSolids } from "../boxes";
import { type Materials, palette } from "../style";

export function Site({ mats }: { mats: Materials }) {
  const { lot, rampChannel } = useDesign();
  const [lx, ly] = lot.origin;
  const [lw, ld] = lot.size;
  const geo = useMemo(() => {
    const rx = rampChannel?.[0] ?? lx + lw;
    return {
      strip: mergeSolids([{ box: [lx, ly, rx, 0], z0: -0.1, z1: 0 }]),
      sidewalk: mergeSolids([{ box: [lx - 30, ly - 2.2, lx + lw + 30, ly], z0: -0.1, z1: 0.04 }]),
      street: mergeSolids([{ box: [lx - 30, ly - 11, lx + lw + 30, ly - 2.2], z0: -0.12, z1: -0.08 }]),
      ground: mergeSolids([{ box: [lx - 30, ly + ld, lx + lw + 30, ly + ld + 30], z0: -0.12, z1: -0.1 }, { box: [lx - 30, ly, lx, ly + ld], z0: -0.12, z1: -0.1 }, { box: [lx + lw, ly, lx + lw + 30, ly + ld], z0: -0.12, z1: -0.1 }]),
    };
  }, [lx, ly, lw, ld, rampChannel]);
  const outline: Array<[number, number, number]> = [
    [lx, 0.02, -ly], [lx + lw, 0.02, -ly], [lx + lw, 0.02, -(ly + ld)], [lx, 0.02, -(ly + ld)], [lx, 0.02, -ly],
  ];
  return (
    <group>
      {geo.strip && <mesh geometry={geo.strip} material={mats.sidewalk} receiveShadow />}
      {geo.sidewalk && <mesh geometry={geo.sidewalk} material={mats.sidewalk} receiveShadow />}
      {geo.street && <mesh geometry={geo.street} material={mats.street} receiveShadow />}
      {geo.ground && <mesh geometry={geo.ground} material={mats.ground} receiveShadow />}
      <Line points={outline} color={palette.bronze} lineWidth={1.5} dashed dashSize={0.4} gapSize={0.25} />
    </group>
  );
}
