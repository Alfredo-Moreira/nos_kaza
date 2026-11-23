// A 2 cm occupancy grid over the lot. Rooms are painted into masks, walls fall out
// as "inside the building shell but not a room", and greedy meshing turns the masks
// back into a small number of boxes. Every spec coordinate is a multiple of 0.02 m.
import type { Box } from "../spec/read";

export const RES = 0.02;
const BOUNDS = { x0: -0.2, y0: -1.7, x1: 17.52, y1: 16.02 }; // lot plus a margin for dilation
export const NX = Math.round((BOUNDS.x1 - BOUNDS.x0) / RES);
export const NY = Math.round((BOUNDS.y1 - BOUNDS.y0) / RES);

export type Mask = Uint8Array;
export const newMask = (): Mask => new Uint8Array(NX * NY);

const clampI = (i: number) => Math.min(NX, Math.max(0, i));
const clampJ = (j: number) => Math.min(NY, Math.max(0, j));
export const toI = (x: number) => clampI(Math.round((x - BOUNDS.x0) / RES));
export const toJ = (y: number) => clampJ(Math.round((y - BOUNDS.y0) / RES));
export const toX = (i: number) => Math.round((BOUNDS.x0 + i * RES) * 1000) / 1000;
export const toY = (j: number) => Math.round((BOUNDS.y0 + j * RES) * 1000) / 1000;
export const cells = (metres: number) => Math.round(metres / RES);

export function fill(mask: Mask, box: Box, value = 1) {
  const i0 = toI(box[0]), j0 = toJ(box[1]), i1 = toI(box[2]), j1 = toJ(box[3]);
  for (let j = j0; j < j1; j++) mask.fill(value, j * NX + i0, j * NX + i1);
}

export function union(...masks: Mask[]): Mask {
  const out = newMask();
  for (const m of masks) for (let k = 0; k < out.length; k++) out[k] |= m[k];
  return out;
}

export function minus(a: Mask, b: Mask): Mask {
  const out = newMask();
  for (let k = 0; k < out.length; k++) out[k] = a[k] && !b[k] ? 1 : 0;
  return out;
}

/** Square dilation by r cells, as two sliding-window passes. */
export function dilate(m: Mask, r: number): Mask {
  if (r <= 0) return m.slice();
  const tmp = newMask(), out = newMask();
  for (let j = 0; j < NY; j++) {
    const row = j * NX;
    let count = 0;
    for (let i = 0; i < Math.min(r, NX); i++) count += m[row + i];
    for (let i = 0; i < NX; i++) {
      if (i + r < NX) count += m[row + i + r];
      if (i - r - 1 >= 0) count -= m[row + i - r - 1];
      tmp[row + i] = count > 0 ? 1 : 0;
    }
  }
  for (let i = 0; i < NX; i++) {
    let count = 0;
    for (let j = 0; j < Math.min(r, NY); j++) count += tmp[j * NX + i];
    for (let j = 0; j < NY; j++) {
      if (j + r < NY) count += tmp[(j + r) * NX + i];
      if (j - r - 1 >= 0) count -= tmp[(j - r - 1) * NX + i];
      out[j * NX + i] = count > 0 ? 1 : 0;
    }
  }
  return out;
}

export function erode(m: Mask, r: number): Mask {
  const inv = newMask();
  for (let k = 0; k < inv.length; k++) inv[k] = m[k] ? 0 : 1;
  const grown = dilate(inv, r);
  for (let k = 0; k < inv.length; k++) inv[k] = grown[k] ? 0 : 1;
  return inv;
}

export interface Rect {
  box: Box;
  value: number;
}

/** Greedy meshing: cover equal non-zero cells with as few rectangles as possible. */
export function greedy(grid: ArrayLike<number>, keep: (v: number) => boolean = (v) => v > 0): Rect[] {
  const used = new Uint8Array(NX * NY);
  const out: Rect[] = [];
  for (let j = 0; j < NY; j++) {
    for (let i = 0; i < NX; i++) {
      const idx = j * NX + i;
      const v = grid[idx];
      if (!v || used[idx] || !keep(v)) continue;
      let w = 1;
      while (i + w < NX && grid[idx + w] === v && !used[idx + w]) w++;
      let h = 1;
      grow: while (j + h < NY) {
        const row = (j + h) * NX + i;
        for (let k = 0; k < w; k++) if (grid[row + k] !== v || used[row + k]) break grow;
        h++;
      }
      for (let dy = 0; dy < h; dy++) used.fill(1, (j + dy) * NX + i, (j + dy) * NX + i + w);
      out.push({ box: [toX(i), toY(j), toX(i + w), toY(j + h)], value: v });
    }
  }
  return out;
}

/** Value of the cell containing point (x, y). */
export const at = (m: ArrayLike<number>, x: number, y: number) =>
  m[clampJ(Math.floor((y - BOUNDS.y0) / RES)) * NX + clampI(Math.floor((x - BOUNDS.x0) / RES))];
