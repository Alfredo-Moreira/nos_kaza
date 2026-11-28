import type { ThreeEvent } from "@react-three/fiber";
import { useEffect, useMemo } from "react";
import { Plane, Vector3 } from "three";
import { useTranslation } from "react-i18next";
import { type LevelModel, type Opening3D, slopedParts } from "../geometry/levelModel";
import { pickable, roomAt, roomShape } from "../geometry/roomShape";
import { useDesign } from "../spec/DesignContext";
import { type Box, roomBox, status } from "../spec/read";
import { specFixtureItems, stagingItems, woodFloorRooms } from "../spec/staging";
import { mergeSolids, mergeSolidsTopSplit, type Solid } from "./boxes";
import { Furniture } from "./elements/Furniture";
import { Openings } from "./elements/Openings";
import { Outdoor } from "./elements/Outdoor";
import { Screens } from "./elements/Screens";
import { FittedSlopes, SlopedPart } from "./elements/SlopedRoof";
import { Stair } from "./elements/Stair";
import { StraightStair } from "./elements/StraightStair";
import { Terraces } from "./elements/Terraces";
import { type RoomLabel, RoomLabels } from "./RoomLabels";
import type { Materials } from "./style";
import type { Level as LevelSpec } from "../spec/types";

interface Props {
  model: LevelModel;
  next?: { elev: number; level?: LevelSpec };
  /** The level below, whose walls rise to meet this level's `sloped_parts` with `infill: walls`. */
  below?: LevelModel;
  mats: Materials;
  review: boolean;
  labels: boolean;
  furniture: boolean;
  /** With the floor opened (`labels`): tapping a room or its name picks it. */
  onRoom?: (id: string) => void;
  /** The picked room, tinted on the floor. */
  activeRoom?: string;
}

/** A tap moves the pointer less than this (px); more is a drag that turns the model. */
const TAP = 6;
const UP = new Vector3(0, 1, 0);

/** Thin floor overlays (UVs in metres, so one tiled texture fits every room). */
const floorOverlay = (boxes: Box[]) => mergeSolids(boxes.map((box) => ({ box, z0: 0, z1: 0.006 })));

function paneBox(o: Opening3D, depth: number): Box {
  const c = o.line + (o.outward * o.thick) / 2;
  return o.axis === "x" ? [o.a0, c - depth / 2, o.a1, c + depth / 2] : [c - depth / 2, o.a0, c + depth / 2, o.a1];
}

export function Level({ model, next, below, mats, review, labels, furniture, onRoom, activeRoom }: Props) {
  const { t } = useTranslation();
  const design = useDesign();
  const { structure } = design;
  const geo = useMemo(() => {
    // Spec finishes: wood-look floors in the private rooms; the basalt feature wall in the living room.
    const wood = new Set(woodFloorRooms(design));
    const woodBoxes = model.rooms.filter((r) => wood.has(r.id) && r.box).map((r) => r.box!);
    const basalt: Solid[] = [];
    if ((model.level.fixtures ?? []).some((f) => f.type === "basalt_feature_wall")) {
      const hobby = model.level.rooms?.find((r) => r.id === "hobby");
      const hb = hobby ? roomBox(hobby) : undefined;
      if (hb) basalt.push({ box: [hb[2] + structure.interior, hb[1], hb[2] + structure.interior + 0.04, hb[3]], z0: 0, z1: model.wallH });
    }
    const reviewSolids: Solid[] = [];
    for (const r of model.rooms) if (r.proposed && r.box && !r.kind && r.id !== "shared_stair") reviewSolids.push({ box: r.box, z0: 0.01, z1: 0.06 });
    for (const o of model.openings) if (o.proposed) reviewSolids.push({ box: paneBox(o, o.thick + 0.04), z0: o.sill, z1: o.head });
    for (const f of model.level.fixtures ?? []) {
      if (status(f) !== "proposed") continue;
      if (f.from && f.to) reviewSolids.push({ box: [f.from[0], f.from[1], f.to[0], f.to[1]], z0: 0, z1: 0.95 });
    }
    return {
      // the slab's top takes the floor finish; its edges and underside the render
      slab: mergeSolidsTopSplit(model.slab.map((box) => ({ box, z0: -structure.slab, z1: 0 }))),
      // the walls' upward faces apart, so an opened floor shows its cut like the plan (section colour)
      walls: mergeSolidsTopSplit(model.walls),
      wood: floorOverlay(woodBoxes),
      basalt: mergeSolids(basalt),
      review: mergeSolids(reviewSolids),
    };
  }, [model, design, structure]);

  const wallMat = model.elev < 0 ? mats.concrete : mats.render;
  // when the floor is cut open (`labels`), its walls' tops are the section; else they keep the wall finish (sills)
  const wallMats = useMemo(() => [labels ? mats.section : wallMat, wallMat], [labels, mats, wallMat]);
  const slabMats = model.elev < 0 ? [mats.garageFloor, mats.concrete] : [mats.floor, mats.render];
  const items = useMemo(
    () => [...specFixtureItems(model.level), ...(furniture ? stagingItems(design, model.level) : [])],
    [model, furniture, design],
  );
  const labelled = model.rooms.filter(pickable);
  const picking = labels && !!onRoom;
  const active = useMemo(() => {
    const shape = picking && activeRoom ? roomShape(design, model, activeRoom) : undefined;
    return shape ? mergeSolids(shape.boxes.map((box) => ({ box, z0: 0.008, z1: 0.03 }))) : null;
  }, [picking, activeRoom, design, model]);
  useEffect(() => () => active?.dispose(), [active]);
  // A tap on the opened floor picks a room: the one under the tapped surface when it faces up
  // (a floor, a bed, a counter), else the one whose floor lies under the pointer, past the side
  // of a cut wall or a cupboard (the room the person is looking into).
  const tap = (e: ThreeEvent<MouseEvent>) => {
    if (e.delta > TAP) return;
    e.stopPropagation();
    const group = e.eventObject;
    const at = (p: Vector3) => {
      const local = group.worldToLocal(p.clone());
      return roomAt(design, model, local.x, -local.z); // three (x, y, z) -> plan (x, -z)
    };
    const facesUp = !!e.face && e.face.normal.clone().transformDirection(e.object.matrixWorld).y > 0.7;
    let id = facesUp ? at(e.point) : undefined;
    if (!id) {
      const floor = new Plane(UP, -group.getWorldPosition(new Vector3()).y);
      const p = e.ray.intersectPlane(floor, new Vector3());
      if (p) id = at(p);
    }
    if (id) onRoom?.(id);
  };
  // the sloping roof of the level below, beside this level's terraces (not cut down with the walls)
  const slopes = useMemo(() => slopedParts(model.level), [model]);
  const legacy = slopes.find((s) => !s.listed);
  const belowWalls = useMemo(() => (below ? below.walls.filter((w) => Math.abs(w.z1 - below.wallH) < 0.01) : []), [below]);
  // the stair continues up only if the level above has it too (or the roof has a stair-top room)
  const stairUp = !!next && (!!next.level?.stairs?.length || !!next.level?.stair_top_room);
  const roomLabels = useMemo<RoomLabel[]>(
    () =>
      labelled.map((r) => {
        const b = (r.box ?? r.region)!;
        const [x, y] = r.labelAt ?? [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2];
        return { id: r.id, text: t(`rooms.${r.id}`), at: [x, 0.4, -y] };
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [model, t],
  );

  return (
    <group onClick={picking ? tap : undefined}>
      {geo.slab && <mesh name="slab" geometry={geo.slab} material={slabMats} receiveShadow castShadow />}
      <group name="walls">
        {geo.walls && <mesh geometry={geo.walls} material={wallMats} castShadow receiveShadow />}
        {geo.basalt && <mesh geometry={geo.basalt} material={mats.basalt} receiveShadow />}
        <Openings model={model} mats={mats} />
        {/* slat screens are cut down with the walls when a floor is opened */}
        <Screens model={model} mats={mats} review={review} />
      </group>
      <group name="contents">
        {geo.wood && <mesh geometry={geo.wood} material={mats.woodFloor} receiveShadow />}
        <Furniture items={items} />
        {next && stairUp && (design.stairSpec?.rises
          ? <StraightStair model={model} from={model.elev} to={next.elev} mats={mats} review={review} />
          : <Stair from={model.elev} to={next.elev} mats={mats} review={review} />)}
        <Outdoor model={model} mats={mats} review={review} />
        <Terraces model={model} mats={mats} review={review} />
      </group>
      {legacy && <SlopedPart slope={legacy} mats={mats} review={review} />}
      {slopes.some((s) => s.listed) && <FittedSlopes slopes={slopes} walls={belowWalls} mats={mats} review={review} />}
      {review && geo.review && <mesh geometry={geo.review} material={mats.review} renderOrder={10} />}
      {active && <mesh geometry={active} material={mats.picked} renderOrder={9} />}
      {labels && <RoomLabels labels={roomLabels} onPick={onRoom} active={activeRoom} />}
    </group>
  );
}
