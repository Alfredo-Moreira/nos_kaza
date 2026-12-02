// Furniture models for the illustrative staging (docs/designs/<id>/staging.md) and the spec's
// own kitchen and dining fixtures. Each model is built in its own frame: width W along x,
// depth D along z, front facing +z, standing on y = 0; the caller rotates it to face the
// item's `facing` side. Models are plain data (parts), so Furniture.tsx can merge every
// part of a level into one mesh per material class.
//
// Parts are boxes, rounded boxes, pillows, cylinders, spheres, lathes, tori, tubes,
// extrusions and leaf cards. Each names a finish (FINISH below): a material class plus a
// colour, so many colours share one material (vertex colours) and draw calls stay low.
import { CUT_HEIGHT } from "../animation/buildSequence";

/** Material classes; each is one shared material (Furniture.tsx). */
export type MatClass =
  | "fabric" | "wood" | "stone" | "matte" | "satin" | "gloss" | "metal" | "chrome" | "paint"
  | "glass" | "mirror" | "rug" | "books" | "hob" | "leaf" | "glow";

export const FINISH = {
  // upholstery and textiles
  oatmeal: ["fabric", "#d2c7b6"], greige: ["fabric", "#b7ab99"], terracotta: ["fabric", "#b0603d"], ochre: ["fabric", "#c99a4a"],
  sage: ["fabric", "#8f9a76"], charcoal: ["fabric", "#4d4c4b"], sheet: ["fabric", "#f3f0e9"], duvet: ["fabric", "#e5dccd"],
  indigo: ["fabric", "#3f4d66"], cushionOut: ["fabric", "#ece6da"], towel: ["fabric", "#e9e3d8"],
  // wood
  oak: ["wood", "#ceb08c"], walnut: ["wood", "#80583b"], teak: ["wood", "#a8774c"], pine: ["wood", "#dcc39c"],
  // stone and ceramics
  worktop: ["stone", "#ffffff"], slab: ["stone", "#f4efe6"], porcelain: ["gloss", "#fbfbf9"], ceramic: ["satin", "#ebe5db"],
  potClay: ["matte", "#b5704e"], soil: ["matte", "#4a3a2c"], concrete: ["matte", "#b9b4ab"],
  // painted and lacquered
  white: ["satin", "#f2f0ec"], front: ["satin", "#e2dbcf"], lacquer: ["satin", "#efebe4"], plinth: ["matte", "#3a3836"],
  black: ["satin", "#232426"], blackMatte: ["matte", "#2a2a2b"], grey: ["satin", "#8f9399"], darkGrey: ["matte", "#4b4e52"],
  pegboard: ["matte", "#c9a880"], binBlue: ["satin", "#4f6f8f"], binGrey: ["satin", "#9a9c9c"], binSand: ["satin", "#cdbd9c"],
  tankGreen: ["satin", "#4a5d4f"], pumpBlue: ["satin", "#2f63a3"], bikeA: ["satin", "#9c2f2b"], bikeB: ["satin", "#2f6f73"],
  rubber: ["matte", "#1c1c1d"], leather: ["satin", "#3b2c22"], ledGreen: ["glow", "#5fdc78"], redLight: ["gloss", "#9a1c1c"],
  // metal and glass
  steel: ["metal", "#d7dadc"], darkSteel: ["metal", "#7d8186"], chrome: ["chrome", "#eef0f2"], brass: ["chrome", "#c9a56b"],
  glass: ["glass", "#d6e6ec"], mirror: ["mirror", "#e6edf0"], screen: ["gloss", "#0e1013"], blackGlass: ["gloss", "#16181b"],
  carGlass: ["gloss", "#1b2126"],
  // car paints
  carA: ["paint", "#8c979e"], carB: ["paint", "#c5bba9"], carC: ["paint", "#2f3439"],
  // special maps
  rug: ["rug", "#ffffff"], rug2: ["rug", "#d9c6a6"], books: ["books", "#ffffff"], hob: ["hob", "#ffffff"],
  leaf: ["leaf", "#ffffff"], lamp: ["glow", "#f6ead2"], headlight: ["glow", "#f4f4ee"],
} as const satisfies Record<string, readonly [MatClass, string]>;
export type Finish = keyof typeof FINISH;

export interface Part {
  shape: "box" | "rbox" | "pillow" | "cyl" | "sphere" | "lathe" | "torus" | "tube" | "card" | "extrude";
  /** box/rbox/pillow: w, h, d · cyl: radius top, height, radius bottom · sphere: rx, ry, rz ·
   * torus: R, r, arc · card: w, h · lathe/tube/extrude: scale x, y, z */
  size: [number, number, number];
  pos: [number, number, number]; // centre (lathe: base)
  rot?: [number, number, number];
  fin: Finish;
  r?: number; // rbox corner radius · tube radius · extrude bevel
  seg?: number;
  depth?: number; // extrude depth (along the shape's z)
  pts?: Array<[number, number]>; // lathe profile (radius, y) · extrude outline (x, y)
  path?: Array<[number, number, number]>; // tube
  cell?: number; // card atlas cell
  /** Wall-mounted above the cut-away height: hidden while the floor is cut down (Furniture.tsx). */
  high?: boolean;
}

export interface StagingItem {
  room: string;
  type: string;
  box: [number, number, number, number];
  facing: "north" | "south" | "east" | "west";
  /** Optional height of the item's base above its level's floor (metres), e.g. cars at street level. */
  z?: number;
  seats?: number;
  basins?: number;
  hood?: boolean;
  sink?: boolean;
  glass?: string;
  [extra: string]: unknown;
}

type V3 = [number, number, number];
const PI = Math.PI;

// ---------------------------------------------------------------- part helpers (y = bottom unless noted)
const box = (w: number, h: number, d: number, x: number, y: number, z: number, fin: Finish, o: Partial<Part> = {}): Part => ({ shape: "box", size: [w, h, d], pos: [x, y + h / 2, z], fin, ...o });
const rbox = (w: number, h: number, d: number, x: number, y: number, z: number, fin: Finish, r = 0.015, o: Partial<Part> = {}): Part => ({ shape: "rbox", size: [w, h, d], pos: [x, y + h / 2, z], fin, r, ...o });
const pillow = (w: number, h: number, d: number, x: number, y: number, z: number, fin: Finish, o: Partial<Part> = {}): Part => ({ shape: "pillow", size: [w, h, d], pos: [x, y + h / 2, z], fin, ...o });
const cyl = (r: number, h: number, x: number, y: number, z: number, fin: Finish, o: Partial<Part> & { r2?: number } = {}): Part => ({ shape: "cyl", size: [r, h, o.r2 ?? r], pos: [x, y + h / 2, z], fin, seg: 20, ...o });
const cylX = (r: number, len: number, x: number, y: number, z: number, fin: Finish, seg = 20): Part => ({ shape: "cyl", size: [r, len, r], pos: [x, y, z], rot: [0, 0, PI / 2], fin, seg });
const cylZ = (r: number, len: number, x: number, y: number, z: number, fin: Finish, seg = 20): Part => ({ shape: "cyl", size: [r, len, r], pos: [x, y, z], rot: [PI / 2, 0, 0], fin, seg });
const sphere = (rx: number, ry: number, rz: number, x: number, y: number, z: number, fin: Finish): Part => ({ shape: "sphere", size: [rx, ry, rz], pos: [x, y, z], fin });
const lathe = (pts: Array<[number, number]>, x: number, y: number, z: number, fin: Finish, sx = 1, sz = 1, seg = 24): Part => ({ shape: "lathe", size: [sx, 1, sz], pos: [x, y, z], fin, pts, seg });
const torus = (R: number, r: number, x: number, y: number, z: number, fin: Finish, rot: V3 = [PI / 2, 0, 0], arc = PI * 2): Part => ({ shape: "torus", size: [R, r, arc], pos: [x, y, z], rot, fin });
const tube = (path: V3[], r: number, fin: Finish, seg = 6): Part => ({ shape: "tube", size: [1, 1, 1], pos: [0, 0, 0], path, r, fin, seg });
const card = (w: number, h: number, x: number, y: number, z: number, rot: V3, cell: number): Part => ({ shape: "card", size: [w, h, 1], pos: [x, y, z], rot, fin: "leaf", cell });
const shift = (parts: Part[], dx: number, dy: number, dz: number): Part[] =>
  parts.map((p) => ({ ...p, pos: [p.pos[0] + dx, p.pos[1] + dy, p.pos[2] + dz] as V3, path: p.path?.map(([a, b, c]) => [a + dx, b + dy, c + dz] as V3) }));
/** Rotate a group of parts about the y axis (around the origin). */
function turn(parts: Part[], a: number): Part[] {
  const c = Math.cos(a), s = Math.sin(a);
  const rp = ([x, y, z]: V3): V3 => [x * c + z * s, y, -x * s + z * c];
  return parts.map((p) => ({ ...p, pos: rp(p.pos), rot: [p.rot?.[0] ?? 0, (p.rot?.[1] ?? 0) + a, p.rot?.[2] ?? 0], path: p.path?.map(rp) }));
}
/** Split a vertical part at the cut-away height: the part above it is wall-mounted (`high`). */
function splitAtCut(w: number, h: number, d: number, x: number, z: number, fin: Finish, y0 = 0): Part[] {
  if (y0 + h <= CUT_HEIGHT) return [box(w, h, d, x, y0, z, fin)];
  return [box(w, CUT_HEIGHT - y0, d, x, y0, z, fin), box(w, y0 + h - CUT_HEIGHT, d, x, CUT_HEIGHT, z, fin, { high: true })];
}

/** Cloth laid across a bed: a section `t` thick that runs over the top at `top`, rounds over
 * both edges and hangs to `bottom`, flaring a little, extruded `len` along z (centred on z). */
function drape(W: number, top: number, bottom: number, t: number, z: number, len: number, fin: Finish): Part {
  const a = W / 2, rc = Math.min(0.06, (top - bottom) / 2);
  const line: Array<[number, number, number, number]> = [[-a - 0.012, bottom, -1, 0]]; // x, y, outward normal
  for (const [cx, from] of [[-a + rc, PI], [a - rc, PI / 2]]) {
    for (let k = 0; k <= 6; k++) {
      const th = from - (k / 6) * (PI / 2);
      line.push([cx + Math.cos(th) * rc, top - rc + Math.sin(th) * rc, Math.cos(th), Math.sin(th)]);
    }
  }
  line.push([a + 0.012, bottom, 1, 0]);
  const outer = line.map(([x, y, nx, ny]): [number, number] => [x + (nx * t) / 2, y + (ny * t) / 2]);
  const inner = line.map(([x, y, nx, ny]): [number, number] => [x - (nx * t) / 2, y - (ny * t) / 2]).reverse();
  return { shape: "extrude", size: [1, 1, 1], pos: [0, 0, z - len / 2], fin, pts: [...outer, ...inner], depth: len, r: 0.004 };
}

function legs(W: number, D: number, h: number, inset: number, t: number, fin: Finish, y = 0): Part[] {
  const xs = [-W / 2 + inset, W / 2 - inset], zs = [-D / 2 + inset, D / 2 - inset];
  return xs.flatMap((x) => zs.map((z) => box(t, h, t, x, y, z, fin)));
}

// ---------------------------------------------------------------- small accessories

/** A table or bedside lamp: ceramic base and a glowing drum shade. */
const lamp = (x: number, y: number, z: number, s = 1): Part[] => [
  lathe([[0, 0], [0.07 * s, 0], [0.09 * s, 0.1 * s], [0.06 * s, 0.22 * s], [0.02 * s, 0.26 * s], [0, 0.26 * s]], x, y, z, "ceramic"),
  cyl(0.13 * s, 0.17 * s, x, y + 0.26 * s, z, "lamp", { r2: 0.15 * s, seg: 24 }),
];
/** A stack of books lying flat. */
const bookStack = (x: number, y: number, z: number, n = 3, seed = 0): Part[] =>
  Array.from({ length: n }, (_, i) => rbox(0.24 - i * 0.02, 0.035, 0.17 - (i % 2) * 0.01, x + ((i + seed) % 2) * 0.01, y + i * 0.036, z, (["indigo", "terracotta", "sheet", "sage"] as Finish[])[(i + seed) % 4], 0.004, { rot: [0, ((i + seed) % 3) * 0.12, 0] }));
/** A small potted plant for shelves and tables. */
const smallPlant = (x: number, y: number, z: number, s = 1): Part[] => [
  lathe([[0, 0], [0.06 * s, 0], [0.075 * s, 0.12 * s], [0.07 * s, 0.13 * s], [0, 0.12 * s]], x, y, z, "ceramic"),
  card(0.3 * s, 0.3 * s, x, y + 0.24 * s, z, [0, 0.4, 0], 3),
  card(0.3 * s, 0.3 * s, x, y + 0.24 * s, z, [0, 0.4 + PI / 2, 0], 3),
];
/** A chrome tap: a column rising from the counter and an arched spout toward +z. */
const tap = (x: number, y: number, z: number, h = 0.28, reach = 0.16): Part[] => [
  cyl(0.022, 0.03, x, y, z, "chrome"),
  tube([[x, y, z], [x, y + h, z], [x, y + h + 0.06, z + reach * 0.4], [x, y + h - 0.02, z + reach]], 0.012, "chrome", 6),
  box(0.012, 0.012, 0.06, x + 0.035, y + 0.12, z, "chrome"),
];

// ---------------------------------------------------------------- seating

function sofaParts(W: number, D: number, cover: Finish, accents: Finish[], o: { frame?: Finish; arm?: number; legs?: Finish } = {}): Part[] {
  const arm = o.arm ?? Math.min(0.18, W * 0.12);
  const inner = W - 2 * arm, n = inner > 1.5 ? 3 : inner > 0.9 ? 2 : 1, cw = inner / n;
  const legFin = o.legs ?? "walnut";
  const parts: Part[] = [
    ...legs(W - 0.04, D - 0.06, 0.1, 0.06, 0.035, legFin),
    rbox(W, 0.2, D - 0.02, 0, 0.1, 0, o.frame ?? cover, 0.03),
    rbox(arm, 0.4, D, -W / 2 + arm / 2, 0.12, 0, cover, 0.07, { seg: 2 }),
    rbox(arm, 0.4, D, W / 2 - arm / 2, 0.12, 0, cover, 0.07, { seg: 2 }),
    rbox(inner + 0.02, 0.46, 0.2, 0, 0.26, -D / 2 + 0.1, o.frame ?? cover, 0.05),
  ];
  for (let i = 0; i < n; i++) {
    const x = -inner / 2 + cw * (i + 0.5);
    parts.push(rbox(cw - 0.012, 0.17, D - 0.26, x, 0.29, 0.07, cover, 0.06, { seg: 2 }));
    parts.push(pillow(cw - 0.03, 0.46, 0.2, x, 0.43, -D / 2 + 0.27, cover, { rot: [-0.18, 0, 0] }));
  }
  accents.forEach((fin, i) => {
    const side = i % 2 ? 1 : -1;
    parts.push(pillow(0.42, 0.4, 0.13, side * (inner / 2 - 0.26), 0.47, -D / 2 + 0.42, fin, { rot: [-0.3, side * -0.35, side * 0.08] }));
  });
  return parts;
}

/** A dining chair: upholstered seat on an oak frame, with a slightly raked back. */
function diningChair(x: number, z: number, face: number, frame: Finish = "oak", seat: Finish = "oatmeal"): Part[] {
  const parts: Part[] = [
    ...legs(0.42, 0.42, 0.44, 0.03, 0.032, frame),
    rbox(0.44, 0.05, 0.44, 0, 0.44, 0, seat, 0.02),
    box(0.03, 0.4, 0.03, -0.18, 0.47, -0.19, frame, { rot: [-0.1, 0, 0] }),
    box(0.03, 0.4, 0.03, 0.18, 0.47, -0.19, frame, { rot: [-0.1, 0, 0] }),
    rbox(0.42, 0.18, 0.025, 0, 0.66, -0.215, frame, 0.01, { rot: [-0.12, 0, 0] }),
  ];
  return shift(turn(parts, face), x, 0, z);
}

/** An outdoor chair in teak with a cushion. */
function outdoorChair(x: number, z: number, face: number): Part[] {
  const parts: Part[] = [
    ...legs(0.5, 0.52, 0.42, 0.03, 0.04, "teak"),
    ...[-0.2, -0.1, 0, 0.1, 0.2].map((sx) => box(0.08, 0.025, 0.5, sx, 0.42, 0, "teak")),
    rbox(0.48, 0.06, 0.46, 0, 0.445, 0.01, "cushionOut", 0.025),
    ...[0.52, 0.64, 0.76].map((y) => box(0.5, 0.06, 0.025, 0, y, -0.25, "teak", { rot: [-0.12, 0, 0] })),
    box(0.04, 0.24, 0.52, -0.25, 0.42, 0, "teak"), box(0.04, 0.24, 0.52, 0.25, 0.42, 0, "teak"),
  ];
  return shift(turn(parts, face), x, 0, z);
}

function tableWithChairs(item: StagingItem, W: number, D: number, outdoor: boolean, index: number): Part[] {
  const parts: Part[] = [];
  if (outdoor) {
    for (let x = -W / 2 + 0.02; x < W / 2 - 0.05; x += 0.105) parts.push(box(0.09, 0.03, D, x + 0.045, 0.71, 0, "teak"));
    parts.push(...legs(W, D, 0.71, 0.06, 0.05, "black"), box(W - 0.1, 0.05, 0.04, 0, 0.64, -D / 2 + 0.06, "black"), box(W - 0.1, 0.05, 0.04, 0, 0.64, D / 2 - 0.06, "black"));
  } else {
    parts.push(rbox(W, 0.04, D, 0, 0.71, 0, "oak", 0.012));
    for (const x of [-W / 2 + 0.09, W / 2 - 0.09]) for (const z of [-D / 2 + 0.09, D / 2 - 0.09]) parts.push(box(0.055, 0.71, 0.055, x, 0, z, "oak"));
    parts.push(box(W - 0.24, 0.07, 0.025, 0, 0.64, -D / 2 + 0.1, "oak"), box(W - 0.24, 0.07, 0.025, 0, 0.64, D / 2 - 0.1, "oak"));
    // a bowl and a vase of greenery in the middle
    parts.push(lathe([[0, 0], [0.05, 0], [0.13, 0.07], [0.14, 0.08], [0.12, 0.075], [0, 0.03]], -0.18, 0.75, 0, "ceramic"));
    parts.push(...smallPlant(0.22, 0.75, 0.02, 1.2));
  }
  const seats = item.seats ?? 4;
  const ends = seats >= 8 ? 2 : seats % 2 === 1 ? 1 : 0;
  const perSide = Math.max(1, Math.floor((seats - ends) / 2));
  const chair = outdoor ? outdoorChair : (x: number, z: number, f: number) => diningChair(x, z, f, "oak", index % 2 ? "greige" : "oatmeal");
  const off = outdoor ? 0.36 : 0.3;
  for (let i = 0; i < perSide; i++) {
    const x = -W / 2 + (W / perSide) * (i + 0.5);
    parts.push(...chair(x, D / 2 + off, PI), ...chair(x, -D / 2 - off, 0));
  }
  if (ends >= 1) parts.push(...chair(W / 2 + off, 0, -PI / 2));
  if (ends >= 2) parts.push(...chair(-W / 2 - off, 0, PI / 2));
  return parts;
}

// ---------------------------------------------------------------- kitchen

/** Base units: recessed plinth, flat fronts (doors and drawer stacks), a handleless rail, worktop. */
function baseUnits(W: number, D: number, front: Finish, top: Finish = "worktop"): Part[] {
  const parts: Part[] = [box(W - 0.02, 0.1, D - 0.1, 0, 0, -0.05, "plinth"), box(W, 0.74, D - 0.03, 0, 0.1, -0.015, front)];
  const n = Math.max(1, Math.round(W / 0.6)), uw = W / n, fz = D / 2 - 0.012;
  for (let i = 0; i < n; i++) {
    const x = -W / 2 + uw * (i + 0.5);
    if (i % 2 === 1 && n > 1) {
      for (const [y, h] of [[0.105, 0.3], [0.41, 0.22], [0.635, 0.17]]) parts.push(rbox(uw - 0.006, h - 0.006, 0.02, x, y, fz, front, 0.003));
    } else {
      parts.push(rbox(uw - 0.006, 0.7, 0.02, x, 0.105, fz, front, 0.003));
    }
  }
  parts.push(box(W, 0.03, 0.025, 0, 0.81, D / 2 - 0.03, "blackMatte")); // handleless rail
  parts.push(rbox(W + 0.01, 0.03, D + 0.01, 0, 0.84, 0, top, 0.004));
  return parts;
}

/** An undermount steel sink with a gooseneck tap, set into a worktop at height y. */
const sinkParts = (x: number, y: number, z: number, w = 0.5, d = 0.4): Part[] => [
  box(w + 0.03, 0.004, d + 0.03, x, y, z, "steel"),
  box(w, 0.003, d, x, y + 0.003, z, "darkSteel"),
  cyl(0.03, 0.002, x, y + 0.006, z, "black"),
  ...tap(x, y, z - d / 2 - 0.05, 0.3, d * 0.45),
];

// ---------------------------------------------------------------- bathroom

/** A round vessel basin standing on a counter at height y (inside visible). */
const vessel = (x: number, y: number, z: number, r = 0.2, sx = 1, sz = 1): Part =>
  lathe([[0, 0], [r * 0.45, 0], [r * 0.9, r * 0.35], [r, r * 0.65], [r * 0.93, r * 0.68], [r * 0.82, r * 0.42], [r * 0.4, r * 0.12], [0, r * 0.1]], x, y, z, "porcelain", sx, sz, 28);

/** A wall-hung toilet: an elongated bowl with seat and lid closed, the flush plate on the wall. */
function toilet(W: number, D: number): Part[] {
  const back = -D / 2, ext = 1.42, r = Math.min(0.19, W / 2 - 0.01);
  const zc = back + 0.12 + r * ext;
  return [
    rbox(Math.min(W, 0.42), 0.22, 0.12, 0, 0.2, back + 0.06, "porcelain", 0.04),
    lathe([[0, 0.2], [r * 0.55, 0.2], [r * 0.85, 0.25], [r * 0.98, 0.32], [r, 0.38], [0, 0.385]], 0, 0, zc, "porcelain", 1, ext, 28),
    lathe([[0, 0], [r + 0.005, 0], [r + 0.005, 0.02], [0, 0.02]], 0, 0.385, zc, "white", 1, ext, 28),
    lathe([[0, 0], [r * 0.98, 0], [r * 0.95, 0.018], [0, 0.024]], 0, 0.405, zc, "white", 1, ext, 28),
    rbox(0.24, 0.16, 0.012, 0, 0.92, back + 0.006, "white", 0.005), // flush plate on the wall
    box(0.07, 0.07, 0.004, -0.045, 0.965, back + 0.013, "chrome"), box(0.07, 0.07, 0.004, 0.045, 0.965, back + 0.013, "chrome"),
  ];
}

function showerParts(item: StagingItem): Part[] {
  // drawn in the level frame (spec x, three y up, three z = -spec y)
  const [x0, y0, x1, y1] = item.box;
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, w = x1 - x0, d = y1 - y0;
  const parts: Part[] = [box(w, 0.012, d, cx, 0, -cy, "slab")];
  const sides = String(item.glass ?? "").split(",").map((s) => s.trim());
  const glassSide = (sw: number, sd: number, px: number, py: number): Part[] => [
    ...splitAtCut(sw, 2.0, sd, px, -py, "glass", 0.012),
    box(sw > sd ? sw : 0.024, 0.02, sd > sw ? sd : 0.024, px, 1.99, -py, "chrome", { high: true }),
  ];
  const wallSide = (sw: number, sd: number, px: number, py: number): Part[] => splitAtCut(sw, 2.1, sd, px, -py, "slab");
  const t = 0.012;
  for (const [side, sw, sd, px, py] of [
    ["south", w, t, cx, y0 + t / 2], ["north", w, t, cx, y1 - t / 2], ["west", t, d, x0 + t / 2, cy], ["east", t, d, x1 - t / 2, cy],
  ] as Array<[string, number, number, number, number]>) {
    parts.push(...(sides.includes(side) ? glassSide(sw, sd, px, py) : wallSide(sw, sd, px, py)));
  }
  // linear drain along the back wall, a mixer at 1.1 m and a rain head on an arm
  const wall = ["north", "south", "east", "west"].find((s) => !sides.includes(s)) ?? "north";
  const at = (s: string, inset: number): [number, number] =>
    s === "north" ? [cx, y1 - inset] : s === "south" ? [cx, y0 + inset] : s === "east" ? [x1 - inset, cy] : [x0 + inset, cy];
  const along = wall === "north" || wall === "south";
  const [dx, dy] = at(wall, 0.08);
  parts.push(box(along ? w * 0.7 : 0.05, 0.004, along ? 0.05 : d * 0.7, dx, 0.012, -dy, "steel"));
  const [mx, my] = at(wall, 0.03);
  parts.push(along ? rbox(0.14, 0.14, 0.02, mx, 1.0, -my, "chrome", 0.006) : rbox(0.02, 0.14, 0.14, mx, 1.0, -my, "chrome", 0.006));
  const [hx, hy] = at(wall, 0.22);
  parts.push(cyl(0.13, 0.012, hx, 2.08, -hy, "chrome", { high: true, seg: 28 }));
  const [ax, ay] = at(wall, 0.0);
  parts.push({ ...tube([[ax, 2.15, -ay], [(ax + hx) / 2, 2.15, -(ay + hy) / 2], [hx, 2.15, -hy], [hx, 2.09, -hy]], 0.01, "chrome"), high: true });
  return parts;
}

// ---------------------------------------------------------------- basement

/** A large SUV, nose toward +z: an extruded side profile with wheel arches, a dark glass
 * cabin under a painted roof with rails, wheels with alloy rims, lights, mirrors. */
function car(W: number, D: number, paint: Finish): Part[] {
  const L = D * 0.97, h = 1.72, bevel = 0.05;
  const wr = 0.37, fwz = L / 2 - 0.92, rwz = -L / 2 + 0.95;
  // side profile in (z, y): extruded across the width (x)
  const body: Array<[number, number]> = [];
  const arch = (zc: number, from: number, to: number) => { for (let k = 0; k <= 8; k++) { const a = from + ((to - from) * k) / 8; body.push([zc + Math.cos(a) * (wr + 0.05), 0.38 + Math.sin(a) * (wr + 0.05)]); } };
  body.push([-L / 2 + 0.08, 0.28], [-L / 2, 0.45], [-L / 2 + 0.02, 1.02], [L / 2 - 1.05, 1.05], [L / 2 - 0.25, 0.93], [L / 2, 0.84], [L / 2 - 0.02, 0.42], [L / 2 - 0.12, 0.3]);
  arch(fwz, 0, PI);
  arch(rwz, 0, PI);
  const cabin: Array<[number, number]> = [[-L / 2 + 0.12, 1.0], [L / 2 - 1.02, 1.0], [L / 2 - 1.72, h - 0.06], [-L / 2 + 0.3, h - 0.06], [-L / 2 + 0.16, 1.5]];
  const parts: Part[] = [
    { shape: "extrude", size: [1, 1, 1], pos: [-(W - 2 * bevel) / 2, 0, 0], rot: [0, PI / 2, 0], fin: paint, pts: body.map(([z, y]) => [-z, y] as [number, number]), r: bevel, depth: W - 2 * bevel },
    { shape: "extrude", size: [1, 1, 1], pos: [-(W - 0.2 - 2 * 0.02) / 2, 0, 0], rot: [0, PI / 2, 0], fin: "carGlass", pts: cabin.map(([z, y]) => [-z, y] as [number, number]), r: 0.02, depth: W - 0.24 },
    rbox(W - 0.22, 0.05, L * 0.5, 0, h - 0.08, -0.25, paint, 0.02),
    box(0.03, 0.62, 0.12, -(W - 0.2) / 2 - 0.01, 1.03, -0.15, paint), box(0.03, 0.62, 0.12, (W - 0.2) / 2 + 0.01, 1.03, -0.15, paint),
    box(0.04, 0.04, L * 0.45, -(W - 0.5) / 2, h - 0.03, -0.25, "black"), box(0.04, 0.04, L * 0.45, (W - 0.5) / 2, h - 0.03, -0.25, "black"),
    // bumpers, grille, skid plates and lights sit on the bevelled body's faces (L/2 + bevel)
    rbox(W - 0.06, 0.2, 0.1, 0, 0.28, L / 2 + 0.02, "blackMatte", 0.03), rbox(W - 0.06, 0.2, 0.1, 0, 0.28, -L / 2 - 0.02, "blackMatte", 0.03),
    box(W * 0.4, 0.05, 0.02, 0, 0.31, L / 2 + 0.075, "steel"), box(W * 0.4, 0.05, 0.02, 0, 0.31, -L / 2 - 0.075, "steel"),
    rbox(W * 0.46, 0.2, 0.03, 0, 0.56, L / 2 + 0.05, "blackMatte", 0.01),
    ...[0.5, 0.56, 0.62].map((y) => box(W * 0.44, 0.012, 0.01, 0, y, L / 2 + 0.068, "darkSteel")),
    rbox(0.4, 0.09, 0.03, -W / 2 + 0.32, 0.74, L / 2 + 0.035, "headlight", 0.01), rbox(0.4, 0.09, 0.03, W / 2 - 0.32, 0.74, L / 2 + 0.035, "headlight", 0.01),
    rbox(0.34, 0.08, 0.03, -W / 2 + 0.26, 0.88, -L / 2 - 0.045, "redLight", 0.01), rbox(0.34, 0.08, 0.03, W / 2 - 0.26, 0.88, -L / 2 - 0.045, "redLight", 0.01),
    box(0.4, 0.12, 0.01, 0, 0.62, -L / 2 - 0.055, "white"), // number plate
    box(0.4, 0.1, 0.01, 0, 0.4, L / 2 + 0.075, "white"),
    // door seams and handles on both sides
    ...[-1, 1].flatMap((s) => [
      ...[L / 2 - 1.2, -0.15, -1.35].map((z) => box(0.006, 0.6, 0.006, s * (W / 2 + 0.002), 0.42, z, "black")),
      box(0.02, 0.025, 0.14, s * (W / 2 + 0.008), 0.92, L / 2 - 1.42, "darkSteel"), box(0.02, 0.025, 0.14, s * (W / 2 + 0.008), 0.92, -0.4, "darkSteel"),
    ]),
    rbox(0.08, 0.1, 0.16, -W / 2 - 0.02, 1.02, L / 2 - 1.15, paint, 0.02), rbox(0.08, 0.1, 0.16, W / 2 + 0.02, 1.02, L / 2 - 1.15, paint, 0.02),
  ];
  for (const z of [fwz, rwz]) {
    for (const s of [-1, 1]) {
      const x = s * (W / 2 - 0.15);
      parts.push(cylX(wr, 0.26, x, wr, z, "rubber", 24));
      parts.push(cylX(wr * 0.64, 0.03, x + s * 0.12, wr, z, "steel", 20));
      parts.push(cylX(wr * 0.2, 0.04, x + s * 0.13, wr, z, "darkSteel", 12));
    }
  }
  return parts;
}

/** A bicycle along z: tyres, rims, a diamond frame, fork, bars and saddle. */
function bicycle(x: number, frame: Finish): Part[] {
  const R = 0.34, wz = 0.52, y = R;
  const rear: V3 = [x, y, -wz], front: V3 = [x, y, wz];
  const bb: V3 = [x, 0.3, -0.05], seat: V3 = [x, 0.86, -0.2], head: V3 = [x, 0.84, 0.36], headLow: V3 = [x, 0.68, 0.4];
  const parts: Part[] = [];
  for (const c of [rear, front]) {
    parts.push(torus(R, 0.018, c[0], c[1], c[2], "rubber", [0, PI / 2, 0]));
    parts.push(torus(R - 0.03, 0.008, c[0], c[1], c[2], "steel", [0, PI / 2, 0]));
    parts.push(cylX(0.03, 0.08, c[0], c[1], c[2], "darkSteel", 10));
  }
  for (const [a, b] of [[bb, seat], [seat, head], [bb, headLow], [bb, rear], [seat, rear], [headLow, front], [head, headLow]] as Array<[V3, V3]>) parts.push(tube([a, b], 0.016, frame, 6));
  parts.push(tube([[x, 0.92, -0.22], seat], 0.012, "darkSteel"));
  parts.push(rbox(0.12, 0.05, 0.24, x, 0.92, -0.24, "rubber", 0.02));
  parts.push(tube([[x, 0.84, 0.36], [x, 0.98, 0.33]], 0.013, "darkSteel"));
  parts.push(tube([[x - 0.27, 0.99, 0.31], [x, 0.98, 0.33], [x + 0.27, 0.99, 0.31]], 0.012, "black"));
  return parts;
}

/** A ribbed vertical poly tank. */
const ribbedTank = (r: number, h: number, fin: Finish): Part => {
  const pts: Array<[number, number]> = [[0, 0], [r * 0.97, 0], [r, 0.04]];
  const ribs = Math.max(3, Math.round((h - 0.3) / 0.22));
  for (let k = 1; k <= ribs; k++) { const y = 0.04 + ((h - 0.34) * k) / ribs; pts.push([r, y - 0.05], [r * 1.025, y - 0.025], [r, y]); }
  pts.push([r * 0.96, h - 0.2], [r * 0.8, h - 0.08], [r * 0.42, h - 0.02], [r * 0.25, h], [r * 0.25, h + 0.06], [0, h + 0.07]);
  return lathe(pts, 0, 0, 0, fin, 1, 1, 28);
};

// ---------------------------------------------------------------- models

/** Model parts for one item, given its width W (across its front) and depth D. */
export function modelParts(item: StagingItem, W: number, D: number, index: number): Part[] {
  const back = -D / 2, front = D / 2;
  switch (item.type) {
    case "bed": {
      const parts: Part[] = [
        ...legs(W - 0.1, D - 0.2, 0.07, 0.05, 0.04, "walnut"),
        rbox(W, 0.26, D - 0.08, 0, 0.07, 0.04, "greige", 0.03),
        rbox(W + 0.04, 0.32, 0.08, 0, 0.06, back + 0.04, "greige", 0.02),
        rbox(W - 0.06, 0.24, D - 0.16, 0, 0.31, 0.06, "sheet", 0.06, { seg: 2 }),
      ];
      // channel-tufted upholstered headboard
      const n = Math.max(3, Math.round(W / 0.3)), pw = (W + 0.04) / n;
      for (let i = 0; i < n; i++) parts.push(pillow(pw - 0.008, 0.78, 0.09, -W / 2 - 0.02 + pw * (i + 0.5), 0.38, back + 0.06, "greige"));
      // duvet over the foot two-thirds, draped over the sides, with a turned-down sheet
      const dl = D * 0.64, dz = front - 0.02 - dl / 2;
      parts.push(drape(W + 0.01, 0.57, 0.36, 0.05, dz, dl, "duvet"));
      parts.push(rbox(W + 0.03, 0.22, 0.03, 0, 0.36, front - 0.02, "duvet", 0.012));
      parts.push(rbox(W + 0.02, 0.05, 0.2, 0, 0.555, dz - dl / 2 + 0.08, "sheet", 0.025, { seg: 2 }));
      // a throw across the foot
      const accent: Finish = (["terracotta", "charcoal", "ochre", "sage"] as Finish[])[index % 4];
      parts.push(drape(W + 0.1, 0.612, 0.38, 0.02, front - 0.32, 0.42, accent));
      // sleeping pillows and cushions
      const np = W > 1.2 ? 2 : 1;
      for (let i = 0; i < np; i++) {
        const x = -W / 2 + (W / np) * (i + 0.5);
        parts.push(pillow(W / np - 0.12, 0.17, 0.48, x, 0.54, back + 0.34, "sheet", { rot: [-0.16, 0, 0] }));
        parts.push(pillow(0.42, 0.36, 0.13, x * 0.75, 0.6, back + 0.54, i ? accent : "oatmeal", { rot: [-0.35, (i ? -1 : 1) * 0.12, 0] }));
      }
      return parts;
    }
    case "nightstand":
      return [
        ...legs(W - 0.04, D - 0.04, 0.12, 0.03, 0.025, "black"),
        rbox(W, 0.36, D, 0, 0.12, 0, "walnut", 0.01),
        box(W - 0.06, 0.004, 0.005, 0, 0.3, front, "black"),
        box(0.12, 0.012, 0.012, 0, 0.36, front + 0.006, "brass"),
        ...lamp(-W * 0.1, 0.48, -0.02),
        ...bookStack(W * 0.18, 0.48, 0.08, 2, index),
      ];
    case "wardrobe":
    case "cupboard": {
      // a wardrobe: light oak doors on a white carcass, long black pulls; a cupboard: white lacquer, brass pulls
      const robe = item.type === "wardrobe";
      const h = robe ? 2.3 : 2.1;
      const door: Finish = robe ? "oak" : "lacquer";
      const parts: Part[] = [box(W - 0.04, 0.08, D - 0.06, 0, 0, -0.03, "plinth"), box(W, h - 0.08, D - 0.02, 0, 0.08, -0.01, "lacquer")];
      const doors = Math.max(1, Math.round(W / 0.55)), dw = W / doors;
      for (let i = 0; i < doors; i++) {
        const x = -W / 2 + dw * (i + 0.5);
        parts.push(rbox(dw - 0.008, h - 0.1, 0.022, x, 0.09, front - 0.011, door, 0.003));
        const hx = x + (i % 2 ? -1 : 1) * (dw / 2 - 0.05);
        parts.push(robe ? box(0.012, 0.9, 0.022, hx, 0.62, front + 0.011, "black") : box(0.014, 0.42, 0.02, hx, 0.85, front + 0.01, "brass"));
      }
      // shadow gaps: dark behind the joints between the doors, not the white carcass
      // (in front of the carcass face at front - 0.02, between the doors' sides)
      for (let i = 1; i < doors; i++) parts.push(box(0.012, h - 0.1, 0.004, -W / 2 + dw * i, 0.09, front - 0.016, "blackMatte"));
      return parts;
    }
    case "tv_unit": {
      const tw = Math.min(W - 0.12, 1.45), th = tw * 0.5625;
      const parts: Part[] = [
        ...legs(W - 0.06, D - 0.06, 0.12, 0.04, 0.03, "black"),
        rbox(W, 0.36, D, 0, 0.12, 0, "walnut", 0.01),
      ];
      const n = Math.max(2, Math.round(W / 0.45)), dw = W / n;
      for (let i = 1; i < n; i++) parts.push(box(0.004, 0.32, 0.004, -W / 2 + dw * i, 0.14, front, "black"));
      for (let k = 0; k < 9; k++) parts.push(box(0.008, 0.3, 0.006, -W / 2 + 0.08 + k * 0.03, 0.15, front + 0.002, "black")); // slatted door
      // TV on a pedestal stand, thin bezel
      parts.push(box(0.32, 0.012, 0.2, 0, 0.48, back + 0.16, "black"), box(0.06, 0.12, 0.03, 0, 0.49, back + 0.13, "black"));
      parts.push(rbox(tw, th, 0.035, 0, 0.58, back + 0.12, "black", 0.006), box(tw - 0.02, th - 0.02, 0.004, 0, 0.59, back + 0.139, "screen"));
      parts.push(...smallPlant(W / 2 - 0.15, 0.48, 0.02, 1.1), ...bookStack(-W / 2 + 0.2, 0.48, 0.04, 3, index));
      return parts;
    }
    case "sofa":
      return sofaParts(W, D, "oatmeal", index % 2 ? ["terracotta", "ochre"] : ["sage", "terracotta"]);
    case "outdoor_sofa": {
      const parts = sofaParts(W, D, "cushionOut", ["terracotta", "indigo"], { frame: "teak", arm: 0.1, legs: "teak" });
      return parts;
    }
    case "armchair": {
      // a lounge chair: oak frame, deep cushion, slim arms
      const parts: Part[] = [
        ...legs(W - 0.04, D - 0.04, 0.24, 0.03, 0.04, "oak"),
        box(0.05, 0.04, D - 0.04, -W / 2 + 0.05, 0.56, 0, "oak"), box(0.05, 0.04, D - 0.04, W / 2 - 0.05, 0.56, 0, "oak"),
        box(0.04, 0.32, 0.04, -W / 2 + 0.05, 0.24, D / 2 - 0.05, "oak"), box(0.04, 0.32, 0.04, W / 2 - 0.05, 0.24, D / 2 - 0.05, "oak"),
        rbox(W - 0.14, 0.06, D - 0.06, 0, 0.24, 0, "oak", 0.01),
        rbox(W - 0.16, 0.16, D - 0.12, 0, 0.29, 0.04, index % 2 ? "ochre" : "sage", 0.05, { seg: 2 }),
        pillow(W - 0.18, 0.56, 0.18, 0, 0.4, back + 0.14, index % 2 ? "ochre" : "sage", { rot: [-0.25, 0, 0] }),
        box(W - 0.1, 0.5, 0.04, 0, 0.3, back + 0.03, "oak", { rot: [-0.2, 0, 0] }),
      ];
      return parts;
    }
    case "coffee_table":
      return [
        rbox(W, 0.035, D, 0, 0.36, 0, "walnut", 0.015),
        ...legs(W - 0.04, D - 0.04, 0.36, 0.05, 0.025, "black"),
        box(W - 0.12, 0.015, D - 0.12, 0, 0.12, 0, "black"),
        ...bookStack(-W * 0.2, 0.395, -D * 0.1, 3, index),
        lathe([[0, 0], [0.04, 0], [0.11, 0.06], [0.12, 0.065], [0.105, 0.06], [0, 0.025]], W * 0.22, 0.395, D * 0.12, "ceramic"),
      ];
    case "rug":
      return [box(W, 0.012, D, 0, 0.002, 0, index % 2 ? "rug2" : "rug")];
    case "dining_table":
      return tableWithChairs(item, W, D, false, index);
    case "outdoor_table":
      return tableWithChairs(item, W, D, true, index);
    case "kitchen_base":
    case "utility_counter": {
      const parts = baseUnits(W, D, item.type === "utility_counter" ? "white" : "front");
      if (item.sink) parts.push(...sinkParts(0, 0.87, 0.02, Math.min(0.5, W * 0.6), Math.min(0.4, D * 0.66)));
      return parts;
    }
    case "outdoor_sink": {
      const parts = baseUnits(W, D, "steel", "steel");
      parts.push(...sinkParts(0, 0.87, 0.02, Math.min(0.5, W * 0.6), Math.min(0.36, D * 0.66)));
      return parts;
    }
    case "island": {
      // kitchen fronts on the working side (back), an oak slatted panel on the stool side, worktop overhang
      const bw = W - 0.06, bd = D - 0.32, bz = -0.13;
      const parts: Part[] = [box(bw - 0.04, 0.1, bd - 0.08, 0, 0, bz, "plinth"), box(bw, 0.74, bd, 0, 0.1, bz, "front")];
      const n = Math.max(1, Math.round(bw / 0.6)), uw = bw / n;
      for (let i = 0; i < n; i++) parts.push(rbox(uw - 0.006, 0.7, 0.02, -bw / 2 + uw * (i + 0.5), 0.105, bz - bd / 2 - 0.008, "front", 0.003));
      for (let x = -bw / 2 + 0.03; x < bw / 2 - 0.02; x += 0.06) parts.push(box(0.04, 0.82, 0.02, x + 0.02, 0.02, bz + bd / 2 + 0.01, "oak"));
      parts.push(rbox(W, 0.04, D, 0, 0.84, 0, "worktop", 0.006));
      parts.push(lathe([[0, 0], [0.05, 0], [0.14, 0.08], [0.15, 0.09], [0.13, 0.085], [0, 0.03]], -W * 0.25, 0.88, 0, "ceramic"));
      return parts;
    }
    case "kitchenette": {
      const parts = baseUnits(W, D, "front");
      parts.push(box(0.45, 0.68, 0.02, W / 2 - 0.25, 0.12, front + 0.005, "steel")); // under-counter fridge door
      parts.push(...sinkParts(-W / 4, 0.87, 0.02, 0.3, Math.min(0.26, D * 0.6)));
      parts.push(rbox(0.2, 0.3, 0.26, W / 4, 0.87, -0.02, "black", 0.02), box(0.12, 0.08, 0.02, W / 4, 0.95, 0.12, "chrome")); // coffee machine
      return parts;
    }
    case "fridge":
      return [
        box(W - 0.06, 0.06, D - 0.1, 0, 0, -0.04, "plinth"),
        rbox(W - 0.02, 1.95, D - 0.04, 0, 0.05, -0.02, "steel", 0.012),
        box(W - 0.03, 0.006, 0.006, 0, 1.25, front - 0.04, "black"),
        box(0.025, 0.7, 0.04, W / 2 - 0.09, 1.35, front - 0.02, "steel"), box(0.025, 0.5, 0.04, W / 2 - 0.09, 0.62, front - 0.02, "steel"),
      ];
    case "cooktop": {
      const parts: Part[] = [box(W - 0.04, 0.008, D - 0.1, 0, 0.87, 0.01, "hob")];
      if (item.hood) {
        parts.push(rbox(W, 0.06, D * 0.82, 0, 1.6, back + D * 0.41, "steel", 0.006, { high: true }));
        parts.push(rbox(0.3, 0.84, 0.26, 0, 1.66, back + 0.14, "steel", 0.006, { high: true }));
      }
      return parts;
    }
    case "sink":
      return sinkParts(0, 0.87, 0.02, Math.min(0.6, W * 0.7), Math.min(0.42, D * 0.7));
    case "stool": {
      const r = Math.min(W, D) / 2 - 0.02;
      const parts: Part[] = [
        lathe([[0, 0], [r, 0], [r, 0.03], [r * 0.92, 0.055], [0, 0.06]], 0, 0.66, 0, "oak", 1, 1, 24),
        torus(r * 0.95, 0.011, 0, 0.26, 0, "black"),
      ];
      for (let k = 0; k < 4; k++) {
        const a = PI / 4 + (k * PI) / 2, c = Math.cos(a), s = Math.sin(a);
        parts.push(tube([[c * r * 0.62, 0.66, s * r * 0.62], [c * r * 1.05, 0.0, s * r * 1.05]], 0.012, "black"));
      }
      return parts;
    }
    case "toilet":
      return toilet(W, D);
    case "vanity": {
      // a wall-hung oak vanity with drawers, a stone top, vessel basins, tall taps and a mirror
      const parts: Part[] = [
        rbox(W, 0.42, D - 0.02, 0, 0.4, -0.01, "oak", 0.008),
        box(W - 0.04, 0.004, 0.005, 0, 0.6, front - 0.02, "black"),
        rbox(W + 0.01, 0.025, D, 0, 0.82, 0, "worktop", 0.004),
        rbox(W - 0.08, 0.78, 0.02, 0, 1.2, back + 0.012, "mirror", 0.01, { high: true }),
        box(W - 0.04, 0.8, 0.012, 0, 1.19, back + 0.003, "black", { high: true }),
      ];
      const n = item.basins ?? 1;
      for (let i = 0; i < n; i++) {
        const x = -W / 2 + (W / n) * (i + 0.5);
        parts.push(vessel(x, 0.845, 0.03, Math.min(0.19, W / n / 2 - 0.05)));
        parts.push(...tap(x, 0.845, back + 0.08, 0.3, 0.14));
      }
      parts.push(cyl(0.03, 0.14, W / 2 - 0.08, 0.845, back + 0.1, "ceramic"), rbox(0.3, 0.04, 0.18, -W / 2 + 0.2, 0.845, back + 0.12, "towel", 0.01));
      return parts;
    }
    case "basin":
      return [
        lathe([[0, 0.72], [0.12, 0.72], [0.2, 0.76], [0.23, 0.84], [0.22, 0.86], [0.2, 0.84], [0.12, 0.78], [0, 0.77]], 0, 0, 0.02, "porcelain", W / 0.48, D / 0.46, 28),
        tube([[0, 0.97, back], [0, 0.97, back + 0.12], [0, 0.94, back + 0.13]], 0.012, "chrome"),
        rbox(W, 0.62, 0.02, 0, 1.12, back + 0.01, "mirror", 0.01, { high: true }),
      ];
    case "bathtub": {
      // an alcove tub: rim walls round a hollow, a chrome spout and mixer on the back wall
      const t = 0.08;
      return [
        rbox(W, 0.42, D, 0, 0, 0, "porcelain", 0.02),
        rbox(W, 0.14, t, 0, 0.42, front - t / 2, "porcelain", 0.03), rbox(W, 0.14, t + 0.04, 0, 0.42, back + (t + 0.04) / 2, "porcelain", 0.03),
        rbox(t + 0.04, 0.14, D - 0.02, -W / 2 + (t + 0.04) / 2, 0.42, 0, "porcelain", 0.03), rbox(t, 0.14, D - 0.02, W / 2 - t / 2, 0.42, 0, "porcelain", 0.03),
        box(W - 0.3, 0.004, D - 0.26, 0.02, 0.42, 0, "slab"),
        tube([[-W / 2 + 0.12, 0.62, back + 0.02], [-W / 2 + 0.12, 0.62, back + 0.12], [-W / 2 + 0.12, 0.58, back + 0.15]], 0.014, "chrome"),
        rbox(0.08, 0.08, 0.02, -W / 2 + 0.32, 0.64, back + 0.02, "chrome", 0.006),
        rbox(0.5, 0.025, 0.3, W / 2 - 0.35, 0.565, back + 0.06, "towel", 0.01, { rot: [0, 0.1, 0] }),
      ];
    }
    case "partition":
      return splitAtCut(W, 2.1, D, 0, 0, "slab");
    case "washer_dryer": {
      const parts: Part[] = [];
      for (const y of [0, 0.86]) {
        parts.push(rbox(W - 0.01, 0.85, D, 0, y, 0, "white", 0.015));
        parts.push(torus(0.17, 0.02, 0, y + 0.4, front + 0.005, "chrome", [0, 0, 0]));
        parts.push(cylZ(0.155, 0.02, 0, y + 0.4, front + 0.004, "blackGlass", 28));
        parts.push(box(W - 0.06, 0.08, 0.006, 0, y + 0.72, front, "grey"), rbox(0.16, 0.05, 0.01, -W / 2 + 0.12, y + 0.735, front + 0.004, "white", 0.005));
      }
      return parts;
    }
    case "console":
      return [
        rbox(W, 0.035, D, 0, 0.43, 0, "oak", 0.01),
        box(0.025, 0.43, D - 0.02, -W / 2 + 0.04, 0, 0, "black"), box(0.025, 0.43, D - 0.02, W / 2 - 0.04, 0, 0, "black"),
        box(W - 0.1, 0.02, D - 0.06, 0, 0.12, 0, "oak"),
        ...[-0.4, -0.12, 0.2].filter((x) => Math.abs(x) < W / 2 - 0.15).flatMap((x, i) => [rbox(0.1, 0.07, 0.26, x, 0.14, 0, i % 2 ? "leather" : "white", 0.03), rbox(0.1, 0.07, 0.26, x + 0.12, 0.14, 0, i % 2 ? "leather" : "white", 0.03)]),
        ...smallPlant(W / 2 - 0.15, 0.465, 0, 1),
      ];
    case "hall_console": {
      // a slim oak hall table on black frame legs, a vase and books on it, and above it on the wall
      // a mirror in a thin black frame, or a framed canvas in the brand's earth tones (`art: true`)
      const parts: Part[] = [
        rbox(W, 0.03, D, 0, 0.8, 0, "oak", 0.006),
        box(W - 0.12, 0.02, D - 0.06, 0, 0.22, 0, "oak"),
        ...smallPlant(W / 2 - 0.2, 0.83, 0, 1.3),
        ...bookStack(-W / 2 + 0.25, 0.83, 0, 3, index),
      ];
      for (const x of [-W / 2 + 0.04, W / 2 - 0.04]) parts.push(box(0.025, 0.8, 0.025, x, 0, back + 0.04, "black"), box(0.025, 0.8, 0.025, x, 0, front - 0.04, "black"), box(0.025, 0.025, D - 0.08, x, 0.2, 0, "black"));
      const fw = Math.min(W - 0.2, 1.2);
      if (item.art) {
        parts.push(box(fw, 0.9, 0.03, 0, 1.3, back + 0.015, "black", { high: true }), box(fw - 0.06, 0.84, 0.01, 0, 1.33, back + 0.035, "greige", { high: true }));
        parts.push(box(fw * 0.32, 0.5, 0.005, -fw * 0.16, 1.45, back + 0.043, "ochre", { high: true }), box(fw * 0.22, 0.34, 0.005, fw * 0.16, 1.57, back + 0.043, "terracotta", { high: true }), box(fw * 0.5, 0.06, 0.005, 0.02, 1.39, back + 0.044, "indigo", { high: true }));
      } else {
        parts.push(box(fw + 0.04, 0.94, 0.02, 0, 1.28, back + 0.01, "black", { high: true }), rbox(fw, 0.9, 0.012, 0, 1.3, back + 0.024, "mirror", 0.004, { high: true }));
      }
      return parts;
    }
    case "desk": {
      const parts: Part[] = [rbox(W, 0.03, D, 0, 0.72, 0, "oak", 0.008)];
      for (const x of [-W / 2 + 0.06, W / 2 - 0.06]) {
        parts.push(box(0.03, 0.72, 0.03, x, 0, back + 0.06, "black"), box(0.03, 0.72, 0.03, x, 0, front - 0.06, "black"), box(0.03, 0.03, D - 0.1, x, 0.03, 0, "black"), box(0.03, 0.03, D - 0.1, x, 0.68, 0, "black"));
      }
      const mw = Math.min(W - 0.3, 0.62);
      parts.push(box(0.2, 0.01, 0.16, 0, 0.75, back + 0.16, "black"), box(0.04, 0.16, 0.02, 0, 0.75, back + 0.14, "black"));
      parts.push(rbox(mw, mw * 0.58, 0.03, 0, 0.86, back + 0.15, "black", 0.006), box(mw - 0.02, mw * 0.58 - 0.02, 0.004, 0, 0.87, back + 0.167, "screen"));
      parts.push(rbox(0.44, 0.015, 0.14, 0, 0.75, back + 0.42, "white", 0.005), rbox(0.07, 0.02, 0.11, 0.3, 0.75, back + 0.42, "white", 0.01));
      parts.push(cyl(0.07, 0.015, -W / 2 + 0.18, 0.75, back + 0.15, "black"), tube([[-W / 2 + 0.18, 0.76, back + 0.15], [-W / 2 + 0.2, 1.15, back + 0.2], [-W / 2 + 0.34, 1.18, back + 0.32]], 0.008, "black"));
      parts.push({ ...cyl(0.07, 0.1, -W / 2 + 0.36, 1.08, back + 0.33, "lamp", { r2: 0.05 }) });
      parts.push(...bookStack(W / 2 - 0.2, 0.75, back + 0.18, 2, index));
      return parts;
    }
    case "chair": {
      // an office chair: five-star base on casters, gas column, seat, back and arms
      const parts: Part[] = [];
      for (let k = 0; k < 5; k++) {
        const a = (k / 5) * PI * 2;
        parts.push(box(0.03, 0.03, 0.3, Math.sin(a) * 0.15, 0.06, Math.cos(a) * 0.15, "black", { rot: [0, a, 0] }));
        parts.push(sphere(0.025, 0.025, 0.025, Math.sin(a) * 0.29, 0.025, Math.cos(a) * 0.29, "black"));
      }
      parts.push(cyl(0.025, 0.36, 0, 0.08, 0, "chrome"));
      parts.push(rbox(0.48, 0.08, 0.46, 0, 0.44, 0.02, "charcoal", 0.03, { seg: 2 }));
      parts.push(rbox(0.46, 0.5, 0.06, 0, 0.56, back + 0.06, "charcoal", 0.03, { rot: [-0.12, 0, 0], seg: 2 }));
      parts.push(box(0.04, 0.2, 0.04, 0, 0.44, back + 0.04, "black"));
      for (const s of [-1, 1]) parts.push(box(0.03, 0.18, 0.03, s * 0.25, 0.48, 0, "black"), rbox(0.06, 0.025, 0.24, s * 0.25, 0.66, 0.0, "black", 0.01));
      return parts;
    }
    case "bookshelf": {
      const H = 1.9, t = 0.025;
      const parts: Part[] = [
        box(t, H, D, -W / 2 + t / 2, 0, 0, "oak"), box(t, H, D, W / 2 - t / 2, 0, 0, "oak"),
        box(W, t, D, 0, H - t, 0, "oak"), box(W - 2 * t, 0.06, D - 0.02, 0, 0, 0.01, "plinth"),
        box(W - 2 * t, H - 0.06, 0.01, 0, 0.06, back + 0.005, "white"),
      ];
      const shelves = 5, gap = (H - 0.06) / shelves;
      for (let s = 0; s < shelves; s++) {
        const y = 0.06 + s * gap;
        if (s > 0) parts.push(box(W - 2 * t, t, D - 0.01, 0, y - t, 0.005, "oak"));
        const span = W - 2 * t - 0.04;
        // books fill part of each shelf; decor in the rest
        const fill = 0.55 + (((s + index) * 37) % 30) / 100, bw = span * fill;
        const left = (s + index) % 2 === 0;
        const bx = left ? -span / 2 + bw / 2 : span / 2 - bw / 2;
        parts.push(box(bw, gap * 0.78, D - 0.08, bx, y, 0.0, "books"));
        const ox = left ? span / 2 - (span - bw) / 2 : -span / 2 + (span - bw) / 2;
        if (s % 3 === 0) parts.push(...smallPlant(ox, y, 0, 0.9));
        else if (s % 3 === 1) parts.push(lathe([[0, 0], [0.04, 0], [0.06, 0.08], [0.03, 0.18], [0.03, 0.2], [0, 0.2]], ox, y, 0, "ceramic"));
        else parts.push(...bookStack(ox, y, 0, 3, s));
      }
      return parts;
    }
    case "plant": {
      // a fiddle-leaf fig in a ceramic pot: stem and tiers of broad leaves
      const r = Math.min(W, D) / 2 - 0.04;
      const parts: Part[] = [
        lathe([[0, 0], [r * 0.8, 0], [r, 0.4], [r * 0.95, 0.42], [0, 0.38]], 0, 0, 0, index % 2 ? "potClay" : "ceramic", 1, 1, 24),
        cyl(r * 0.9, 0.01, 0, 0.38, 0, "soil"),
        tube([[0, 0.38, 0], [0.03, 0.9, 0.01], [-0.02, 1.35, 0.02]], 0.018, "walnut"),
      ];
      for (let t = 0; t < 3; t++) {
        const y = 0.85 + t * 0.32, s = 0.75 - t * 0.12;
        for (let k = 0; k < 3; k++) parts.push(card(s, s, 0, y, 0, [((k % 2) - 0.5) * 0.3, (k * PI) / 3 + t * 0.5, 0], 3));
      }
      return parts;
    }
    case "car":
      return car(W, D, (["carA", "carB", "carC"] as Finish[])[index % 3]);
    case "bikes":
      return [...bicycle(-W / 4, "bikeA"), ...bicycle(W / 4, "bikeB")];
    case "shelving": {
      const parts: Part[] = [];
      for (const h of [0.08, 0.62, 1.16, 1.7]) parts.push(box(W, 0.025, D, 0, h, 0, "steel"));
      for (const x of [-W / 2 + 0.02, W / 2 - 0.02]) for (const z of [-D / 2 + 0.02, D / 2 - 0.02]) parts.push(box(0.035, 1.85, 0.035, x, 0, z, "darkSteel"));
      const bins: Finish[] = ["binBlue", "binGrey", "binSand", "binGrey"];
      let k = index;
      for (const y of [0.105, 0.645, 1.185]) {
        for (let x = -W / 2 + 0.3; x < W / 2 - 0.25; x += 0.62) {
          if (k++ % 5 === 3) continue;
          parts.push(rbox(0.5, 0.32, D * 0.8, x + 0.04, y, 0, bins[k % 4], 0.02));
          parts.push(rbox(0.52, 0.03, D * 0.82, x + 0.04, y + 0.32, 0, bins[k % 4], 0.01));
        }
      }
      for (let x = -W / 2 + 0.2; x < W / 2 - 0.2; x += 0.5) parts.push(cyl(0.1, 0.24, x, 1.725, 0, (k++ % 2 ? "white" : "grey")));
      return parts;
    }
    case "workbench":
      return [
        rbox(W, 0.05, D, 0, 0.88, 0, "pine", 0.006),
        ...legs(W, D, 0.88, 0.05, 0.05, "darkSteel"),
        box(W - 0.1, 0.02, D - 0.1, 0, 0.18, 0, "pine"),
        box(W, 0.8, 0.02, 0, 1.0, back + 0.01, "pegboard", { high: true }),
        ...[-0.6, -0.35, -0.1, 0.2, 0.45].filter((x) => Math.abs(x) < W / 2 - 0.1).map((x, i) => box(0.03 + (i % 2) * 0.02, 0.22 + (i % 3) * 0.06, 0.03, x, 1.3, back + 0.03, i % 2 ? "darkSteel" : "pumpBlue", { high: true })),
        rbox(0.4, 0.18, 0.22, -W / 2 + 0.3, 0.93, 0, "bikeA", 0.02),
        box(0.14, 0.1, 0.12, W / 2 - 0.15, 0.93, front - 0.1, "darkSteel"),
      ];
    case "tank":
      return [ribbedTank(Math.min(W, D) / 2, 1.5, "tankGreen")];
    case "pump":
      return [
        box(W, 0.06, D, 0, 0, 0, "concrete"),
        cylX(0.1, 0.32, -W / 2 + 0.24, 0.2, 0, "pumpBlue"),
        cylX(0.11, 0.06, -W / 2 + 0.42, 0.2, 0, "darkGrey"),
        cyl(0.12, 0.42, W / 2 - 0.16, 0.06, 0, "pumpBlue", { seg: 24 }),
        sphere(0.12, 0.06, 0.12, W / 2 - 0.16, 0.48, 0, "pumpBlue"),
        tube([[-W / 2 + 0.42, 0.2, 0], [0, 0.2, 0], [0, 0.9, 0], [0, 0.9, back]], 0.03, "grey"),
        tube([[W / 2 - 0.16, 0.54, 0], [W / 2 - 0.16, 0.9, 0], [W / 2 - 0.16, 0.9, back]], 0.025, "grey"),
        cylZ(0.04, 0.02, 0.0, 0.7, 0.04, "white", 16),
      ];
    case "panel":
      return [
        rbox(W * 0.48, 0.7, D * 0.6, -W / 4, 0.75, back + D * 0.3, "grey", 0.01),
        box(0.004, 0.6, 0.004, -W / 4, 0.8, back + D * 0.6, "black"),
        rbox(W * 0.42, 0.55, D * 0.75, W / 4, 0.85, back + D * 0.375, "white", 0.02),
        box(0.12, 0.07, 0.004, W / 4, 1.18, back + D * 0.75 + 0.002, "screen"),
        tube([[W / 4, 0.85, back + 0.05], [W / 4, 0.5, back + 0.05], [W / 4, 0.1, back + 0.05]], 0.02, "darkGrey"),
      ];
    case "battery_rack": {
      const parts: Part[] = [];
      for (const x of [-W / 2 + 0.02, W / 2 - 0.02]) for (const z of [-D / 2 + 0.02, D / 2 - 0.02]) parts.push(box(0.04, 1.62, 0.04, x, 0, z, "darkSteel"));
      const cols = Math.max(1, Math.round(W / 0.6)), cw = (W - 0.08) / cols;
      for (let r = 0; r < 4; r++) {
        parts.push(box(W, 0.02, D, 0, 0.05 + r * 0.4, 0, "darkSteel"));
        for (let c = 0; c < cols; c++) {
          const x = -W / 2 + 0.04 + cw * (c + 0.5);
          parts.push(rbox(cw - 0.04, 0.3, D - 0.08, x, 0.07 + r * 0.4, 0, "white", 0.012));
          parts.push(box(0.05, 0.012, 0.004, x - cw / 2 + 0.08, 0.3 + r * 0.4, front - 0.04, "ledGreen"));
          parts.push(box(cw - 0.14, 0.02, 0.004, x + 0.03, 0.12 + r * 0.4, front - 0.04, "grey"));
        }
      }
      return parts;
    }
    case "grill": {
      // a gas grill on a cart: hooded firebox, side shelves, knobs, legs on wheels
      const bw = W * 0.6;
      return [
        ...legs(bw, D - 0.08, 0.72, 0.03, 0.035, "black"),
        box(bw - 0.04, 0.02, D - 0.12, 0, 0.18, 0, "black"),
        rbox(bw, 0.22, D - 0.06, 0, 0.72, 0, "black", 0.02),
        { shape: "cyl", size: [D / 2 - 0.04, bw, D / 2 - 0.04], pos: [0, 0.94, -0.02], rot: [0, 0, PI / 2], fin: "black", seg: 20 } as Part,
        tube([[-bw / 2 + 0.08, 1.05, D / 2 - 0.02], [-bw / 2 + 0.08, 1.06, D / 2 + 0.04], [bw / 2 - 0.08, 1.06, D / 2 + 0.04], [bw / 2 - 0.08, 1.05, D / 2 - 0.02]], 0.01, "steel"),
        box((W - bw) / 2, 0.02, D - 0.14, -bw / 2 - (W - bw) / 4, 0.88, 0, "steel"),
        box((W - bw) / 2, 0.02, D - 0.14, bw / 2 + (W - bw) / 4, 0.88, 0, "steel"),
        ...[-0.12, 0, 0.12].map((x) => cylZ(0.018, 0.03, x * (bw / 0.5), 0.8, D / 2 - 0.02, "steel", 12)),
        cylX(0.05, 0.03, -bw / 2 + 0.03, 0.05, -D / 2 + 0.06, "rubber", 14), cylX(0.05, 0.03, bw / 2 - 0.03, 0.05, -D / 2 + 0.06, "rubber", 14),
      ];
    }
    default:
      return [rbox(W, 0.5, D, 0, 0, 0, "white", 0.01)];
  }
}

/** Showers are drawn in the level frame from their spec box: see showerParts. */
export function itemParts(item: StagingItem, W: number, D: number, index: number): { parts: Part[]; world: boolean } {
  if (item.type === "shower") return { parts: showerParts(item), world: true };
  return { parts: modelParts(item, W, D, index), world: false };
}
