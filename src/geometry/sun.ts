// Where the sun is over Praia at a given date and clock time (NOAA's solar position
// equations, good to a fraction of a degree), and when it rises and sets. Pure math, no
// three.js: the 3D scene turns the result into its light, and node's tests check it.
// Every design is in Praia (docs/designs/README.md, "Sun"): Cidadela, 14.93° N, 23.53° W,
// on Cape Verde time (UTC-1, no daylight saving).

export const PRAIA = { lat: 14.93, lon: -23.53, utcOffset: -1 };

export interface SunPosition {
  /** Degrees clockwise from true north (90 = east). */
  azimuth: number;
  /** Degrees above the horizon (negative at night). */
  altitude: number;
}

const rad = Math.PI / 180;

/** Day of the year (1-366) of a month (1-12) and day. */
function dayOfYear(month: number, day: number, year: number): number {
  return Math.round((Date.UTC(year, month - 1, day) - Date.UTC(year, 0, 0)) / 86_400_000);
}

/** The sun on `day` of `month` at `minutes` after local midnight (Cape Verde time). */
export function sunAt(month: number, minutes: number, day = 15, year = 2026, place = PRAIA): SunPosition {
  const leap = new Date(Date.UTC(year, 1, 29)).getUTCDate() === 29;
  const g = ((2 * Math.PI) / (leap ? 366 : 365)) * (dayOfYear(month, day, year) - 1 + (minutes / 60 - place.utcOffset - 12) / 24);
  const eqTime = 229.18 * (0.000075 + 0.001868 * Math.cos(g) - 0.032077 * Math.sin(g) - 0.014615 * Math.cos(2 * g) - 0.040849 * Math.sin(2 * g));
  const decl = 0.006918 - 0.399912 * Math.cos(g) + 0.070257 * Math.sin(g) - 0.006758 * Math.cos(2 * g)
    + 0.000907 * Math.sin(2 * g) - 0.002697 * Math.cos(3 * g) + 0.00148 * Math.sin(3 * g);
  const solarMinutes = minutes + eqTime + 4 * place.lon - 60 * place.utcOffset;
  const hourAngle = (solarMinutes / 4 - 180) * rad;
  const lat = place.lat * rad;
  const altitude = Math.asin(Math.sin(lat) * Math.sin(decl) + Math.cos(lat) * Math.cos(decl) * Math.cos(hourAngle));
  // measured from south, then turned to "clockwise from north"
  const fromSouth = Math.atan2(Math.sin(hourAngle), Math.cos(hourAngle) * Math.sin(lat) - Math.tan(decl) * Math.cos(lat));
  return { azimuth: (fromSouth / rad + 180 + 360) % 360, altitude: altitude / rad };
}

/** The first and last minute of `month`'s day (on the 15th) with the sun at least `above`
 * degrees up, in steps of `step` minutes: the range the time-of-day slider offers. */
export function daylight(month: number, above = 2, step = 10): { from: number; to: number } {
  let from = 12 * 60, to = 12 * 60;
  for (let m = 12 * 60; m >= 0 && sunAt(month, m).altitude >= above; m -= step) from = m;
  for (let m = 12 * 60; m < 24 * 60 && sunAt(month, m).altitude >= above; m += step) to = m;
  return { from, to };
}

const DIRECTIONS = ["n", "ne", "e", "se", "s", "sw", "w", "nw"] as const;
export type Direction = (typeof DIRECTIONS)[number];

/** The nearest of eight compass directions to an azimuth (degrees from true north). */
export const compass = (azimuth: number): Direction => DIRECTIONS[Math.round((((azimuth % 360) + 360) % 360) / 45) % 8];

/** "17:30" from minutes after midnight. */
export const clock = (minutes: number) =>
  `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(Math.round(minutes % 60)).padStart(2, "0")}`;
