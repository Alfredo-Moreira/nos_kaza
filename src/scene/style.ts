// Purely visual constants (colours, bar spacing, panel sizes). House measurements
// never live here: they come from src/data/house.json.
import * as THREE from "three";

export const palette = {
  render: "#eee9e1", // warm off-white render
  interior: "#f6f3ee",
  basalt: "#34373a",
  concrete: "#a8a59f",
  floor: "#d9cfbf", // light sand porcelain
  teak: "#a87a52",
  bronze: "#4f3d2c",
  glass: "#a9cde0",
  leaf: "#5f7d4c",
  soil: "#6b5444",
  water: "#4f8fb0",
  solar: "#1d2a3a",
  steel: "#c9ccd0",
  street: "#3c3f42",
  sidewalk: "#c8c2b8",
  review: "#f0a020",
};

export const visual = {
  guardBar: 0.02, // vertical bar thickness
  guardGap: 0.09, // clear gap between bars (child-safe, spec says <= 0.09)
  frame: 0.05,
  louvre: 0.18,
};

/** Warm wood-look porcelain planks, drawn once on a canvas (1 texture repeat = 1.2 m). */
function woodTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 512;
  const g = c.getContext("2d")!;
  const tones = ["#b98d62", "#c49a6c", "#ae8459", "#c8a378", "#b48a5f"];
  const plank = 512 / 6;
  for (let row = 0; row < 6; row++) {
    const offset = (row % 2) * 170;
    for (let x = -offset; x < 512; x += 340) {
      g.fillStyle = tones[(row * 3 + Math.floor((x + offset) / 340)) % tones.length];
      g.fillRect(x, row * plank, 340, plank);
      g.fillStyle = "rgba(60,40,20,0.25)";
      g.fillRect(x, row * plank, 2, plank);
    }
    g.fillStyle = "rgba(60,40,20,0.3)";
    g.fillRect(0, row * plank, 512, 2);
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

export function makeMaterials() {
  const std = (color: string, extra: Partial<THREE.MeshStandardMaterialParameters> = {}) =>
    new THREE.MeshStandardMaterial({ color, roughness: 0.85, metalness: 0, ...extra });
  return {
    render: std(palette.render),
    interior: std(palette.interior),
    basalt: std(palette.basalt, { roughness: 0.95 }),
    concrete: std(palette.concrete),
    floor: std(palette.floor, { roughness: 0.6 }),
    woodFloor: std("#ffffff", { roughness: 0.55, map: woodTexture() }),
    teak: std(palette.teak, { roughness: 0.7 }),
    bronze: std(palette.bronze, { roughness: 0.45, metalness: 0.6 }),
    glass: new THREE.MeshPhysicalMaterial({
      color: palette.glass, roughness: 0.05, metalness: 0, transparent: true, opacity: 0.32, envMapIntensity: 1.4,
      depthWrite: false,
    }),
    frosted: std("#e8eef1", { transparent: true, opacity: 0.75, roughness: 0.4 }),
    leaf: std(palette.leaf, { roughness: 0.9 }),
    soil: std(palette.soil, { roughness: 1 }),
    water: std(palette.water, { transparent: true, opacity: 0.55, roughness: 0.15 }),
    solar: std(palette.solar, { roughness: 0.25, metalness: 0.4 }),
    steel: std(palette.steel, { roughness: 0.4, metalness: 0.7 }),
    street: std(palette.street, { roughness: 1 }),
    sidewalk: std(palette.sidewalk, { roughness: 1 }),
    review: new THREE.MeshBasicMaterial({ color: palette.review, transparent: true, opacity: 0.45, depthWrite: false }),
  };
}

export type Materials = ReturnType<typeof makeMaterials>;
