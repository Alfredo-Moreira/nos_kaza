// A 2 cm occupancy grid over one design's lot. Rooms are painted into masks, walls fall
// out as "inside the building shell but not a room", and greedy meshing turns the masks
// back into a small number of boxes. Every spec coordinate is a multiple of 0.02 m.
// Each design gets its own Grid (spec/design.ts), sized to its own lot.
import type { Box } from "../spec/read";

export const RES = 0.02;
/** Margin around the lot, so walls dilated from rooms at the lot edge still fit. */
const MARGIN = 0.2;

export type Mask = Uint8Array;

export const cells = (metres: number) => Math.round(metres / RES);

export interface Rect {
  box: Box;
  value: number;
}

const r3 = (n: number) => Math.round(n * 1000) / 1000;

export class Grid {
  readonly x0: number;
  readonly y0: number;
  readonly nx: number;
  readonly ny: number;

  /** `lot` is [x0, y0, x1, y1] in house coordinates. */
  constructor(lot: Box) {
    this.x0 = r3(lot[0] - MARGIN);
    this.y0 = r3(lot[1] - MARGIN);
    this.nx = Math.round((r3(lot[2] + MARGIN) - this.x0) / RES);
    this.ny = Math.round((r3(lot[3] + MARGIN) - this.y0) / RES);
  }

  newMask(): Mask {
    return new Uint8Array(this.nx * this.ny);
  }

  private clampI = (i: number) => Math.min(this.nx, Math.max(0, i));
  private clampJ = (j: number) => Math.min(this.ny, Math.max(0, j));
  toI = (x: number) => this.clampI(Math.round((x - this.x0) / RES));
  toJ = (y: number) => this.clampJ(Math.round((y - this.y0) / RES));
  toX = (i: number) => r3(this.x0 + i * RES);
  toY = (j: number) => r3(this.y0 + j * RES);

  fill(mask: Mask, box: Box, value = 1) {
    const i0 = this.toI(box[0]), j0 = this.toJ(box[1]), i1 = this.toI(box[2]), j1 = this.toJ(box[3]);
    for (let j = j0; j < j1; j++) mask.fill(value, j * this.nx + i0, j * this.nx + i1);
  }

  /** A new mask with `box` filled. */
  box(box: Box): Mask {
    const m = this.newMask();
    this.fill(m, box);
    return m;
  }

  union(...masks: Mask[]): Mask {
    const out = this.newMask();
    for (const m of masks) for (let k = 0; k < out.length; k++) out[k] |= m[k];
    return out;
  }

  minus(a: Mask, b: Mask): Mask {
    const out = this.newMask();
    for (let k = 0; k < out.length; k++) out[k] = a[k] && !b[k] ? 1 : 0;
    return out;
  }

  /** Square dilation by r cells, as two sliding-window passes. */
  dilate(m: Mask, r: number): Mask {
    if (r <= 0) return m.slice();
    const NX = this.nx, NY = this.ny;
    const tmp = this.newMask(), out = this.newMask();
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

  erode(m: Mask, r: number): Mask {
    const inv = this.newMask();
    for (let k = 0; k < inv.length; k++) inv[k] = m[k] ? 0 : 1;
    const grown = this.dilate(inv, r);
    for (let k = 0; k < inv.length; k++) inv[k] = grown[k] ? 0 : 1;
    return inv;
  }

  /** Greedy meshing: cover equal non-zero cells with as few rectangles as possible. */
  greedy(grid: ArrayLike<number>, keep: (v: number) => boolean = (v) => v > 0): Rect[] {
    const NX = this.nx, NY = this.ny;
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
        out.push({ box: [this.toX(i), this.toY(j), this.toX(i + w), this.toY(j + h)], value: v });
      }
    }
    return out;
  }

  /** Value of the cell containing point (x, y). */
  at(m: ArrayLike<number>, x: number, y: number) {
    return m[this.clampJ(Math.floor((y - this.y0) / RES)) * this.nx + this.clampI(Math.floor((x - this.x0) / RES))];
  }
}
