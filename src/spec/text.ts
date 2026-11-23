// Parsers for spec values that are written as text. Kept free of imports so they can be
// unit-tested directly with node (tests/spec-text.test.ts).

/** Axis-aligned box in spec coordinates: [x0, y0, x1, y1] (metres, x east, y away from the street). */
export type Box = [number, number, number, number];

/** Regions written in the spec as text, e.g. "remainder of x 3.02-13.62, y 5.22-11.12" -> [x0, y0, x1, y1]. */
export function regionFromText(text: string | undefined): Box | undefined {
  const m = text?.match(/x\s*([\d.]+)\s*-\s*([\d.]+),\s*y\s*([\d.]+)\s*-\s*([\d.]+)/);
  if (!m) return undefined;
  const [x0, x1, y0, y1] = [Number(m[1]), Number(m[2]), Number(m[3]), Number(m[4])];
  if (!(x0 < x1 && y0 < y1)) {
    console.warn(`[spec] region "${text}" is empty or inverted; skipped`);
    return undefined;
  }
  return [x0, y0, x1, y1];
}

/** A y range written as text, e.g. "covered ramp bottom (y 13.66-15.33)" -> [y0, y1]. */
export function yRangeFromText(text: string | undefined): [number, number] | undefined {
  const m = text?.match(/y\s*([\d.]+)\s*-\s*([\d.]+)/);
  return m ? [Number(m[1]), Number(m[2])] : undefined;
}

