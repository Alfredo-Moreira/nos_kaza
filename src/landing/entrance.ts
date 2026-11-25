// The landing page's opening (brand.md "Motion: built, not bounced"). It plays every time
// the page opens (the first time in a visit, as the family's opening in FamilyIntro.tsx lifts
// away), as one timeline of about 3.3 s, in building order: the logo's block and walls go up,
// the family's name signs it, the headline rises out of the ground line by line, each design's
// plan is drawn the way an architect sketches it, and the roof lands on the logo last.
// Nothing waits for it: everything is in place and clickable from the start, and any key,
// press, scroll or touch jumps to the end. Under reduced motion it does not play at all.
import gsap from "gsap";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
import { createContext } from "react";

gsap.registerPlugin(DrawSVGPlugin);

/** The opening, in seconds from its start. */
export const INTRO = {
  // The logo (brand.md "Logo intro"): units are the logo's own (tile = 240, x-height = 100).
  tile: { at: 0, dur: 0.5, rise: 60 },
  letters: { at: 0.15, dur: 0.5, stagger: 0.05, rise: 170 },
  // The family's name under the wordmark (brand.md "The family name") settles as the walls finish.
  family: { at: 0.6, dur: 0.6, rise: 10 },
  // The headline rises out of each line's ground; the lead paragraph settles under it.
  headline: { at: 0.35, dur: 0.95, line: 0.13, rise: 140 }, // rise in % of a word's height
  lead: { at: 0.75, dur: 0.8, rise: 12 },
  // The plans in view are drawn one after the other (SKETCH), then any title block in view settles.
  plans: { at: 0.95, stagger: 0.18 },
  titles: { at: 2.2, dur: 0.6, stagger: 0.07, rise: 14 },
  // Ground first, roof last: the roofs land once everything else is built.
  roof: { at: 2.75, dur: 0.55, drop: 70, opaqueBy: 0.45 },
  /** Longest wait for the fonts and the plans before starting (seconds). */
  maxWait: 0.5,
} as const;

/** One plan being drawn, in seconds from its own start (about 1.75 s). */
export const SKETCH = {
  lot: { at: 0, dur: 0.6 },
  walls: { at: 0.05, dur: 0.9, spread: 0.35, stroke: 2.5 }, // spread: longest walls first
  fills: { at: 0.7, dur: 0.6 },
  poche: { at: 0.8, dur: 0.45, spread: 0.2 },
  openings: { at: 1.0, dur: 0.5, spread: 0.25 },
  details: { at: 1.1, dur: 0.5 },
  caption: { at: 1.2, dur: 0.55, rise: 8 },
} as const;

// The plan's parts, by the classes LevelDrawing (src/plan2d/PlanView.tsx) gives them.
const FILLS = ".p-ramp, .p-drive, .p-slab, .p-garden, .p-outdoor, .p-balcony, .p-room, .p-void";
const LINES = ".p-glass, .p-entry, .p-guard";
const DETAILS = ".p-door, .p-tread, .p-arrow, .p-stair-label, [class^='f-']";

/**
 * Draws one card's plan like an architect at a drawing board: the lot line, then every wall
 * as a double line (long walls first, so the outline comes before the partitions), the floors
 * tinted in, the walls inked solid, the windows and doors, and last the fixtures and caption.
 * Built from from-tweens only, so its start state is applied as soon as it is created and
 * reverting it leaves no inline styles behind. `card` holds the drawing and its caption.
 */
export function sketch(card: Element): gsap.core.Timeline {
  const q = gsap.utils.selector(card);
  const walls = [...card.querySelectorAll<SVGGraphicsElement>(".p-wall")];
  const length = walls.map((w) => {
    const b = w.getBBox();
    return Math.max(b.width, b.height);
  });
  const longest = Math.max(1, ...length);
  const ink = walls[0] ? getComputedStyle(walls[0]).fill : "currentColor";
  const { lot, walls: wall, fills, poche, openings, details, caption } = SKETCH;
  // Each wall's outline: a stroke while it is drawn, then ink fills it in as the stroke fades.
  const outline = { stroke: ink, strokeWidth: wall.stroke, fillOpacity: 0 };
  const tl = gsap.timeline({ defaults: { ease: "power4.out" } });
  // Not every plan has every part (GSAP warns about empty targets), so add only what is there.
  const step = (targets: Element[], add: (targets: Element[]) => void) => targets.length > 0 && add(targets);
  step(q(".p-lot"), (t) => tl.from(t, { opacity: 0, duration: lot.dur }, lot.at));
  step(walls, (t) => tl
    // "50% 50%" on a rectangle starts both long sides at once: a wall drawn as two lines.
    .fromTo(t, { ...outline, drawSVG: "50% 50%" }, {
      ...outline, drawSVG: "0% 100%", duration: wall.dur, ease: "power3.out",
      stagger: (i: number) => (1 - length[i] / longest) * wall.spread,
    }, wall.at)
    .to(t, { fillOpacity: 1, strokeOpacity: 0, duration: poche.dur, stagger: { amount: poche.spread } }, poche.at));
  step(q(FILLS), (t) => tl.from(t, { opacity: 0, duration: fills.dur }, fills.at));
  step(q(LINES), (t) => tl.fromTo(t, { drawSVG: "50% 50%" }, { drawSVG: "0% 100%", duration: openings.dur, stagger: { amount: openings.spread } }, openings.at));
  step(q(DETAILS), (t) => tl.from(t, { opacity: 0, duration: details.dur }, details.at));
  step(q(".sheet-plan-caption"), (t) => tl.from(t, { opacity: 0, y: caption.rise, duration: caption.dur }, caption.at));
  return tl;
}

/**
 * The opening while it waits or plays, shared with each card's plan (PlanThumb): a plan
 * registers its card once drawn, and the opening decides whether to sketch it now (in view),
 * when it is scrolled to (below the fold) or not at all (already played or skipped).
 * `settled` reports a plan that could not be drawn, so the opening does not wait for it.
 * `current` is null under reduced motion (and after the page unmounts): plans then just show.
 */
export interface EntranceHandle {
  plan: (card: Element, order: number) => void;
  settled: () => void;
}
export const EntranceContext = createContext<{ current: EntranceHandle | null }>({ current: null });
