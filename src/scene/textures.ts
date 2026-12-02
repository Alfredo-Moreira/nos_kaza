// Procedural textures, drawn once on a canvas and cached for the page's lifetime (they are
// shared by every design and level, so they are never disposed). Nothing is downloaded.
// Tiling textures are periodic so they repeat without seams; they are mapped with UVs in
// metres (boxes.ts projects them), so `repeat` = 1 / (metres covered by one tile).
import * as THREE from "three";

const cache = new Map<string, THREE.Texture>();

function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Periodic value noise (0..1) on a size×size grid, `cells` lattice cells across and
 * `cellsY` down (fewer cells across than down stretches it into streaks along x). */
function valueNoise(size: number, cells: number, seed: number, cellsY = cells): Float32Array {
  const r = rng(seed);
  const lattice = new Float32Array(cells * cellsY).map(() => r());
  const out = new Float32Array(size * size);
  const s = (t: number) => t * t * (3 - 2 * t);
  for (let y = 0; y < size; y++) {
    const fy = (y / size) * cellsY, y0 = Math.floor(fy), ty = s(fy - y0);
    const ya = (y0 % cellsY) * cells, yb = ((y0 + 1) % cellsY) * cells;
    for (let x = 0; x < size; x++) {
      const fx = (x / size) * cells, x0 = Math.floor(fx), tx = s(fx - x0);
      const xa = x0 % cells, xb = (x0 + 1) % cells;
      const top = lattice[ya + xa] + (lattice[ya + xb] - lattice[ya + xa]) * tx;
      const bot = lattice[yb + xa] + (lattice[yb + xb] - lattice[yb + xa]) * tx;
      out[y * size + x] = top + (bot - top) * ty;
    }
  }
  return out;
}

/** Fractal (fbm) periodic noise, normalised to 0..1. */
function fbm(size: number, cells: number, octaves: number, seed: number, gain = 0.5): Float32Array {
  const out = new Float32Array(size * size);
  let amp = 1, total = 0;
  for (let o = 0; o < octaves; o++) {
    const n = valueNoise(size, cells << o, seed + o * 101);
    for (let i = 0; i < out.length; i++) out[i] += n[i] * amp;
    total += amp;
    amp *= gain;
  }
  let lo = Infinity, hi = -Infinity;
  for (let i = 0; i < out.length; i++) { out[i] /= total; lo = Math.min(lo, out[i]); hi = Math.max(hi, out[i]); }
  for (let i = 0; i < out.length; i++) out[i] = (out[i] - lo) / (hi - lo || 1);
  return out;
}

const hex = (c: string): [number, number, number] => {
  const n = parseInt(c.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};
const mix = (a: [number, number, number], b: [number, number, number], t: number): [number, number, number] =>
  [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

/** A 2D canvas; `readBack` keeps it in memory, for textures that read their pixels back
 * (getImageData on a GPU canvas stalls: the basalt took over half a second). */
function canvas(size: number, h = size, readBack = false) {
  const c = document.createElement("canvas");
  c.width = size;
  c.height = h;
  return { c, g: c.getContext("2d", { willReadFrequently: readBack })! };
}

function finish(key: string, c: HTMLCanvasElement, { srgb = true, repeat = true, aniso = 8 } = {}) {
  const t = new THREE.CanvasTexture(c);
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  t.anisotropy = aniso;
  cache.set(key, t);
  return t;
}

function cached(key: string, make: () => THREE.Texture, metres?: number) {
  let t = cache.get(key);
  if (!t) t = make();
  if (metres) t.repeat.set(1 / metres, 1 / metres);
  return t;
}

/** Paint per-pixel colours from a field function. */
function paint(size: number, fn: (x: number, y: number, i: number) => [number, number, number], h = size) {
  const { c, g } = canvas(size, h);
  const img = g.createImageData(size, h);
  for (let y = 0, i = 0; y < h; y++) {
    for (let x = 0; x < size; x++, i++) {
      const [r, gg, b] = fn(x, y, i);
      img.data[i * 4] = r; img.data[i * 4 + 1] = gg; img.data[i * 4 + 2] = b; img.data[i * 4 + 3] = 255;
    }
  }
  g.putImageData(img, 0, 0);
  return { c, g };
}

// ---------------------------------------------------------------- façade and floors

/** Render / plaster: soft trowel mottling plus a fine sand grain, near white (tinted by the material colour). */
export const plasterTexture = () => cached("plaster", () => {
  const S = 512, big = fbm(S, 3, 4, 11), fine = valueNoise(S, 128, 12), r = rng(13);
  const { c } = paint(S, (_x, _y, i) => {
    const v = 236 + big[i] * 16 + (fine[i] - 0.5) * 10 + (r() - 0.5) * 6;
    return [v, v, v];
  });
  return finish("plaster", c);
}, 2.4);

/** Relief for the render (a bump map, not a colour): a fine sand float finish, with the
 * trowel's broad, soft passes under it. Same 2.4 m tile as plasterTexture. */
export const renderBumpTexture = () => cached("renderBump", () => {
  const S = 512, passes = fbm(S, 5, 3, 14), sand = valueNoise(S, 256, 15), r = rng(16);
  const { c } = paint(S, (_x, _y, i) => {
    const v = 128 + (passes[i] - 0.5) * 50 + (sand[i] - 0.5) * 70 + (r() - 0.5) * 50;
    return [v, v, v];
  });
  return finish("renderBump", c, { srgb: false });
}, 2.4);

/** Local basalt: an ashlar of dark, slightly vesicular stones with recessed joints. */
export const basaltTexture = () => cached("basalt", () => {
  const S = 512, r = rng(21);
  const { c, g } = canvas(S, S, true);
  g.fillStyle = "#1d1e20";
  g.fillRect(0, 0, S, S);
  const rows: number[] = [];
  let total = 0;
  while (total < S - 40) { const h = 44 + Math.floor(r() * 46); rows.push(h); total += h; }
  rows[rows.length - 1] += S - total;
  let y = 0;
  const tones = ["#3a3c3f", "#333538", "#414345", "#2f3133", "#47484a", "#38393b"];
  for (const h of rows) {
    let x = -Math.floor(r() * 120);
    while (x < S) {
      const w = 70 + Math.floor(r() * 120);
      g.fillStyle = tones[Math.floor(r() * tones.length)];
      for (const dx of [0, S]) g.fillRect(x + 3 - dx, y + 3, w - 6, h - 6);
      for (const dx of [0, -S]) g.fillRect(x + 3 - dx, y + 3, w - 6, h - 6);
      x += w;
    }
    y += h;
  }
  // pores and grain
  const img = g.getImageData(0, 0, S, S), n = fbm(S, 8, 3, 22);
  for (let i = 0; i < S * S; i++) {
    const k = (n[i] - 0.5) * 26 + (r() < 0.025 ? -28 : 0) + (r() - 0.5) * 10;
    img.data[i * 4] += k; img.data[i * 4 + 1] += k; img.data[i * 4 + 2] += k;
  }
  g.putImageData(img, 0, 0);
  return finish("basalt", c);
}, 1.6);

/** Large-format 120 × 60 porcelain in a light sand stone look, stack-bonded, hairline joints. */
export const stoneTileTexture = () => cached("stoneTile", () => {
  const S = 1024; // = 2.4 m
  const n = fbm(S, 6, 5, 31), veins = fbm(S, 3, 4, 32), r = rng(33);
  const base = hex("#e6dfd4"), dark = hex("#cec4b4"); // a light, neutral sand (warmer read peach in the sun)
  const tile = (x: number, y: number) => Math.floor(x / (S / 2)) + Math.floor(y / (S / 4)) * 2;
  const tint = Array.from({ length: 8 }, () => (r() - 0.5) * 10);
  const { c } = paint(S, (x, y, i) => {
    const joint = x % (S / 2) < 2 || y % (S / 4) < 2;
    if (joint) return [196, 186, 172];
    const v = Math.max(0, 1 - Math.abs(veins[i] - 0.5) * 60) * 0.12;
    const col = mix(base, dark, n[i] * 0.5 + v);
    const k = tint[tile(x, y)] + (r() - 0.5) * 5;
    return [col[0] + k, col[1] + k, col[2] + k];
  });
  return finish("stoneTile", c);
}, 2.4);

/** Wood-look porcelain planks (120 × 20 cm) with grain inside each plank. */
export const woodPlankTexture = () => cached("woodPlank", () => {
  const S = 1024; // = 2.4 m: 12 planks across, 2 lengths along
  const grain = fbm(S, 8, 4, 41), r = rng(42);
  // a light natural oak, as modern wood-look porcelain is: sandy to soft brown, never orange
  const tones = ["#cbb79d", "#d3c1a8", "#bda88d", "#d8c7ae", "#c4ae93", "#ccb699"].map(hex);
  const plankH = S / 12, plankW = S / 2;
  const offsets = Array.from({ length: 12 }, () => Math.floor(r() * plankW));
  const tone = Array.from({ length: 48 }, () => Math.floor(r() * tones.length));
  const { c } = paint(S, (x, y, i) => {
    const row = Math.floor(y / plankH);
    const xx = (x + offsets[row]) % S;
    const col = Math.floor(xx / plankW);
    if (y % plankH < 2 || xx % plankW < 2) return [118, 96, 74];
    const t = tones[tone[row * 4 + col]];
    // long grain streaks: stretch the noise along x
    const gi = (Math.floor(y * 1) % S) * S + Math.floor((xx * 0.12) % S);
    const streak = Math.sin((y % plankH) * 0.9 + grain[gi] * 14) * 0.5 + 0.5;
    const k = (streak - 0.5) * 18 + (grain[i] - 0.5) * 16;
    return [t[0] + k, t[1] + k * 0.85, t[2] + k * 0.7];
  });
  return finish("woodPlank", c);
}, 2.4);

/** Neutral flat-sawn wood for furniture and composite slats (multiplied by the material
 * colour): growth rings that bow into stacked cathedral arches and waver along the board,
 * each a light earlywood darkening into a narrow latewood band, over long soft tone streaks
 * and fine pores. The grain runs along u (x). Every term has whole periods across the tile,
 * so it repeats without seams. (The old per-pixel-row streaks read as ruled lines, like
 * corrugated card, on large doors.) */
export const woodGrainTexture = () => cached("woodGrain", () => {
  const S = 1024; // = 1.2 m
  const warp = fbm(S, 3, 3, 51), figure = fbm(S, 2, 2, 54), r = rng(53);
  const streaks = valueNoise(S, 2, 52, 48), pores = valueNoise(S, 24, 55, 512);
  const RINGS = 44;
  const { c } = paint(S, (x, y, i) => {
    const u = x / S, v = y / S;
    // a cathedral: one peaked arch across the tile (|sin| has period 1), its peak wandering
    const arch = 1 - Math.abs(Math.sin(Math.PI * (u + (figure[i] - 0.5) * 0.35)));
    const p = v * RINGS + arch * 5 + (warp[i] - 0.5) * 1.6;
    const f = p - Math.floor(p);
    // earlywood lightest just after a ring, darkening into latewood that ends sharply
    const late = f ** 5 * 0.85 + Math.max(0, 1 - f / 0.08) * 0.3;
    const k = 222 - late * 22 + (streaks[i] - 0.5) * 20 + (pores[i] - 0.5) * 12 + (r() - 0.5) * 4;
    return [k, k * 0.965, k * 0.915];
  });
  return finish("woodGrain", c);
}, 1.2);

/** A close plain weave with slubs, for upholstery and bedding (tinted by the material colour). */
export const fabricTexture = () => cached("fabric", () => {
  const S = 256;
  const slub = valueNoise(S, 32, 61), n = fbm(S, 4, 3, 62), r = rng(63);
  const { c } = paint(S, (x, y, i) => {
    const warp = (x >> 1) % 2 === 0, weft = (y >> 1) % 2 === 0;
    const over = warp !== weft ? 1 : 0;
    const v = 222 + over * 22 + (slub[i] - 0.5) * 18 + (n[i] - 0.5) * 16 + (r() - 0.5) * 8;
    return [v, v, v];
  });
  return finish("fabric", c);
}, 0.12);

/** Polished marble-look quartz (worktops, shower walls, partitions): a warm white ground, a
 * soft cloud, and long thin grey veins that wander diagonally and fade in and out, with a faint
 * halo, crossed by finer ones.
 * The veins are bands of a warped sine (integer frequencies across the tile, so it repeats);
 * the old contour-of-noise veins closed into blotchy loops and dots on large panels. */
export const worktopTexture = () => cached("worktop", () => {
  const S = 1024; // = 2 m
  const cloud = fbm(S, 4, 4, 71), warpA = fbm(S, 2, 4, 72, 0.45), warpB = fbm(S, 4, 4, 74, 0.45), fade = fbm(S, 2, 3, 75), r = rng(73);
  const ground = hex("#efebe4"), vein = hex("#8f8d8b"), whisper = hex("#b9b5b0");
  const TAU = Math.PI * 2;
  const { c } = paint(S, (x, y, i) => {
    const u = x / S, v = y / S;
    // one main vein system across the slab, and a finer one crossing it
    const a = 1 - Math.abs(Math.sin(TAU * (u + 2 * v) + warpA[i] * 3.2));
    const b = 1 - Math.abs(Math.sin(TAU * (3 * u - v) + warpB[i] * 2.6 + warpA[i] * 1.5));
    // veins come and go along their length, as in a real slab
    const f = fade[i], show = f < 0.3 ? 0 : f > 0.7 ? 1 : ((f - 0.3) / 0.4) ** 2 * (3 - 2 * ((f - 0.3) / 0.4));
    const main = a ** 70 * show, halo = a ** 10 * 0.14 * show, fine = b ** 110 * (0.15 + (1 - f) * 0.5);
    let col = mix(ground, whisper, (cloud[i] - 0.5) * 0.35 + 0.12 + halo + fine * 0.6);
    col = mix(col, vein, main * (0.3 + warpA[i] * 0.5));
    const k = (r() - 0.5) * 4;
    return [col[0] + k, col[1] + k, col[2] + k];
  });
  return finish("worktop", c);
}, 2);

/** Brushed stainless steel: hairline streaks along u over a faint, long sheen. Low contrast:
 * stronger streaks read as wood grain on a tall fridge door. */
export const brushedTexture = () => cached("brushed", () => {
  const S = 512, r = rng(81);
  const rows = Array.from({ length: S }, () => r());
  const sheen = valueNoise(S, 2, 82, 24);
  const { c } = paint(S, (_x, y, i) => {
    const v = 220 + rows[y] * 10 + (sheen[i] - 0.5) * 6 + (r() - 0.5) * 5;
    return [v, v, v * 1.01];
  });
  return finish("brushed", c, { srgb: true });
}, 0.5);

/** Sealed concrete: cloudy, with small pores. */
export const concreteTexture = () => cached("concrete", () => {
  const S = 512, n = fbm(S, 4, 5, 91), r = rng(92);
  const { c } = paint(S, (_x, _y, i) => {
    const v = 214 + (n[i] - 0.5) * 40 + (r() < 0.01 ? -40 : 0) + (r() - 0.5) * 10;
    return [v, v * 0.99, v * 0.97];
  });
  return finish("concrete", c);
}, 3);

/** Ramp concrete with anti-slip grooves across the slope (one groove every 10 cm). */
export const rampTexture = () => cached("ramp", () => {
  const S = 512, n = fbm(S, 4, 4, 95), r = rng(96);
  const { c } = paint(S, (_x, y, i) => {
    const groove = y % 51 < 5 ? -38 : 0;
    const v = 170 + (n[i] - 0.5) * 34 + groove + (r() - 0.5) * 14;
    return [v, v, v * 0.98];
  });
  return finish("ramp", c);
}, 1.0);

/** Asphalt: dark, with aggregate speckles. */
export const asphaltTexture = () => cached("asphalt", () => {
  const S = 512, n = fbm(S, 6, 4, 101), r = rng(102);
  const { c } = paint(S, (_x, _y, i) => {
    const sp = r();
    const v = 62 + (n[i] - 0.5) * 18 + (sp < 0.06 ? 30 : sp > 0.96 ? -18 : 0) + (r() - 0.5) * 10;
    return [v, v, v * 1.03];
  });
  return finish("asphalt", c);
}, 4);

/** Sidewalk and front strip: 40 × 40 cm concrete pavers. */
export const pavingTexture = () => cached("paving", () => {
  const S = 512, n = fbm(S, 8, 4, 111), r = rng(112);
  const tint = Array.from({ length: 16 }, () => (r() - 0.5) * 14);
  const { c } = paint(S, (x, y, i) => {
    if (x % 128 < 3 || y % 128 < 3) return [150, 145, 138];
    const k = 205 + (n[i] - 0.5) * 22 + tint[(x >> 7) + (y >> 7) * 4] + (r() - 0.5) * 10;
    return [k, k * 0.97, k * 0.93];
  });
  return finish("paving", c);
}, 1.6);

/** Bare, dusty ground of the neighbouring lots (Praia is dry). */
export const groundTexture = () => cached("ground", () => {
  const S = 512, n = fbm(S, 4, 5, 121), m = fbm(S, 16, 2, 122), r = rng(123);
  const a = hex("#cbb999"), b = hex("#ad9877");
  const { c } = paint(S, (_x, _y, i) => {
    const col = mix(a, b, n[i] * 0.7 + m[i] * 0.3);
    const k = (r() - 0.5) * 16 + (r() < 0.02 ? -25 : 0);
    return [col[0] + k, col[1] + k, col[2] + k];
  });
  return finish("ground", c);
}, 6);

/** Garden ground cover / lawn: a warm, slightly dry green with blade strokes. */
export const grassTexture = () => cached("grass", () => {
  const S = 512, n = fbm(S, 4, 4, 131), r = rng(132);
  const a = hex("#6f8a3f"), b = hex("#93a052"), d = hex("#4f6a2c");
  const { c, g } = paint(S, (_x, _y, i) => {
    const col = n[i] < 0.5 ? mix(d, a, n[i] * 2) : mix(a, b, (n[i] - 0.5) * 2);
    const k = (r() - 0.5) * 22;
    return [col[0] + k, col[1] + k, col[2] + k * 0.6];
  });
  g.lineWidth = 1;
  for (let k = 0; k < 9000; k++) {
    const x = r() * S, y = r() * S, len = 3 + r() * 6, ang = -Math.PI / 2 + (r() - 0.5) * 1.2;
    g.strokeStyle = r() < 0.5 ? "rgba(160,175,90,0.55)" : "rgba(52,74,30,0.5)";
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len);
    g.stroke();
  }
  return finish("grass", c);
}, 2.5);

/** Planter soil with mulch. */
export const soilTexture = () => cached("soil", () => {
  const S = 256, n = fbm(S, 4, 4, 141), r = rng(142);
  const { c } = paint(S, (_x, _y, i) => {
    const sp = r();
    const k = 70 + (n[i] - 0.5) * 30 + (sp < 0.08 ? 40 : 0) + (r() - 0.5) * 14;
    return [k * 1.12, k * 0.86, k * 0.62];
  });
  return finish("soil", c);
}, 0.8);

/** White reflective roof membrane with faint welded seams every 1.5 m. */
export const membraneTexture = () => cached("membrane", () => {
  const S = 512, n = fbm(S, 4, 4, 151), r = rng(152);
  const { c } = paint(S, (x, _y, i) => {
    const seam = x % 256 < 3 ? -14 : 0;
    const v = 238 + (n[i] - 0.5) * 14 + seam + (r() - 0.5) * 6;
    return [v, v, v * 0.99];
  });
  return finish("membrane", c);
}, 3.0);

// ---------------------------------------------------------------- objects (UVs 0..1 per face)

/** Monocrystalline panel face: 6 × 10 cells with busbars, mapped once over the panel. */
export const solarTexture = () => cached("solar", () => {
  const W = 384, H = 600, r = rng(161);
  const { c, g } = canvas(W, H);
  g.fillStyle = "#d9dde2";
  g.fillRect(0, 0, W, H);
  const cw = (W - 14) / 6, ch = (H - 14) / 10;
  for (let i = 0; i < 6; i++) {
    for (let j = 0; j < 10; j++) {
      const x = 7 + i * cw + 1.5, y = 7 + j * ch + 1.5;
      const grad = g.createLinearGradient(x, y, x + cw, y + ch);
      const k = r() * 8;
      grad.addColorStop(0, `rgb(${24 + k},${36 + k},${62 + k})`);
      grad.addColorStop(1, `rgb(${16 + k},${26 + k},${48 + k})`);
      g.fillStyle = grad;
      g.fillRect(x, y, cw - 3, ch - 3);
      g.fillStyle = "rgba(190,200,215,0.55)";
      for (let b = 1; b <= 3; b++) g.fillRect(x + ((cw - 3) * b) / 4, y, 1, ch - 3);
    }
  }
  return finish("solar", c, { repeat: false });
});

/** A hand-knotted wool rug (tinted by the material): a shaggy cream pile under a wobbly
 * charcoal diamond lattice that breaks up like knotted wool, and a fringe at both ends
 * (v = 0 and 1), cut out with alpha (the rug material alpha-tests it). Mapped once over
 * the rug. The old ruled lattice read as graph paper. */
export const rugTexture = () => cached("rug", () => {
  const S = 1024, FR = 30, r = rng(171);
  const pile = valueNoise(S, 340, 172), tufts = fbm(S, 40, 2, 173), cloud = fbm(S, 4, 3, 174);
  const { c, g } = paint(S, (_x, _y, i) => {
    const v = 233 + (cloud[i] - 0.5) * 12 + (tufts[i] - 0.5) * 20 + (pile[i] - 0.5) * 22;
    return [v, v * 0.975, v * 0.93];
  });
  // the lattice: each side of each diamond in short knotted dashes, a little off line
  const n = 4, cw = (S - 2 * FR - 80) / n, ch = (S - 2 * FR - 80) / (n + 2), x0 = 40, y0 = FR + 40;
  const seg = (ax: number, ay: number, bx: number, by: number) => {
    const steps = Math.ceil(Math.hypot(bx - ax, by - ay) / 7);
    let jx = 0, jy = 0;
    for (let k = 0; k < steps; k++) {
      jx = jx * 0.7 + (r() - 0.5) * 3; jy = jy * 0.7 + (r() - 0.5) * 3;
      if (r() < 0.07) continue; // a gap where the pile covers the knot
      const t = k / steps, x = ax + (bx - ax) * t + jx, y = ay + (by - ay) * t + jy;
      g.fillStyle = `rgba(${48 + r() * 16},${42 + r() * 12},${38 + r() * 10},${0.62 + r() * 0.3})`;
      g.beginPath(); g.ellipse(x, y, 4.5 + r() * 2, 3.5 + r() * 2, r() * Math.PI, 0, Math.PI * 2); g.fill();
    }
  };
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n + 2; j++) {
      const cx = x0 + cw * (i + 0.5), cy = y0 + ch * (j + 0.5);
      seg(cx, cy - ch / 2, cx + cw / 2, cy); seg(cx + cw / 2, cy, cx, cy + ch / 2);
      seg(cx, cy + ch / 2, cx - cw / 2, cy); seg(cx - cw / 2, cy, cx, cy - ch / 2);
    }
  }
  // fringe: undyed threads hanging off both ends, the gaps between them transparent
  for (const top of [true, false]) {
    g.clearRect(0, top ? 0 : S - FR, S, FR);
    for (let x = 3; x < S - 3; x += 7) {
      const len = FR - r() * 8, w = 3 + r() * 1.5, y = top ? FR - len : S - FR;
      g.fillStyle = `rgb(${226 + r() * 14},${218 + r() * 12},${200 + r() * 12})`;
      g.fillRect(x + (r() - 0.5) * 2, y, w, len);
    }
  }
  return finish("rug", c, { repeat: false });
});

/** A row of book spines, seen from the front of a shelf. */
export const booksTexture = () => cached("books", () => {
  const W = 512, H = 128, r = rng(181);
  const { c, g } = canvas(W, H);
  g.fillStyle = "#2b2622";
  g.fillRect(0, 0, W, H);
  const palette = ["#8a4b32", "#36506b", "#c9b37d", "#5d6b4a", "#e8e0d0", "#a2643a", "#2f3b33", "#b8846a", "#6b4a5c", "#d8cfbf"];
  let x = 0;
  while (x < W) {
    const w = 8 + Math.floor(r() * 18), h = H * (0.62 + r() * 0.36);
    if (r() < 0.06) { x += 14 + r() * 30; continue; } // a gap or a leaning book
    g.fillStyle = palette[Math.floor(r() * palette.length)];
    g.fillRect(x, H - h, w - 1, h);
    g.fillStyle = "rgba(255,255,255,0.22)";
    g.fillRect(x + 2, H - h + h * 0.18, w - 5, 3);
    g.fillRect(x + 2, H - h + h * 0.75, w - 5, 2);
    g.fillStyle = "rgba(0,0,0,0.18)";
    g.fillRect(x + w - 2, H - h, 1, h);
    x += w;
  }
  return finish("books", c, { repeat: false });
});

/** Black glass induction hob with four zones. */
export const hobTexture = () => cached("hob", () => {
  const S = 256;
  const { c, g } = canvas(S);
  g.fillStyle = "#121314";
  g.fillRect(0, 0, S, S);
  g.strokeStyle = "rgba(170,170,170,0.55)";
  g.lineWidth = 2;
  for (const [x, y, rr] of [[70, 72, 46], [186, 72, 36], [70, 184, 36], [186, 184, 46]]) {
    g.beginPath(); g.arc(x, y, rr, 0, Math.PI * 2); g.stroke();
    g.beginPath(); g.arc(x, y, rr * 0.55, 0, Math.PI * 2); g.stroke();
  }
  g.fillStyle = "rgba(200,200,200,0.6)";
  for (let k = 0; k < 5; k++) g.fillRect(90 + k * 16, 238, 8, 3);
  return finish("hob", c, { repeat: false });
});

/** Outdoor AC unit face: a round fan grille on the left, louvred panel on the right. */
export const acTexture = () => cached("ac", () => {
  const W = 512, H = 384;
  const { c, g } = canvas(W, H);
  g.fillStyle = "#e9e9e6";
  g.fillRect(0, 0, W, H);
  g.fillStyle = "#3c3e40";
  g.beginPath(); g.arc(180, 192, 150, 0, Math.PI * 2); g.fill();
  g.strokeStyle = "#d2d2cf";
  g.lineWidth = 3;
  for (let rr = 20; rr <= 150; rr += 18) { g.beginPath(); g.arc(180, 192, rr, 0, Math.PI * 2); g.stroke(); }
  for (let a = 0; a < 8; a++) { g.beginPath(); g.moveTo(180, 192); g.lineTo(180 + Math.cos(a * 0.785) * 150, 192 + Math.sin(a * 0.785) * 150); g.stroke(); }
  g.fillStyle = "#c9c9c5";
  for (let y = 40; y < H - 30; y += 14) g.fillRect(372, y, 110, 6);
  return finish("ac", c, { repeat: false });
});

/** What a mirror shows: a soft, bright room as an equirectangular environment (ceiling at
 * the top, a light wall band with a window and a door, a warm tiled floor below). Mirrors
 * hang indoors, so reflecting the sky dome's sand (below its horizon) turned them khaki. */
export const roomReflectionTexture = () => cached("roomReflection", () => {
  const W = 1024, H = 512;
  const { c, g } = canvas(W, H);
  const v = g.createLinearGradient(0, 0, 0, H);
  v.addColorStop(0, "#f7f5f1"); v.addColorStop(0.36, "#f1ede6"); v.addColorStop(0.4, "#e9e3da");
  v.addColorStop(0.58, "#ebe5db"); v.addColorStop(0.6, "#e8e1d6"); v.addColorStop(1, "#dcd3c5");
  g.fillStyle = v;
  g.fillRect(0, 0, W, H);
  g.filter = "blur(6px)";
  // a window: sky over a sunlit view, in a dark bronze frame
  for (const x of [130, 640]) {
    g.fillStyle = "#3f3125";
    g.fillRect(x - 6, 176, 212, 136);
    const s = g.createLinearGradient(0, 182, 0, 306);
    s.addColorStop(0, "#cfe1ef"); s.addColorStop(0.7, "#eef3f4"); s.addColorStop(1, "#e3dccd");
    g.fillStyle = s;
    g.fillRect(x, 182, 200, 124);
  }
  // a door and a picture on the walls between
  g.fillStyle = "#ddd5c9"; g.fillRect(420, 190, 70, 120);
  g.fillStyle = "#b07d52"; g.fillRect(890, 214, 60, 44);
  g.filter = "none";
  const t = finish("roomReflection", c, { repeat: false, aniso: 1 });
  t.mapping = THREE.EquirectangularReflectionMapping;
  return t;
});

// ---------------------------------------------------------------- foliage (RGBA atlas)

/** 2 × 2 atlas, alpha-tested: 0 banana leaf, 1 mango leaf whorl, 2 flowering shrub, 3 broad indoor leaves. */
export const leafAtlas = () => cached("leaves", () => {
  const S = 1024, C = S / 2;
  const { c, g } = canvas(S);
  g.clearRect(0, 0, S, S);
  const r = rng(191);
  const leaf = (x: number, y: number, len: number, wid: number, ang: number, fill: string, rib = "rgba(220,235,170,0.55)") => {
    g.save();
    g.translate(x, y);
    g.rotate(ang);
    g.beginPath();
    g.moveTo(0, 0);
    g.bezierCurveTo(wid, len * 0.25, wid * 0.9, len * 0.7, 0, len);
    g.bezierCurveTo(-wid * 0.9, len * 0.7, -wid, len * 0.25, 0, 0);
    g.fillStyle = fill;
    g.fill();
    g.strokeStyle = rib;
    g.lineWidth = Math.max(1, wid * 0.08);
    g.beginPath(); g.moveTo(0, 0); g.lineTo(0, len * 0.96); g.stroke();
    g.restore();
  };
  // 0: banana leaf, vertical, base at the bottom: broad blade, pale midrib, parallel veins, a few tears
  {
    const cx = C / 2, top = 18, bot = C - 10, w = C * 0.42;
    const grad = g.createLinearGradient(cx - w, 0, cx + w, 0);
    grad.addColorStop(0, "#466f22"); grad.addColorStop(0.5, "#5d8c2c"); grad.addColorStop(1, "#426a20");
    g.beginPath();
    g.moveTo(cx, bot);
    g.bezierCurveTo(cx + w * 1.05, bot - C * 0.15, cx + w, top + C * 0.12, cx, top);
    g.bezierCurveTo(cx - w, top + C * 0.12, cx - w * 1.05, bot - C * 0.15, cx, bot);
    g.fillStyle = grad;
    g.fill();
    g.strokeStyle = "rgba(40,70,20,0.35)";
    g.lineWidth = 1;
    for (let yy = top + 10; yy < bot - 6; yy += 7) {
      g.beginPath(); g.moveTo(cx, yy); g.lineTo(cx - w, yy - 34); g.stroke();
      g.beginPath(); g.moveTo(cx, yy); g.lineTo(cx + w, yy - 34); g.stroke();
    }
    g.globalCompositeOperation = "destination-out";
    for (let k = 0; k < 7; k++) {
      const yy = top + 40 + r() * (bot - top - 80), side = r() < 0.5 ? -1 : 1;
      g.beginPath();
      g.moveTo(cx + side * 10, yy);
      g.lineTo(cx + side * w * 1.1, yy - 40);
      g.lineTo(cx + side * w * 1.1, yy - 36 + r() * 6);
      g.lineTo(cx + side * 12, yy + 3);
      g.fill();
    }
    g.globalCompositeOperation = "source-over";
    g.strokeStyle = "#a9bb6a";
    g.lineWidth = 6;
    g.beginPath(); g.moveTo(cx, bot); g.lineTo(cx, top + 6); g.stroke();
    // yellowed edge
    g.strokeStyle = "rgba(190,180,80,0.35)";
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(cx, bot);
    g.bezierCurveTo(cx + w * 1.05, bot - C * 0.15, cx + w, top + C * 0.12, cx, top);
    g.stroke();
  }
  // 1: mango: a patch of crown seen from outside: overlapping sprays of long, dark, glossy
  // leaves (back ones darker), with a little lighter new growth
  {
    const ox = C, oy = 0;
    for (let k = 0; k < 22; k++) {
      const ang = r() * Math.PI * 2, rad = Math.sqrt(r()) * C * 0.3;
      const sx = ox + C / 2 + Math.cos(ang) * rad, sy = oy + C / 2 + Math.sin(ang) * rad;
      const dir = r() * Math.PI * 2, depth = k / 22;
      const young = r() < 0.05;
      for (let j = 0; j < 6; j++) {
        const a = dir + (j / 5 - 0.5) * 2.2 + (r() - 0.5) * 0.3;
        const len = C * (0.15 + r() * 0.08), wid = len * 0.17;
        const t = 26 + depth * 34 + r() * 12;
        const fill = young ? `rgb(${104 + r() * 20},${128 + r() * 16},${62})` : `rgb(${t * 0.75},${t + 34},${t * 0.55})`;
        leaf(sx, sy, len, wid, a, fill, "rgba(170,195,120,0.45)");
      }
    }
  }
  // 2: shrub: small leaves, with a few bougainvillea-like flowers
  {
    const ox = 0, oy = C;
    for (let k = 0; k < 190; k++) {
      const x = ox + 40 + r() * (C - 80), y = oy + 40 + r() * (C - 80);
      const d = Math.hypot(x - ox - C / 2, y - oy - C / 2);
      if (d > C * 0.44) continue;
      const tone = 36 + Math.floor((k / 190) * 34 + r() * 14);
      leaf(x, y, 30 + r() * 18, 12 + r() * 5, r() * Math.PI * 2, `rgb(${tone * 0.85},${tone + 52},${tone * 0.55})`, "rgba(170,195,120,0.35)");
    }
    for (let k = 0; k < 16; k++) {
      const x = ox + C / 2 + (r() - 0.5) * C * 0.6, y = oy + C / 2 + (r() - 0.5) * C * 0.6;
      g.fillStyle = r() < 0.8 ? `rgb(${185 + r() * 30},${45 + r() * 25},${115 + r() * 30})` : "rgb(236,196,84)";
      for (let p = 0; p < 4; p++) { g.beginPath(); g.arc(x + (r() - 0.5) * 16, y + (r() - 0.5) * 16, 7 + r() * 4, 0, Math.PI * 2); g.fill(); }
    }
  }
  // 3: fiddle-leaf fig leaves radiating up from the bottom centre: broad at the tip, narrow at
  // the stalk, wavy-edged, folded a little along the midrib (one half darker), faint veins;
  // the back leaves darker, so the cluster has depth. (Flat cut-outs with bright ribs read as paper.)
  {
    const ox = C, oy = C;
    const fig = (x: number, y: number, len: number, wid: number, ang: number, tone: number) => {
      g.save();
      g.translate(x, y);
      g.rotate(ang);
      const half = (s: number) => {
        g.beginPath();
        g.moveTo(0, 0);
        g.bezierCurveTo(s * wid * 0.25, len * 0.1, s * wid * 0.55, len * 0.35, s * wid * 0.9, len * 0.66);
        g.bezierCurveTo(s * wid * 1.08, len * 0.86, s * wid * 0.45, len * 1.02, 0, len * 0.96);
        g.closePath();
      };
      const base = (k: number) => `rgb(${Math.round(tone * 0.62 * k)},${Math.round((tone + 46) * k)},${Math.round(tone * 0.42 * k)})`;
      for (const s of [-1, 1]) {
        half(s);
        const grad = g.createLinearGradient(0, 0, s * wid, len * 0.3);
        grad.addColorStop(0, base(s < 0 ? 0.78 : 1.06));
        grad.addColorStop(1, base(s < 0 ? 0.9 : 0.94));
        g.fillStyle = grad;
        g.fill();
      }
      g.strokeStyle = "rgba(196,214,150,0.32)";
      g.lineWidth = Math.max(1.5, wid * 0.05);
      g.beginPath(); g.moveTo(0, -len * 0.06); g.lineTo(0, len * 0.9); g.stroke();
      g.lineWidth = 1;
      g.strokeStyle = "rgba(196,214,150,0.16)";
      for (let k = 1; k <= 5; k++) {
        const yy = len * (0.14 + k * 0.13);
        for (const s of [-1, 1]) {
          g.beginPath(); g.moveTo(0, yy); g.quadraticCurveTo(s * wid * 0.4, yy + len * 0.05, s * wid * 0.75, yy + len * 0.14); g.stroke();
        }
      }
      g.restore();
    };
    const n = 15;
    for (let k = 0; k < n; k++) {
      const a = Math.PI + (r() - 0.5) * 2.3;
      const len = C * (0.24 + r() * 0.16), wid = len * (0.36 + r() * 0.12);
      fig(ox + C / 2 + (r() - 0.5) * 60, oy + C * 0.56 + (r() - 0.5) * 70, len, wid, a, 46 + (k / n) * 34 + r() * 10);
    }
  }
  const t = finish("leaves", c, { repeat: false, aniso: 4 });
  t.premultiplyAlpha = false;
  return t;
});

/** UV rectangle [u0, v0, u1, v1] of an atlas cell (three's v runs bottom-up). */
export function atlasCell(cell: number): [number, number, number, number] {
  const col = cell % 2, row = Math.floor(cell / 2);
  return [col * 0.5, 1 - (row + 1) * 0.5, (col + 1) * 0.5, 1 - row * 0.5];
}
