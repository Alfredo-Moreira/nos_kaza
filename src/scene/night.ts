// Lights on after dark. No real lamps (dozens of point lights would cost every material
// on a phone): an "indoor light" term adds a warm share of each surface's own colour
// (texture and vertex colour included) to what it gives off, so furnished rooms read lit
// while the outside is under the moon. Walls are render on both faces, so they take it only
// while a floor is opened (seen from above as a cut-away); in the whole-house view the
// windows glow instead. HouseScene sets everything through setNight().
import * as THREE from "three";

const WARM = new THREE.Color("#ffd2a0");

/** Shared uniforms: changing them never recompiles a material. */
const indoor = { value: new THREE.Color(0, 0, 0) };
const walls = { value: new THREE.Color(0, 0, 0) };

function patch(m: THREE.Material, uniform: { value: THREE.Color }, key: string) {
  m.onBeforeCompile = (s) => {
    s.uniforms.indoorLight = uniform;
    s.fragmentShader = s.fragmentShader
      .replace("#include <common>", "#include <common>\nuniform vec3 indoorLight;")
      .replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\n\ttotalEmissiveRadiance += diffuseColor.rgb * indoorLight;");
  };
  m.customProgramCacheKey = () => key;
  return m;
}

/** Furniture, floors and doors: lit whenever the lights are on. */
export const litIndoors = <M extends THREE.Material>(m: M): M => patch(m, indoor, "indoor") as M;
/** Walls: lit only while a floor is opened. */
export const litWalls = <M extends THREE.Material>(m: M): M => patch(m, walls, "indoorWalls") as M;

/** Materials that glow after dark (window glass, lamp shades): their day and night emissive intensity. */
const glowing = new Map<THREE.MeshStandardMaterial, [number, number]>();
let current = 0;
export function glowsAtNight<M extends THREE.MeshStandardMaterial>(m: M, color: string, day: number, night: number): M {
  m.emissive.set(color);
  m.emissiveIntensity = day + (night - day) * current; // made while it is already dark (another design opened)
  glowing.set(m, [day, night]);
  return m;
}

/** `dark`: 0 by day, 1 at night. `opened`: a floor is opened (its walls are cut). */
export function setNight(dark: number, opened: boolean) {
  current = dark;
  indoor.value.copy(WARM).multiplyScalar(0.42 * dark);
  walls.value.copy(WARM).multiplyScalar(opened ? 0.3 * dark : 0);
  for (const [m, [day, night]] of glowing) m.emissiveIntensity = day + (night - day) * dark;
}
