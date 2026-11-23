// Simple furniture models for the illustrative staging (docs/house/staging.md).
// Each model is built in its own frame: width along x, depth along z, front facing +z,
// standing on y = 0. The caller rotates it to face the item's `facing` side.

export type FurnMat =
  | "fabric" | "linen" | "duvet" | "wood" | "white" | "stone" | "dark" | "steel" | "porcelain"
  | "glass" | "mirror" | "rug" | "leaf" | "pot" | "basalt" | "carA" | "carB" | "carC" | "tyre"
  | "books1" | "books2" | "books3" | "tank" | "pump";

export interface Part {
  shape: "box" | "cyl" | "ico";
  size: [number, number, number]; // box: w,h,d · cyl: radius, height, radius · ico: radius
  pos: [number, number, number];
  mat: FurnMat;
  axis?: "x" | "z"; // cylinders lying down
}

export interface StagingItem {
  room: string;
  type: string;
  box: [number, number, number, number];
  facing: "north" | "south" | "east" | "west";
  seats?: number;
  basins?: number;
  hood?: boolean;
  sink?: boolean;
  glass?: string;
  [extra: string]: unknown;
}

const box = (w: number, h: number, d: number, x: number, y: number, z: number, mat: FurnMat): Part => ({ shape: "box", size: [w, h, d], pos: [x, y + h / 2, z], mat });
const cyl = (r: number, h: number, x: number, y: number, z: number, mat: FurnMat, axis?: "x" | "z"): Part => ({ shape: "cyl", size: [r, h, r], pos: [x, axis ? y : y + h / 2, z], mat, axis });

function legs(W: number, D: number, h: number, inset = 0.05, t = 0.04, mat: FurnMat = "dark"): Part[] {
  const xs = [-W / 2 + inset, W / 2 - inset], zs = [-D / 2 + inset, D / 2 - inset];
  return xs.flatMap((x) => zs.map((z) => box(t, h, t, x, 0, z, mat)));
}

function chair(x: number, z: number, faceZ: 1 | -1 | 0, faceX: 1 | -1 | 0, mat: FurnMat = "wood"): Part[] {
  // seat 0.45, back on the side away from where it faces
  const parts: Part[] = [box(0.44, 0.05, 0.44, x, 0.42, z, mat), ...legs(0.44, 0.44, 0.42, 0.04, 0.03, mat).map((p) => ({ ...p, pos: [p.pos[0] + x, p.pos[1], p.pos[2] + z] as [number, number, number] }))];
  if (faceZ) parts.push(box(0.44, 0.45, 0.04, x, 0.47, z - faceZ * 0.2, mat));
  if (faceX) parts.push(box(0.04, 0.45, 0.44, x - faceX * 0.2, 0.47, z, mat));
  return parts;
}

function sofaParts(W: number, D: number, cushion: FurnMat, frame: FurnMat): Part[] {
  const arm = Math.min(0.2, W * 0.12);
  return [
    box(W, 0.12, D, 0, 0.06, 0, frame),
    box(W - 2 * arm, 0.22, D - 0.2, 0, 0.18, 0.08, cushion),
    box(W, 0.48, 0.22, 0, 0.18, -D / 2 + 0.11, cushion),
    box(arm, 0.42, D, -W / 2 + arm / 2, 0.18, 0, cushion),
    box(arm, 0.42, D, W / 2 - arm / 2, 0.18, 0, cushion),
  ];
}

/** Model parts for one item, given its width W (across its front) and depth D. */
export function modelParts(item: StagingItem, W: number, D: number, index: number): Part[] {
  const back = -D / 2;
  switch (item.type) {
    case "bed": {
      const parts: Part[] = [
        box(W, 0.3, D, 0, 0, 0, "wood"),
        box(W - 0.06, 0.24, D - 0.1, 0, 0.3, 0.03, "linen"),
        box(W - 0.02, 0.07, D * 0.62, 0, 0.5, D * 0.19, "duvet"),
        box(W, 1.0, 0.08, 0, 0, back + 0.04, "fabric"),
      ];
      const n = W > 1.2 ? 2 : 1;
      for (let i = 0; i < n; i++) parts.push(box(W / n - 0.14, 0.12, 0.36, -W / 2 + (W / n) * (i + 0.5), 0.54, back + 0.32, "linen"));
      return parts;
    }
    case "nightstand":
      return [box(W, 0.5, D, 0, 0, 0, "wood"), cyl(0.07, 0.3, 0, 0.5, 0, "white")];
    case "wardrobe":
    case "cupboard": {
      const h = item.type === "wardrobe" ? 2.3 : 2.1;
      const parts: Part[] = [box(W, h, D, 0, 0, 0, "white")];
      const doors = Math.max(1, Math.round(W / 0.6));
      for (let i = 1; i < doors; i++) parts.push(box(0.01, h - 0.1, 0.01, -W / 2 + (W / doors) * i, 0.05, D / 2, "dark"));
      return parts;
    }
    case "tv_unit": {
      const tw = Math.min(W - 0.2, 1.45);
      return [box(W, 0.45, D, 0, 0, 0, "wood"), box(tw, 0.82, 0.05, 0, 0.62, back + 0.12, "dark"), box(0.3, 0.17, 0.2, 0, 0.45, back + 0.15, "dark")];
    }
    case "sofa":
      return sofaParts(W, D, "fabric", "wood");
    case "outdoor_sofa":
      return sofaParts(W, D, "linen", "wood");
    case "armchair":
      return sofaParts(W, D, "fabric", "wood");
    case "coffee_table":
      return [box(W, 0.05, D, 0, 0.38, 0, "wood"), ...legs(W, D, 0.38, 0.06)];
    case "rug":
      return [box(W, 0.012, D, 0, 0.002, 0, "rug")];
    case "dining_table":
    case "outdoor_table": {
      const parts: Part[] = [box(W, 0.05, D, 0, 0.7, 0, "wood"), ...legs(W, D, 0.7, 0.1, 0.06, "wood")];
      const seats = item.seats ?? 4;
      const ends = seats >= 8 ? 2 : seats % 2 === 1 ? 1 : 0;
      const perSide = Math.max(1, Math.floor((seats - ends) / 2));
      for (let i = 0; i < perSide; i++) {
        const x = -W / 2 + (W / perSide) * (i + 0.5);
        parts.push(...chair(x, D / 2 + 0.32, -1, 0), ...chair(x, -D / 2 - 0.32, 1, 0));
      }
      if (ends >= 1) parts.push(...chair(W / 2 + 0.32, 0, 0, -1));
      if (ends >= 2) parts.push(...chair(-W / 2 - 0.32, 0, 0, 1));
      return parts;
    }
    case "kitchen_base":
    case "utility_counter":
    case "outdoor_sink": {
      const parts: Part[] = [box(W, 0.86, D, 0, 0, 0, item.type === "outdoor_sink" ? "steel" : "white"), box(W + 0.02, 0.04, D + 0.02, 0, 0.86, 0, "stone")];
      if (item.sink || item.type === "outdoor_sink") parts.push(box(0.5, 0.012, D * 0.6, 0, 0.9, 0, "steel"), cyl(0.015, 0.3, 0, 0.9, back + 0.08, "steel"));
      return parts;
    }
    case "island":
      return [box(W - 0.1, 0.86, D - 0.3, 0.05, 0, -0.15, "white"), box(W, 0.04, D, 0, 0.86, 0, "wood")];
    case "kitchenette":
      return [box(W, 0.86, D, 0, 0, 0, "white"), box(W + 0.02, 0.04, D + 0.02, 0, 0.86, 0, "stone"), box(0.3, 0.012, D * 0.6, W / 4, 0.9, 0, "steel"), box(0.25, 0.3, 0.25, -W / 4, 0.9, 0, "dark")];
    case "fridge":
      return [box(W - 0.02, 2.0, D, 0, 0, 0, "steel"), box(0.02, 1.9, 0.02, W / 2 - 0.12, 0.05, D / 2, "dark")];
    case "cooktop": {
      const parts: Part[] = [box(W - 0.05, 0.012, D - 0.08, 0, 0.9, 0, "dark")];
      if (item.hood) parts.push(box(W, 0.12, D * 0.8, 0, 1.6, back + D * 0.4, "steel"), box(0.3, 0.9, 0.3, 0, 1.72, back + 0.15, "steel"));
      return parts;
    }
    case "sink":
      return [box(W * 0.8, 0.012, D * 0.65, 0, 0.9, 0.02, "steel"), cyl(0.015, 0.32, 0, 0.9, back + 0.08, "steel")];
    case "stool":
      return [cyl(Math.min(W, D) / 2 - 0.02, 0.05, 0, 0.7, 0, "wood"), cyl(0.025, 0.7, 0, 0, 0, "dark"), cyl(0.16, 0.02, 0, 0, 0, "dark")];
    case "toilet":
      return [box(0.36, 0.38, D * 0.55, 0, 0, D * 0.12, "porcelain"), box(W, 0.4, 0.18, 0, 0.35, back + 0.09, "porcelain"), box(0.38, 0.04, D * 0.55, 0, 0.38, D * 0.12, "white")];
    case "vanity": {
      const parts: Part[] = [box(W, 0.45, D, 0, 0.4, 0, "wood"), box(W, 0.03, D, 0, 0.85, 0, "white"), box(W - 0.1, 0.9, 0.02, 0, 1.15, back + 0.01, "mirror")];
      const n = item.basins ?? 1;
      for (let i = 0; i < n; i++) parts.push(box(0.42, 0.12, D * 0.7, -W / 2 + (W / n) * (i + 0.5), 0.88, 0.02, "porcelain"));
      return parts;
    }
    case "basin":
      return [box(W, 0.14, D, 0, 0.72, 0, "porcelain"), box(W, 0.7, 0.02, 0, 1.15, back + 0.01, "mirror")];
    case "bathtub":
      return [box(W, 0.55, D, 0, 0, 0, "porcelain"), box(W - 0.14, 0.02, D - 0.14, 0, 0.54, 0, "glass")];
    case "partition":
      return [box(W, 2.1, D, 0, 0, 0, "white")];
    case "washer_dryer":
      return [
        box(W, 0.85, D, 0, 0, 0, "white"), box(W, 0.85, D, 0, 0.87, 0, "white"),
        cyl(0.2, 0.02, 0, 0.42, D / 2 + 0.005, "glass", "z"), cyl(0.2, 0.02, 0, 1.29, D / 2 + 0.005, "glass", "z"),
      ];
    case "console":
      return [box(W, 0.45, D, 0, 0, 0, "wood")];
    case "desk":
      return [box(W, 0.04, D, 0, 0.72, 0, "wood"), ...legs(W, D, 0.72, 0.05, 0.04, "white"), box(Math.min(W - 0.2, 0.6), 0.36, 0.03, 0, 0.95, back + 0.12, "dark")];
    case "chair":
      return [cyl(0.24, 0.06, 0, 0.44, 0, "fabric"), cyl(0.03, 0.42, 0, 0.02, 0, "dark"), box(0.44, 0.5, 0.05, 0, 0.5, back + 0.03, "fabric"), cyl(0.26, 0.02, 0, 0, 0, "dark")];
    case "bookshelf": {
      const parts: Part[] = [box(W, 1.9, D, 0, 0, -0.02, "wood")];
      const books: FurnMat[] = ["books1", "books2", "books3"];
      for (let s = 0; s < 4; s++) parts.push(box(W - 0.1, 0.28, D - 0.06, 0, 0.12 + s * 0.45, 0.02, books[(s + index) % 3]));
      return parts;
    }
    case "plant":
      return [cyl(Math.min(W, D) / 2 - 0.04, 0.42, 0, 0, 0, "pot"), cyl(0.02, 0.5, 0, 0.42, 0, "wood"), { shape: "ico", size: [0.38, 0.38, 0.38], pos: [0, 1.15, 0], mat: "leaf" }];
    case "car": {
      const colour: FurnMat = (["carA", "carB", "carC"] as FurnMat[])[index % 3];
      const parts: Part[] = [box(W, 0.78, D, 0, 0.3, 0, colour), box(W - 0.14, 0.62, D * 0.58, 0, 1.08, -D * 0.04, "glass"), box(W - 0.2, 0.05, D * 0.55, 0, 1.7, -D * 0.04, colour)];
      for (const x of [-W / 2 + 0.12, W / 2 - 0.12]) for (const z of [-D / 2 + 0.8, D / 2 - 0.85]) parts.push(cyl(0.38, 0.26, x, 0.38, z, "tyre", "x"));
      return parts;
    }
    case "bikes": {
      const parts: Part[] = [];
      for (const x of [-W / 4, W / 4]) {
        parts.push(box(0.04, 0.45, D * 0.6, x, 0.4, 0, "dark"));
        for (const z of [-D / 2 + 0.36, D / 2 - 0.36]) parts.push(cyl(0.34, 0.04, x, 0.36, z, "tyre", "x"));
      }
      return parts;
    }
    case "shelving": {
      const parts: Part[] = [];
      for (const h of [0.05, 0.6, 1.15, 1.7]) parts.push(box(W, 0.03, D, 0, h, 0, "steel"));
      for (const x of [-W / 2 + 0.02, W / 2 - 0.02]) for (const z of [-D / 2 + 0.02, D / 2 - 0.02]) parts.push(box(0.03, 1.8, 0.03, x, 0, z, "steel"));
      for (let i = 0; i < Math.floor(W / 0.7); i++) parts.push(box(0.5, 0.3, D * 0.7, -W / 2 + 0.4 + i * 0.7, 0.63, 0, (["books1", "books2", "books3"] as FurnMat[])[i % 3]));
      return parts;
    }
    case "workbench":
      return [box(W, 0.05, D, 0, 0.88, 0, "wood"), ...legs(W, D, 0.88, 0.05, 0.05, "steel"), box(W, 0.8, 0.02, 0, 1.0, back + 0.01, "pot")];
    case "tank":
      return [cyl(Math.min(W, D) / 2, 1.5, 0, 0, 0, "tank")];
    case "pump":
      return [box(W, 0.4, D, 0, 0, 0, "pump"), cyl(0.12, W * 0.6, 0, 0.55, 0, "steel", "x")];
    case "panel":
      return [box(W, 1.1, D, 0, 0.7, 0, "white")];
    case "battery_rack":
      return [box(W, 1.6, D, 0, 0, 0, "white"), box(W - 0.1, 0.03, 0.01, 0, 1.3, D / 2, "leaf")];
    case "grill":
      return [box(W, 0.12, D, 0, 0.82, 0, "dark"), box(W * 0.9, 0.25, D * 0.9, 0, 0.94, 0, "dark"), ...legs(W, D, 0.82, 0.08, 0.04, "dark")];
    default:
      return [box(W, 0.5, D, 0, 0, 0, "white")];
  }
}
