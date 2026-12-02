// Dev-only model lab (furniture-lab.html): close-ups of every model type and of any room,
// lit like the house scene, for screenshots while refining the models. Not in the build.
//   ?mode=gallery&group=living           a row of furniture types (groups below)
//   ?mode=level&level=0&cam=x,y,z&look=x,y,z&cut=1   one floor (spec coords: x east, y north, z up)
//   ?mode=house&cam=...&look=...          the whole house, uncut
// Options: light=noon|sunset, ao=0, furniture=0, review=1, env=studio|room (default: the site's sky dome)
import { Environment, Lightformer, OrbitControls, Sky } from "@react-three/drei";
import { Canvas, useThree } from "@react-three/fiber";
import { Bloom, EffectComposer, N8AO, SMAA, ToneMapping } from "@react-three/postprocessing";
import { ToneMappingMode } from "postprocessing";
import { StrictMode, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import "../i18n";
import { CUT_HEIGHT } from "../animation/buildSequence";
import { houseModel } from "../geometry/levelModel";
import { metreUVs } from "../scene/boxes";
import { buildFurniture, Furniture } from "../scene/elements/Furniture";
import { Ramp } from "../scene/elements/Ramp";
import { RoofKit } from "../scene/elements/RoofKit";
import { SlopedRoof } from "../scene/elements/SlopedRoof";
import { Site } from "../scene/elements/Site";
import { SkyLight } from "../scene/SkyLight";
import type { StagingItem } from "../scene/furniture";
import { Level } from "../scene/Level";
import { makeMaterials } from "../scene/style";
import type { Design } from "../spec/design";
import { DesignProvider } from "../spec/DesignContext";
import { loadDesign } from "../spec/designs";
import { GALLERY } from "./gallery";

const q = new URLSearchParams(location.search);
const mode = q.get("mode") ?? "gallery";
const light = q.get("light") === "sunset" ? "sunset" : "noon";
const vec = (s: string | null, d: [number, number, number]): [number, number, number] => {
  const v = s?.split(",").map(Number);
  return v && v.length === 3 && v.every(Number.isFinite) ? (v as [number, number, number]) : d;
};
/** spec (x east, y north, z up) -> three (x, z, -y) */
const toThree = ([x, y, z]: [number, number, number]): [number, number, number] => [x, z, -y];

const LIGHT = {
  noon: { sun: [12, 30, 10] as const, color: "#fff4e3", intensity: 2.8, sky: [0.3, 0.9, 0.2] as const, fog: "#dfe6ea", hemi: 0.55 },
  sunset: { sun: [-26, 7, 14] as const, color: "#ffb278", intensity: 2.4, sky: [-0.9, 0.06, 0.4] as const, fog: "#f0d2bd", hemi: 0.35 },
};

declare global {
  interface Window { __labReady?: boolean; __stats?: unknown }
}
window.__labReady = false;

/** Static draw-call / triangle count of what is visible (main pass, without post-processing). */
function sceneStats(scene: THREE.Scene) {
  let calls = 0, tris = 0, shadowCalls = 0;
  const byMat = new Map<string, number>();
  scene.traverseVisible((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh || !m.geometry) return;
    const g = m.geometry;
    const n = g.index ? g.index.count : g.getAttribute("position")?.count ?? 0;
    const inst = (m as THREE.InstancedMesh).isInstancedMesh ? (m as THREE.InstancedMesh).count : 1;
    const groups = Array.isArray(m.material) ? Math.max(1, g.groups.length) : 1;
    calls += groups;
    if (m.castShadow) shadowCalls += groups;
    tris += (n / 3) * inst;
    const mat = Array.isArray(m.material) ? m.material[0] : m.material;
    const key = `${m.parent?.name || m.parent?.parent?.name || "?"}:${(mat as THREE.MeshStandardMaterial).map ? "tex" : ""}${(mat as THREE.Material).type}:${(mat as THREE.MeshStandardMaterial).color?.getHexString?.() ?? ""}`;
    byMat.set(key, (byMat.get(key) ?? 0) + Math.round((n / 3) * inst));
  });
  const top = q.get("detail") ? [...byMat].sort((a, b) => b[1] - a[1]).slice(0, 14) : undefined;
  return { calls, shadowCalls, tris: Math.round(tris), top };
}

function Ready() {
  const scene = useThree((s) => s.scene);
  const gl = useThree((s) => s.gl);
  useEffect(() => {
    let frames = 0, raf = 0;
    const tick = () => {
      if (++frames > 20) {
        window.__stats = { ...sceneStats(scene), textures: gl.info.memory.textures, geometries: gl.info.memory.geometries, programs: gl.info.programs?.length };
        window.__labReady = true;
        return;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [scene, gl]);
  return null;
}

function RoomEnv() {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = env;
    scene.environmentIntensity = Number(q.get("envI") ?? 0.6);
    return () => { scene.environment = null; env.dispose(); pmrem.dispose(); };
  }, [gl, scene]);
  return null;
}

const galleryWidth = (group: string) => (GALLERY[group] ?? []).reduce((w, g, i, a) => w + g.size[0] + (i < a.length - 1 ? g.gap ?? 0.6 : 0), 0);

function Gallery() {
  const group = q.get("group") ?? "living";
  const rows = GALLERY[group] ?? [];
  const items: Array<StagingItem & { label: string }> = [];
  let x = 0;
  for (const g of rows) {
    const [W, D] = g.size;
    items.push({ room: "lab", type: g.type, box: [x, 0, x + W, D], facing: "south", label: g.label ?? g.type, ...(g.extra ?? {}) });
    x += W + (g.gap ?? 0.6);
  }
  const mats = useMemo(makeMaterials, []);
  const floor = useMemo(() => {
    const g = new THREE.BoxGeometry(x + 4, 0.1, 8);
    g.translate(x / 2, -0.05, -1.5);
    return metreUVs(g);
  }, [x]);
  const wall = useMemo(() => {
    const g = new THREE.BoxGeometry(x + 4, 2.6, 0.12);
    g.translate(x / 2, 1.3, -3.2);
    return metreUVs(g);
  }, [x]);
  return (
    <group>
      <mesh geometry={floor} material={mats.floor} receiveShadow />
      <mesh geometry={wall} material={mats.interior} receiveShadow />
      <Furniture items={items} />
    </group>
  );
}

function Floors({ design, cutKey, uptoKey, furniture, review, parts }: { design: Design; cutKey?: string; uptoKey?: string; furniture: boolean; review: boolean; parts: Set<string> }) {
  const mats = useMemo(makeMaterials, []);
  const model = houseModel(design);
  const upto = uptoKey ? model.levels.findIndex((l) => l.key === uptoKey) : model.levels.length - 1;
  const refs = useRef<Record<string, THREE.Group | null>>({});
  useLayoutEffect(() => {
    for (const l of model.levels) {
      const walls = refs.current[l.key]?.getObjectByName("walls");
      if (walls) walls.scale.y = l.key === cutKey ? CUT_HEIGHT / l.wallH : 1;
    }
  });
  const showRoof = !uptoKey || uptoKey === "roof";
  return (
    <group>
      {parts.has("site") && <Site mats={mats} />}
      {parts.has("ramp") && <Ramp mats={mats} />}
      {model.levels.map((l, i) => (i <= (upto < 0 ? model.levels.length - 1 : upto) ? (
        <group key={l.key} ref={(g) => { refs.current[l.key] = g; }} position={[0, l.elev, 0]}>
          <Level model={l} next={model.levels[i + 1] ?? model.roof} below={model.levels[i - 1]} mats={mats} review={review} labels={false} furniture={furniture} />
        </group>
      ) : null))}
      {showRoof && model.roof && (
        <group position={[0, model.roof.elev, 0]}>
          <RoofKit roof={model.roof} mats={mats} review={review} />
          <SlopedRoof roof={model.roof} mats={mats} review={review} />
        </group>
      )}
    </group>
  );
}

function Lab() {
  const [design, setDesign] = useState<Design | null>(null);
  useEffect(() => { void loadDesign(q.get("design") ?? "design-1").then(setDesign); }, []);
  const preset = LIGHT[light];
  const row = galleryWidth(q.get("group") ?? "living");
  const cam = toThree(vec(q.get("cam"), mode === "gallery" ? [row / 2, -row * 0.92, row * 0.36] : [-8, -10, 14]));
  const look = toThree(vec(q.get("look"), mode === "gallery" ? [row / 2, 0.6, 0.4] : [8, 6, 1]));
  const parts = new Set((q.get("parts") ?? (mode === "house" ? "site,ramp" : "site,ramp")).split(","));
  const level = q.get("level") ?? "0";
  const fov = Number(q.get("fov") ?? 35);
  return (
    <Canvas shadows="percentage" flat dpr={[1, 2]} camera={{ position: cam, fov, near: 0.05, far: 400 }} gl={{ antialias: false }}>
      <color attach="background" args={[preset.fog]} />
      <fog attach="fog" args={[preset.fog, 60, 160]} />
      <Sky distance={300} sunPosition={[...preset.sky]} turbidity={light === "sunset" ? 6 : 3} rayleigh={light === "sunset" ? 2.5 : 0.8} />
      <hemisphereLight args={["#ffffff", "#b9a48a", preset.hemi]} />
      <directionalLight
        position={mode === "gallery" ? [preset.sun[0] * 0.4 + 6, preset.sun[1] * 0.4, preset.sun[2] * 0.4] : [...preset.sun]}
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
      {q.get("env") === "room" ? <RoomEnv /> : q.get("env") === "studio" ? (
        <Environment resolution={256} frames={1}>
          <Lightformer intensity={2} position={[0, 10, 0]} rotation-x={Math.PI / 2} scale={[30, 30, 1]} />
          <Lightformer intensity={1.2} position={[-20, 4, 6]} rotation-y={Math.PI / 2} scale={[20, 6, 1]} color={preset.color} />
          <Lightformer intensity={0.6} position={[20, 4, -6]} rotation-y={-Math.PI / 2} scale={[20, 6, 1]} />
        </Environment>
      ) : <SkyLight intensity={light === "sunset" ? 0.78 : 0.95} />}
      {mode === "gallery" ? <Gallery /> : design && (
        <DesignProvider design={design}>
          <Floors
            design={design}
            cutKey={mode === "level" && q.get("cut") !== "0" ? level : undefined}
            uptoKey={mode === "level" ? level : undefined}
            furniture={q.get("furniture") !== "0"}
            review={q.get("review") === "1"}
            parts={parts}
          />
        </DesignProvider>
      )}
      <OrbitControls makeDefault target={look} />
      {(mode === "gallery" || design) && <Ready />}
      <EffectComposer multisampling={0}>
        {q.get("ao") !== "0" ? <N8AO aoRadius={1.4} intensity={2.2} distanceFalloff={1} quality="medium" /> : <></>}
        {/* graded like the site (HouseScene): only real glints bloom, neutral tone mapping */}
        <Bloom luminanceThreshold={2.4} luminanceSmoothing={0.4} intensity={0.3} mipmapBlur />
        <SMAA />
        <ToneMapping mode={ToneMappingMode.NEUTRAL} />
      </EffectComposer>
    </Canvas>
  );
}

/** ?mode=tris: triangles per model type at its gallery size (for the performance budget). */
function triCounts() {
  const out: Record<string, number> = {};
  for (const rows of Object.values(GALLERY)) {
    for (const g of rows) {
      const item: StagingItem = { room: "lab", type: g.type, box: [0, 0, g.size[0], g.size[1]], facing: "south", ...(g.extra ?? {}) };
      const layers = buildFurniture([item]);
      let t = 0;
      for (const layer of layers) for (const m of layer) { t += (m.geometry.index?.count ?? 0) / 3; m.geometry.dispose(); }
      out[g.label ?? g.type] = Math.round(t);
    }
  }
  return out;
}
if (mode === "tris") { window.__stats = triCounts(); window.__labReady = true; }

function Labels() {
  if (mode !== "gallery") return null;
  const rows = GALLERY[q.get("group") ?? "living"] ?? [];
  return <div className="lab-stats" style={{ top: 8, bottom: "auto" }}>{rows.map((g) => g.label ?? g.type).join(" · ")}</div>;
}

createRoot(document.getElementById("root")!).render(<StrictMode><Lab /><Labels /></StrictMode>);
