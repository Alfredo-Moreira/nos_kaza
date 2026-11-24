// The landing page's one entrance (brand.md, "Motion"): the logo builds itself, the
// headline settles, then each design's plan unrolls. It plays once per browser session.
import { createContext } from "react";

const KEY = "nk:intro-played";
let playedThisLoad = false; // fallback when sessionStorage is blocked (private mode, sandbox)

export function introPlayed(): boolean {
  if (playedThisLoad) return true;
  try {
    return window.sessionStorage.getItem(KEY) === "1";
  } catch {
    return false;
  }
}

export function markIntroPlayed() {
  playedThisLoad = true;
  try {
    window.sessionStorage.setItem(KEY, "1");
  } catch {
    // Storage unavailable: the module flag still limits it to once per page load.
  }
}

/** Timings in seconds, from brand.md's logo intro table. */
export const INTRO = {
  tile: { at: 0, dur: 0.5, rise: 60 }, // tile units (tile = 240)
  letters: { at: 0.15, dur: 0.5, stagger: 0.05, rise: 170 }, // wordmark units (x-height = 100)
  roof: { at: 0.85, dur: 0.55, drop: 70, opaqueBy: 0.45 },
  end: 1.4,
  /** The page's own entrance starts as the roofs settle. */
  headline: { at: 1.2, dur: 0.6, rise: 24 },
  plans: { at: 1.45, dur: 0.8, stagger: 0.15, caption: 0.3 },
  reducedFade: 0.2,
  /** Longest wait for the fonts and the plans before starting (seconds). */
  maxWait: 0.5,
} as const;

/**
 * The entrance while it waits or plays, shared with each card's plan (PlanThumb): a plan
 * adds its unroll to `timeline` and reports `settled` once drawn (or failed), because
 * drawing a plan is heavy enough to stutter the logo if it happened mid-intro.
 * `current` is null when nothing is playing.
 */
export interface EntranceHandle {
  timeline: gsap.core.Timeline;
  settled: () => void;
}
export const EntranceContext = createContext<{ current: EntranceHandle | null }>({ current: null });

/** Where a card's plan starts unrolling: its slot in the sequence, or now if that slot has passed. */
export function planSlot(timeline: gsap.core.Timeline, order: number) {
  return Math.max(INTRO.plans.at + order * INTRO.plans.stagger, timeline.time());
}
