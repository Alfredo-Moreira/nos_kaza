import { Html } from "@react-three/drei";
import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import type { LevelModel, Opening3D } from "../geometry/levelModel";
import { type Box, roomBox, status, structure } from "../spec/read";
import { specFixtureItems, stagingItems, woodFloorRooms } from "../spec/staging";
import { guardBars, mergeSolids, type Solid } from "./boxes";
import { Furniture } from "./elements/Furniture";
import { Outdoor } from "./elements/Outdoor";
import { Stair } from "./elements/Stair";
import { type Materials, visual } from "./style";

interface Props {
  model: LevelModel;
  next?: { elev: number };
  mats: Materials;
  review: boolean;
  labels: boolean;
  furniture: boolean;
}

/** Thin floor overlays with UVs scaled to metres, so one tiled texture fits every room. */
function floorOverlay(boxes: Box[]) {
  const solids = mergeSolids(boxes.map((box) => ({ box, z0: 0, z1: 0.006 })));
  if (!solids) return null;
  const pos = solids.getAttribute("position");
  const uv = solids.getAttribute("uv");
  for (let i = 0; i < uv.count; i++) uv.setXY(i, pos.getX(i) / 1.2, -pos.getZ(i) / 1.2);
  return solids;
}

function paneBox(o: Opening3D, depth: number): Box {
  const c = o.line + (o.outward * o.thick) / 2;
  return o.axis === "x" ? [o.a0, c - depth / 2, o.a1, c + depth / 2] : [c - depth / 2, o.a0, c + depth / 2, o.a1];
}

function frameSolids(o: Opening3D): Solid[] {
  const f = visual.frame;
  const depth = 0.07;
  const [x0, y0, x1, y1] = paneBox(o, depth);
  const jambs: Box[] = o.axis === "x" ? [[x0, y0, x0 + f, y1], [x1 - f, y0, x1, y1]] : [[x0, y0, x1, y0 + f], [x0, y1 - f, x1, y1]];
  return [
    ...jambs.map((box) => ({ box, z0: o.sill, z1: o.head })),
    { box: [x0, y0, x1, y1], z0: o.head - f, z1: o.head },
    ...(o.sill > 0 ? [{ box: [x0, y0, x1, y1] as Box, z0: o.sill, z1: o.sill + f }] : []),
  ];
}

export function Level({ model, next, mats, review, labels, furniture }: Props) {
  const { t } = useTranslation();
  const geo = useMemo(() => {
    const glass: Solid[] = [], frosted: Solid[] = [], frames: Solid[] = [], entries: Solid[] = [], guards: Solid[] = [];
    for (const o of model.openings) {
      if (o.kind === "glass") {
        (o.frosted ? frosted : glass).push({ box: paneBox(o, 0.02), z0: o.sill, z1: o.head });
        frames.push(...frameSolids(o));
      } else if (o.kind === "entry") {
        entries.push({ box: paneBox(o, 0.05), z0: 0, z1: o.head });
      }
      if (o.guard) {
        const line = o.line + o.outward * (o.thick + 0.06);
        guards.push(...guardBars(o.axis, line, o.a0, o.a1, 0, 1.3, visual.guardBar, visual.guardGap));
      }
    }
    // Spec finishes: wood-look floors in the private rooms; the basalt feature wall in the living room.
    const wood = new Set(woodFloorRooms());
    const woodBoxes = model.rooms.filter((r) => wood.has(r.id) && r.box).map((r) => r.box!);
    const basalt: Solid[] = [];
    if ((model.level.fixtures ?? []).some((f) => f.type === "basalt_feature_wall")) {
      const hobby = model.level.rooms?.find((r) => r.id === "hobby");
      const hb = hobby ? roomBox(hobby) : undefined;
      if (hb) basalt.push({ box: [hb[2] + structure.interior, hb[1], hb[2] + structure.interior + 0.04, hb[3]], z0: 0, z1: model.wallH });
    }
    const reviewSolids: Solid[] = [];
    for (const r of model.rooms) if (r.proposed && r.box && r.id !== "shared_stair") reviewSolids.push({ box: r.box, z0: 0.01, z1: 0.06 });
    for (const o of model.openings) if (o.proposed) reviewSolids.push({ box: paneBox(o, o.thick + 0.04), z0: o.sill, z1: o.head });
    for (const f of model.level.fixtures ?? []) {
      if (status(f) !== "proposed") continue;
      if (f.from && f.to) reviewSolids.push({ box: [f.from[0], f.from[1], f.to[0], f.to[1]], z0: 0, z1: 0.95 });
    }
    return {
      slab: mergeSolids(model.slab.map((box) => ({ box, z0: -structure.slab, z1: 0 }))),
      walls: mergeSolids(model.walls),
      glass: mergeSolids(glass),
      frosted: mergeSolids(frosted),
      frames: mergeSolids([...frames, ...guards]),
      entries: mergeSolids(entries),
      wood: floorOverlay(woodBoxes),
      basalt: mergeSolids(basalt),
      review: mergeSolids(reviewSolids),
    };
  }, [model]);

  const wallMat = model.elev < 0 ? mats.concrete : mats.render;
  const items = useMemo(
    () => [...specFixtureItems(model.level), ...(furniture ? stagingItems(model.level) : [])],
    [model, furniture],
  );
  const labelled = model.rooms.filter((r) => r.id !== "shared_stair" && (r.box || r.region));

  return (
    <group>
      {geo.slab && <mesh name="slab" geometry={geo.slab} material={mats.floor} receiveShadow castShadow />}
      <group name="walls">
        {geo.walls && <mesh geometry={geo.walls} material={wallMat} castShadow receiveShadow />}
        {geo.basalt && <mesh geometry={geo.basalt} material={mats.basalt} receiveShadow />}
        {geo.frames && <mesh geometry={geo.frames} material={mats.bronze} castShadow />}
        {geo.entries && <mesh geometry={geo.entries} material={mats.teak} castShadow />}
        {geo.glass && <mesh geometry={geo.glass} material={mats.glass} />}
        {geo.frosted && <mesh geometry={geo.frosted} material={mats.frosted} />}
      </group>
      <group name="contents">
        {geo.wood && <mesh geometry={geo.wood} material={mats.woodFloor} receiveShadow />}
        <Furniture items={items} />
        {next && <Stair from={model.elev} to={next.elev} mats={mats} review={review} />}
        <Outdoor model={model} mats={mats} review={review} />
      </group>
      {review && geo.review && <mesh geometry={geo.review} material={mats.review} renderOrder={10} />}
      {labels &&
        labelled.map((r) => {
          const b = (r.box ?? r.region)!;
          return (
            <Html key={r.id} position={[(b[0] + b[2]) / 2, 0.4, -(b[1] + b[3]) / 2]} center distanceFactor={14} zIndexRange={[20, 0]}>
              <span className="room-label">{t(`rooms.${r.id}`)}</span>
            </Html>
          );
        })}
    </group>
  );
}
