import { AdaptiveDpr, Environment, Lightformer, OrbitControls, PerformanceMonitor, Sky } from "@react-three/drei";
import { Canvas, useThree } from "@react-three/fiber";
import { Bloom, EffectComposer, N8AO, SMAA, ToneMapping } from "@react-three/postprocessing";
import gsap from "gsap";
import { useEffect, useMemo, useRef, useState } from "react";
import type { Group } from "three";
import { isolate, type LevelHandle, playBuild, reducedMotion } from "../animation/buildSequence";
import { houseModel } from "../geometry/levelModel";
import { house, val } from "../spec/read";
import { Ramp } from "./elements/Ramp";
import { RoofKit } from "./elements/RoofKit";
import { Site } from "./elements/Site";
import { Level } from "./Level";
import { makeMaterials } from "./style";

export type LightPreset = "noon" | "sunset";

interface Props {
  selected: string; // "all" or a level key
  review: boolean;
  light: LightPreset;
  buildKey: number;
  furniture: boolean;
}

const LIGHT = {
  noon: { sun: [12, 30, 10] as const, color: "#fff4e3", intensity: 2.8, sky: [0.3, 0.9, 0.2] as const, fog: "#dfe6ea", hemi: 0.55 },
  sunset: { sun: [-26, 7, 14] as const, color: "#ffb278", intensity: 2.4, sky: [-0.9, 0.06, 0.4] as const, fog: "#f0d2bd", hemi: 0.35 },
};

const lotOrigin = val<[number, number]>(house.overview.site?.lot_origin) ?? [0, -1.5];
const lotSize = val<[number, number]>(house.overview.site?.lot_size) ?? [17.32, 17.32];
// Centre the lot on the world origin so lights and controls orbit the house.
// Portrait screens (phones) start further back so the whole house fits.
const CAMERA_START: [number, number, number] =
  typeof window !== "undefined" && window.innerWidth < window.innerHeight ? [-30, 30, 34] : [-17, 17, 19];
// One stable object: a new camera prop on every render would reset the camera position.
const CAMERA = { position: CAMERA_START, fov: 40, near: 0.1, far: 400 };
const CENTRE: [number, number, number] = [-(lotOrigin[0] + lotSize[0] / 2), 0, lotOrigin[1] + lotSize[1] / 2];

function HouseContent({ selected, review, buildKey, furniture }: Omit<Props, "light">) {
  const mats = useMemo(makeMaterials, []);
  const model = houseModel();
  const groups = useRef<Record<string, Group | null>>({});
  const controls = useThree((s) => s.controls) as unknown as { target: { y: number }; update: () => void } | null;
  const camera = useThree((s) => s.camera);

  const handles = (): LevelHandle[] => {
    const list: LevelHandle[] = model.levels.map((l) => ({ key: l.key, elev: l.elev, wallH: l.wallH, group: groups.current[l.key]! }));
    if (model.roof) list.push({ key: model.roof.key, elev: model.roof.elev, group: groups.current[model.roof.key]! });
    return list.filter((h) => h.group);
  };

  useEffect(() => {
    const tl = playBuild(handles());
    if (selected !== "all") tl.eventCallback("onComplete", () => isolate(handles(), selected));
    return () => { tl.kill(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [buildKey]);

  useEffect(() => {
    isolate(handles(), selected);
    if (controls) {
      const level = [...model.levels, ...(model.roof ? [model.roof] : [])].find((l) => l.key === selected);
      const targetY = level ? level.elev + 1 : 4;
      // Move in closer on a single floor (an isometric-style view of its rooms); back out for the whole house.
      const far = CAMERA_START;
      const near: [number, number, number] = [far[0] * 0.72, (level ? level.elev : 0) + far[1] * 0.78, far[2] * 0.72];
      const [x, y, z] = level ? near : far;
      if (reducedMotion()) {
        controls.target.y = targetY;
        camera.position.set(x, y, z);
        controls.update();
      } else {
        gsap.to(controls.target, { y: targetY, duration: 0.8, ease: "power2.out", onUpdate: () => controls.update() });
        gsap.to(camera.position, { x, y, z, duration: 0.9, ease: "power2.inOut", onUpdate: () => controls.update() });
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selected, controls, camera]);

  return (
    <group position={CENTRE}>
      <Site mats={mats} />
      <Ramp mats={mats} />
      {model.levels.map((l, i) => (
        <group key={l.key} ref={(g) => { groups.current[l.key] = g; }} position={[0, l.elev, 0]}>
          <Level
            model={l}
            next={model.levels[i + 1] ?? model.roof}
            mats={mats}
            review={review}
            labels={selected === l.key}
            furniture={furniture}
          />
        </group>
      ))}
      {model.roof && (
        <group ref={(g) => { groups.current[model.roof!.key] = g; }} position={[0, model.roof.elev, 0]}>
          <RoofKit roof={model.roof} mats={mats} review={review} />
        </group>
      )}
    </group>
  );
}

export function HouseScene({ selected, review, light, buildKey, furniture }: Props) {
  const [quality, setQuality] = useState<"high" | "low">("high");
  const preset = LIGHT[light];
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
      <color attach="background" args={[preset.fog]} />
      <fog attach="fog" args={[preset.fog, 60, 160]} />
      <Sky distance={300} sunPosition={[...preset.sky]} turbidity={light === "sunset" ? 6 : 3} rayleigh={light === "sunset" ? 2.5 : 0.8} />
      <hemisphereLight args={["#ffffff", "#b9a48a", preset.hemi]} />
      <directionalLight
        position={[...preset.sun]}
        color={preset.color}
        intensity={preset.intensity}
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
      <Environment resolution={256} frames={1}>
        <Lightformer intensity={2} position={[0, 10, 0]} rotation-x={Math.PI / 2} scale={[30, 30, 1]} />
        <Lightformer intensity={1.2} position={[-20, 4, 6]} rotation-y={Math.PI / 2} scale={[20, 6, 1]} color={preset.color} />
        <Lightformer intensity={0.6} position={[20, 4, -6]} rotation-y={-Math.PI / 2} scale={[20, 6, 1]} />
      </Environment>
      <HouseContent selected={selected} review={review} buildKey={buildKey} furniture={furniture} />
      <OrbitControls makeDefault target={[0, 4, 0]} maxPolarAngle={Math.PI * 0.49} minDistance={6} maxDistance={70} enableDamping />
      <EffectComposer multisampling={0}>
        {quality === "high" ? <N8AO aoRadius={1.4} intensity={2.2} distanceFalloff={1} quality="medium" /> : <></>}
        <Bloom luminanceThreshold={0.92} intensity={0.25} mipmapBlur />
        <SMAA />
        <ToneMapping />
      </EffectComposer>
    </Canvas>
  );
}
