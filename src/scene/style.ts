// Purely visual constants (colours, bar spacing, panel sizes) and the house materials.
// House measurements never live here: they come from the design's src/data/designs/<id>.json.
// Finishes follow the spec's style and finishes data: warm off-white render, dark basalt
// base, teak-tone composite slats, dark bronze frames, light stone-look porcelain, and
// wood-look porcelain in the private rooms. Textures are procedural (textures.ts).
import * as THREE from "three";
import { glowsAtNight, litIndoors, litWalls } from "./night";
import {
  acTexture, asphaltTexture, basaltTexture, concreteTexture, grassTexture, groundTexture, leafAtlas, membraneTexture,
  pavingTexture, plasterTexture, rampTexture, renderBumpTexture, soilTexture, solarTexture, stoneTileTexture, woodGrainTexture,
  woodPlankTexture,
} from "./textures";

export const palette = {
  render: "#f1ece3", // warm off-white render
  interior: "#f7f4ef",
  basalt: "#8a8c8f", // multiplies the dark basalt texture
  concrete: "#d2cfc8",
  floor: "#ffffff", // the stone-look porcelain texture carries the colour
  teak: "#b07d52",
  bronze: "#3f3125",
  glass: "#9fc3d4",
  leaf: "#5f7d4c",
  soil: "#ffffff",
  water: "#4f8fb0",
  solar: "#ffffff",
  steel: "#c9ccd0",
  street: "#ffffff",
  sidewalk: "#ffffff",
  review: "#b23a7c", // Review-mode highlight (brand bougainvillea), not a house material
  picked: "#f2ae2f", // the room whose card is open (brand sun), not a house material
  section: "#57524c", // the cut tops of an opened floor's walls, like the plan's ink walls; not a house material
};

export const visual = {
  guardBar: 0.02, // vertical bar thickness
  guardGap: 0.09, // clear gap between bars (child-safe, spec says <= 0.09)
  frame: 0.05, // window and door frame face width
  sash: 0.045, // sliding panel stile and rail
  louvre: 0.18,
  slat: 0.045, // composite slat width (screens)
  slatGap: 0.025,
  doorLeaf: 0.04,
  handle: 1.0, // lever / pull height above the floor
};

/** Alpha-tested foliage; its shadow follows the leaf shapes, not the cards. */
export function leafMaterial() {
  const map = leafAtlas();
  const m = new THREE.MeshStandardMaterial({ map, alphaTest: 0.45, side: THREE.DoubleSide, roughness: 0.75, metalness: 0 });
  const depth = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map, alphaTest: 0.45, side: THREE.DoubleSide });
  return { material: m, depth };
}

export function makeMaterials() {
  const std = (color: string, extra: Partial<THREE.MeshStandardMaterialParameters> = {}) =>
    new THREE.MeshStandardMaterial({ color, roughness: 0.85, metalness: 0, ...extra });
  const plaster = plasterTexture();
  const relief = renderBumpTexture();
  const tiles = stoneTileTexture(), planks = woodPlankTexture();
  const leaf = leafMaterial();
  return {
    // a float-finished render: the sand grain catches low sun
    render: litWalls(std(palette.render, { map: plaster, bumpMap: relief, bumpScale: 0.6, roughness: 0.94 })),
    interior: std(palette.interior, { map: plaster, roughness: 0.9 }),
    section: std(palette.section, { roughness: 0.9 }),
    basalt: std(palette.basalt, { map: basaltTexture(), bumpMap: basaltTexture(), bumpScale: 1.5, roughness: 0.9 }),
    concrete: litWalls(std(palette.concrete, { map: concreteTexture(), roughness: 0.9 })),
    retaining: std("#c4c0b8", { map: concreteTexture(), roughness: 0.9, side: THREE.DoubleSide }),
    // porcelain with a soft sheen that takes the sky; the joints sit a hair lower
    floor: litIndoors(std(palette.floor, { map: tiles, bumpMap: tiles, bumpScale: 0.35, roughness: 0.38 })),
    woodFloor: litIndoors(std("#ffffff", { map: planks, bumpMap: planks, bumpScale: 0.45, roughness: 0.46 })),
    teak: std(palette.teak, { roughness: 0.65, map: woodGrainTexture() }),
    bronze: std(palette.bronze, { roughness: 0.42, metalness: 0.65 }),
    // after dark the windows glow warm, as if lit from inside
    glass: glowsAtNight(new THREE.MeshPhysicalMaterial({
      color: palette.glass, roughness: 0.04, metalness: 0.1, transparent: true, opacity: 0.3, envMapIntensity: 2.2,
      specularIntensity: 1, depthWrite: false,
    }), "#ffc98a", 0, 1.6),
    frosted: glowsAtNight(std("#eef2f2", { transparent: true, opacity: 0.82, roughness: 0.35 }), "#ffd8a8", 0, 0.7),
    leaf: leaf.material,
    leafDepth: leaf.depth,
    foliage: std("#3f5a2c", { roughness: 0.95 }), // the dark inside of a dense crown
    bark: std("#6e5f4f", { map: woodGrainTexture(), roughness: 0.95 }),
    stem: std("#7f7f4c", { map: woodGrainTexture(), roughness: 0.9 }), // banana pseudostem
    soil: std(palette.soil, { map: soilTexture(), roughness: 1 }),
    lawn: std("#ffffff", { map: grassTexture(), roughness: 0.95 }),
    ground: std("#ffffff", { map: groundTexture(), roughness: 1 }),
    water: std(palette.water, { transparent: true, opacity: 0.55, roughness: 0.15 }),
    solar: std(palette.solar, { map: solarTexture(), roughness: 0.18, metalness: 0.3, envMapIntensity: 1.6 }),
    aluminium: std("#c4c7cb", { roughness: 0.35, metalness: 0.8 }),
    steel: std(palette.steel, { roughness: 0.4, metalness: 0.7 }),
    membrane: std("#ffffff", { map: membraneTexture(), roughness: 0.8 }),
    plastic: std("#eceae5", { roughness: 0.55 }),
    tank: std("#e4e2dc", { roughness: 0.6 }),
    acFace: std("#ffffff", { map: acTexture(), roughness: 0.6 }),
    street: std(palette.street, { map: asphaltTexture(), roughness: 0.95 }),
    ramp: std("#d8d4cc", { map: rampTexture(), roughness: 0.92 }),
    sidewalk: std(palette.sidewalk, { map: pavingTexture(), roughness: 0.9 }),
    // flush interior doors are painted the wall colour; the hardware is dark bronze
    doorPaint: litIndoors(std("#f3f0ea", { roughness: 0.5 })),
    garageFloor: litIndoors(std("#c9c6c0", { map: concreteTexture(), roughness: 0.45, envMapIntensity: 1.2 })),
    review: new THREE.MeshBasicMaterial({ color: palette.review, transparent: true, opacity: 0.45, depthWrite: false }),
    picked: new THREE.MeshBasicMaterial({ color: palette.picked, transparent: true, opacity: 0.38, depthWrite: false }),
  };
}

export type Materials = ReturnType<typeof makeMaterials>;
