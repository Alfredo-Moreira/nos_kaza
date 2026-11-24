// GSAP timelines: the "build it up" sequence and lifting floors away to look inside.
// Timings and easings follow the brand's motion rules ("built, not bounced",
// docs/brand/brand.md): floors rise and settle, the roof lands last, view changes move.
import gsap from "gsap";
import type { Group } from "three";

export interface LevelHandle {
  key: string;
  elev: number;
  group: Group;
  wallH?: number; // full wall height; isolated floors are cut down to CUT_HEIGHT
  roof?: boolean; // the roof kit, which lands rather than rises
}

/** Section height for an isolated floor, like a plan cut, so furniture is visible. */
export const CUT_HEIGHT = 1.2;

/** Brand motion tokens in GSAP terms (seconds). */
export const MOTION = {
  /** Build-up: ground first, each floor rising over 0.6 s, the next starting 0.25 s later. */
  rise: { dur: 0.6, stagger: 0.25, depth: 9, ease: "power4.out" },
  /** The roof lands (brand: "Roofs and anything that comes down"). */
  roofEase: "power3.out",
  /** Isolating a floor is a view change (--brand-dur-slow, --brand-ease-move). */
  view: { dur: 0.6, ease: "power2.inOut", lift: 14 },
  /** Camera moves (--brand-dur-camera, --brand-ease-move). */
  camera: { dur: 1.2, ease: "power2.inOut" },
} as const;

export const reducedMotion = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Raise each level from below, walls growing up, bottom to top, then the roof. */
export function playBuild(levels: LevelHandle[]): gsap.core.Timeline {
  const tl = gsap.timeline();
  const { dur, stagger, depth, ease } = MOTION.rise;
  levels.forEach(({ group, elev, roof }, i) => {
    gsap.killTweensOf(group.position);
    const walls = group.getObjectByName("walls");
    const contents = group.getObjectByName("contents");
    group.visible = true;
    if (reducedMotion()) {
      group.position.y = elev;
      walls?.scale.set(1, 1, 1);
      contents?.scale.set(1, 1, 1);
      return;
    }
    // Within a floor's 0.6 s: the slab rises, its walls grow from a quarter in, its contents from halfway.
    const at = i * stagger;
    tl.fromTo(group.position, { y: elev - depth }, { y: elev, duration: dur, ease: roof ? MOTION.roofEase : ease }, at);
    if (walls) tl.fromTo(walls.scale, { y: 0.001 }, { y: 1, duration: dur * 0.75, ease }, at + dur * 0.25);
    if (contents) tl.fromTo(contents.scale, { y: 0.001 }, { y: 1, duration: dur * 0.5, ease }, at + dur * 0.5);
  });
  return tl;
}

/** Show levels up to and including `selected`; lift the rest up and out of the way,
 * and cut the selected floor's walls down so its rooms and furniture can be seen. */
export function isolate(levels: LevelHandle[], selected: string | "all") {
  const { dur, ease, lift } = MOTION.view;
  const idx = levels.findIndex((l) => l.key === selected);
  levels.forEach(({ group, elev, wallH }, i) => {
    const walls = group.getObjectByName("walls");
    if (walls && wallH) {
      const cut = selected !== "all" && i === idx ? CUT_HEIGHT / wallH : 1;
      gsap.killTweensOf(walls.scale);
      if (reducedMotion()) walls.scale.y = cut;
      else gsap.to(walls.scale, { y: cut, duration: dur, ease });
    }
    const hide = selected !== "all" && i > idx;
    gsap.killTweensOf(group.position);
    if (reducedMotion()) {
      group.position.y = elev;
      group.visible = !hide;
      return;
    }
    if (hide) {
      gsap.to(group.position, { y: elev + lift, duration: dur, ease, onComplete: () => { group.visible = false; } });
    } else {
      group.visible = true;
      gsap.to(group.position, { y: elev, duration: dur, ease });
    }
  });
}
