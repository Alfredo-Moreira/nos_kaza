import { AdaptiveDpr, OrbitControls, PerformanceMonitor, Sky } from "@react-three/drei";
import { Canvas, useThree } from "@react-three/fiber";
import { Bloom, EffectComposer, N8AO, SMAA, ToneMapping } from "@react-three/postprocessing";
import gsap from "gsap";
import { memo, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import * as THREE from "three";
import type { Group } from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { isolate, type LevelHandle, MOTION, playBuild, reducedMotion } from "../animation/buildSequence";
import { houseModel } from "../geometry/levelModel";
import { sunAt } from "../geometry/sun";
import { initialSearch } from "../route";
import type { Design } from "../spec/design";
import type { Box } from "../spec/read";
import { DesignProvider, useDesign } from "../spec/DesignContext";
import { Ramp } from "./elements/Ramp";
import { RoofKit } from "./elements/RoofKit";
import { SlopedRoof } from "./elements/SlopedRoof";
import { Site } from "./elements/Site";
import { SiteWalls } from "./elements/SiteWalls";
import { Level } from "./Level";
import { RoomLabels } from "./RoomLabels";
import { makeMaterials } from "./style";

/** The sun over Praia on the 15th of `month` (1-12) at `minutes` after midnight, Cape Verde time. */
export interface SunSetting {
  month: number;
  minutes: number;
}

interface Props {
  design: Design;
  selected: string; // "all" or a level key
  review: boolean;
  sun: SunSetting;
  /** The north arrow on the ground (while the sun panel is open). */
  compass: boolean;
  buildKey: number;
  furniture: boolean;
  /** Tapping a room of the opened floor picks it; the picked room is tinted. */
  onRoom: (id: string) => void;
  activeRoom?: string;
  /** A room on the opened floor (its plan rectangle) for the camera to close in on (the tour). */
  focus?: Box;
  /** The camera turns slowly round what it looks at (the tour, while it plays). */
  drift?: boolean;
}

const smooth = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const mix = (a: string, b: string, k: number) => `#${new THREE.Color(a).lerp(new THREE.Color(b), k).getHexString()}`;

/**
 * The light of the real sun: its direction from sun.ts, turned by the design's true north,
 * and its colour from how high it is: warm and soft near the horizon (the old "sunset"
 * look), white and strong when high (the old "noon" look).
 */
function sunLight(design: Design, { month, minutes }: SunSetting) {
  const { azimuth, altitude } = sunAt(month, minutes);
  const a = ((azimuth + design.north.angle) * Math.PI) / 180; // clockwise from plan north
  const h = (Math.max(altitude, 1) * Math.PI) / 180;
  // plan (east, north, up) -> three (x, y, z) = (east, up, -north)
  const dir: [number, number, number] = [Math.cos(h) * Math.sin(a), Math.sin(h), -Math.cos(h) * Math.cos(a)];
  const k = smooth(4, 35, altitude);
  return {
    dir,
    position: dir.map((v) => v * 40) as [number, number, number],
    color: mix("#ffb278", "#fff4e3", k),
    intensity: 2.3 + 0.5 * k,
    hemi: 0.32 + 0.23 * k,
    fog: mix("#f0d2bd", "#dfe6ea", k),
    turbidity: 6 - 3 * k,
    rayleigh: 2.5 - 1.7 * k,
    env: 0.4 + 0.1 * k,
  };
}

/** A flat arrow on the ground west of the lot, pointing to true north, with an "N" at its tip. */
function Compass() {
  const { t } = useTranslation();
  const design = useDesign();
  const geometry = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(0, 1.6).lineTo(0.55, 0.3).lineTo(0.14, 0.45).lineTo(0.14, -1.2).lineTo(-0.14, -1.2).lineTo(-0.14, 0.45).lineTo(-0.55, 0.3).closePath();
    return new THREE.ShapeGeometry(s);
  }, []);
  const material = useMemo(() => new THREE.MeshBasicMaterial({ color: "#24262a" }), []);
  useEffect(() => () => { geometry.dispose(); material.dispose(); }, [geometry, material]);
  const [lx, ly] = design.lot.origin;
  return (
    <group position={[lx - 2.6, -0.085, -(ly + 2.6)]} rotation-y={(-design.north.angle * Math.PI) / 180}>
      <mesh geometry={geometry} material={material} rotation-x={-Math.PI / 2} />
      <RoomLabels labels={[{ id: "north", text: t("sun.north"), at: [0, 0.3, -2.1] }]} />
    </group>
  );
}

// Portrait screens (phones) start further back so the whole house fits.
const PORTRAIT = typeof window !== "undefined" && window.innerWidth < window.innerHeight;
const CAMERA_START: [number, number, number] = PORTRAIT ? [-30, 30, 34] : [-17, 17, 19];
/** A room close up: from the same side as the floor views, but steeper, to see over its cut walls. */
const ROOM_VIEW = new THREE.Vector3(-0.5, 0.95, 0.56).normalize();
/** Dev-only: `?cam=x,y,z&look=x,y,z` in spec coordinates (x east, y away from the street, z up)
 * places the camera for screenshots of a façade or a corner. Ignored in production builds. */
function devCamera(): { cam: [number, number, number]; look: [number, number, number] } | undefined {
  if (!import.meta.env.DEV || typeof window === "undefined") return undefined;
  const q = new URLSearchParams(initialSearch);
  const parse = (k: string) => q.get(k)?.split(",").map(Number);
  const cam = parse("cam"), look = parse("look");
  if (!cam || cam.length !== 3 || cam.some(Number.isNaN)) return undefined;
  const target = look && look.length === 3 && !look.some(Number.isNaN) ? look : [cam[0], cam[1] + 10, 3];
  return { cam: cam as [number, number, number], look: target as [number, number, number] };
}

// One stable object: a new camera prop on every render would reset the camera position.
const CAMERA = { position: CAMERA_START, fov: 40, near: 0.1, far: 400 };

/** Image-based light from three's built-in RoomEnvironment (generated locally, nothing
 * downloaded), so mirrors, steel, glass and car paint reflect a soft studio instead of black.
 * Made once; moving the sun only changes its intensity. */
function RoomLight({ intensity }: { intensity: number }) {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = env;
    return () => {
      if (scene.environment === env) scene.environment = null;
      env.dispose();
      pmrem.dispose();
    };
  }, [gl, scene]);
  useEffect(() => {
    scene.environmentIntensity = intensity;
  }, [scene, intensity]);
  return null;
}

type ContentProps = Pick<Props, "selected" | "review" | "buildKey" | "furniture" | "compass" | "onRoom" | "activeRoom" | "focus">;

// Memoised: dragging the sun's time slider re-renders the lights, never the house.
const HouseContent = memo(function HouseContent({ selected, review, buildKey, furniture, compass, onRoom, activeRoom, focus }: ContentProps) {
  const mats = useMemo(makeMaterials, []);
  const design = useDesign();
  const model = houseModel(design);
  // Centre the lot on the world origin so lights and controls orbit the house.
  const { origin, size } = design.lot;
  const centre: [number, number, number] = [-(origin[0] + size[0] / 2), 0, origin[1] + size[1] / 2];
  const groups = useRef<Record<string, Group | null>>({});
  const controls = useThree((s) => s.controls) as unknown as { target: { y: number }; update: () => void } | null;
  const camera = useThree((s) => s.camera);
  const selectedRef = useRef(selected);
  selectedRef.current = selected;

  // Every tween this scene starts (build-up, isolating a floor, camera moves, including
  // ones started later from callbacks) is recorded in one GSAP context and reverted with
  // the scene, so none outlives it (the @gsap/react fallback: gsap.context + revert).
  const anim = useRef<gsap.Context | null>(null);
  useLayoutEffect(() => {
    const ctx = gsap.context(() => {});
    anim.current = ctx;
    return () => {
      anim.current = null;
      ctx.revert();
    };
  }, []);
  const animate = (run: () => void) => (anim.current ? anim.current.add(run) : run());

  const handles = (): LevelHandle[] => {
    const list: LevelHandle[] = model.levels.map((l) => ({ key: l.key, elev: l.elev, wallH: l.wallH, group: groups.current[l.key]! }));
    if (model.roof) list.push({ key: model.roof.key, elev: model.roof.elev, group: groups.current[model.roof.key]!, roof: true });
    return list.filter((h) => h.group);
  };

  useEffect(() => {
    let tl: gsap.core.Timeline | undefined;
    animate(() => {
      tl = playBuild(handles());
      // When the house is up, open the floor that is selected by then.
      tl.eventCallback("onComplete", () => {
        if (selectedRef.current !== "all") animate(() => isolate(handles(), selectedRef.current));
      });
    });
    return () => { tl?.kill(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [buildKey]);

  useEffect(() => {
    animate(() => isolate(handles(), selected));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selected]);

  // The camera: the whole house, an opened floor, or one room of it (`focus`).
  const focusKey = focus?.join(",") ?? "";
  useEffect(() => {
    const dev = devCamera();
    if (controls && dev && selected === "all") {
      // spec (x, y, z) -> three (x, z, -y), shifted like the house group
      const to3 = ([x, y, z]: [number, number, number]) => new THREE.Vector3(x + centre[0], z, -y + centre[2]);
      const t = controls.target as unknown as THREE.Vector3;
      t.copy(to3(dev.look));
      camera.position.copy(to3(dev.cam));
      controls.update();
    } else if (controls) {
      const level = [...model.levels, ...(model.roof ? [model.roof] : [])].find((l) => l.key === selected);
      // Move in closer on a single floor (an isometric-style view of its rooms), closer still on
      // one room; back out for the whole house.
      const far = CAMERA_START;
      let target = new THREE.Vector3(0, level ? level.elev + 1 : 4, 0);
      let to = level ? new THREE.Vector3(far[0] * 0.72, level.elev + far[1] * 0.78, far[2] * 0.72) : new THREE.Vector3(...far);
      if (level && focus) {
        const [x0, y0, x1, y1] = focus;
        const dist = Math.min(17, Math.max(8, Math.max(x1 - x0, y1 - y0) * 1.6 + 4.5)) * (PORTRAIT ? 1.5 : 1);
        target = new THREE.Vector3((x0 + x1) / 2 + centre[0], level.elev + 0.6, -(y0 + y1) / 2 + centre[2]); // plan -> three
        to = target.clone().addScaledVector(ROOM_VIEW, dist);
      }
      const t = controls.target as unknown as THREE.Vector3;
      if (reducedMotion()) {
        t.copy(target);
        camera.position.copy(to);
        controls.update();
      } else {
        // Target and camera travel together, as one camera move.
        const { dur, ease } = MOTION.camera;
        animate(() => {
          gsap.to(t, { x: target.x, y: target.y, z: target.z, duration: dur, ease, overwrite: "auto", onUpdate: () => controls.update() });
          gsap.to(camera.position, { x: to.x, y: to.y, z: to.z, duration: dur, ease, overwrite: "auto", onUpdate: () => controls.update() });
        });
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selected, focusKey, controls, camera]);

  return (
    <group position={centre}>
      <Site mats={mats} />
      <SiteWalls mats={mats} review={review} />
      <Ramp mats={mats} />
      {model.levels.map((l, i) => (
        <group key={l.key} ref={(g) => { groups.current[l.key] = g; }} position={[0, l.elev, 0]}>
          <Level
            model={l}
            next={model.levels[i + 1] ?? model.roof}
            below={model.levels[i - 1]}
            mats={mats}
            review={review}
            labels={selected === l.key}
            furniture={furniture}
            onRoom={onRoom}
            activeRoom={selected === l.key ? activeRoom : undefined}
          />
        </group>
      ))}
      {model.roof && (
        <group ref={(g) => { groups.current[model.roof!.key] = g; }} position={[0, model.roof.elev, 0]}>
          <RoofKit roof={model.roof} mats={mats} review={review} />
          <SlopedRoof roof={model.roof} mats={mats} review={review} />
        </group>
      )}
      {compass && <Compass />}
    </group>
  );
});

export function HouseScene({ design, selected, review, sun, compass, buildKey, furniture, onRoom, activeRoom, focus, drift = false }: Props) {
  const [quality, setQuality] = useState<"high" | "low">("high");
  const light = sunLight(design, sun);
  return (
    <Canvas
      shadows="percentage"
      flat
      dpr={[1, 2]}
      camera={CAMERA}
      gl={{ antialias: false, powerPreference: "high-performance" }}
    >
      <PerformanceMonitor onDecline={() => setQuality("low")} />
      <AdaptiveDpr pixelated={false} />
      <color attach="background" args={[light.fog]} />
      <fog attach="fog" args={[light.fog, 60, 160]} />
      <Sky distance={300} sunPosition={light.dir} turbidity={light.turbidity} rayleigh={light.rayleigh} />
      <hemisphereLight args={["#ffffff", "#b9a48a", light.hemi]} />
      <directionalLight
        position={light.position}
        color={light.color}
        intensity={light.intensity}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.0004}
        shadow-normalBias={0.02}
        shadow-camera-left={-18}
        shadow-camera-right={18}
        shadow-camera-top={18}
        shadow-camera-bottom={-18}
        shadow-camera-far={90}
      />
      <RoomLight intensity={light.env} />
      {/* Re-provided inside the Canvas so the scene never depends on context bridging. */}
      <DesignProvider design={design}>
        <HouseContent
          selected={selected} review={review} buildKey={buildKey} furniture={furniture}
          compass={compass} onRoom={onRoom} activeRoom={activeRoom} focus={focus}
        />
      </DesignProvider>
      <OrbitControls
        makeDefault target={[0, 4, 0]} maxPolarAngle={Math.PI * 0.49} minDistance={6} maxDistance={70} enableDamping
        autoRotate={drift} autoRotateSpeed={-0.35}
      />
      <EffectComposer multisampling={0}>
        {quality === "high" ? <N8AO aoRadius={1.4} intensity={2.2} distanceFalloff={1} quality="medium" /> : <></>}
        <Bloom luminanceThreshold={0.92} intensity={0.25} mipmapBlur />
        <SMAA />
        <ToneMapping />
      </EffectComposer>
    </Canvas>
  );
}
