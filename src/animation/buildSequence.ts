// GSAP timelines: the "build it up" sequence and lifting floors away to look inside.
import gsap from "gsap";
import type { Group } from "three";

export interface LevelHandle {
  key: string;
  elev: number;
  group: Group;
}

const reducedMotion = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Raise each level from below, walls growing up, bottom to top, then the roof. */
export function playBuild(levels: LevelHandle[]): gsap.core.Timeline {
  const tl = gsap.timeline();
  levels.forEach(({ group, elev }, i) => {
    gsap.killTweensOf(group.position);
    const walls = group.getObjectByName("walls");
    const contents = group.getObjectByName("contents");
    group.visible = true;
    if (reducedMotion()) {
      group.position.y = elev;
      walls?.scale.set(1, 1, 1);
      return;
    }
    const at = i * 0.7;
    tl.fromTo(group.position, { y: elev - 9 }, { y: elev, duration: 1.0, ease: "power3.out" }, at);
    if (walls) tl.fromTo(walls.scale, { y: 0.001 }, { y: 1, duration: 0.9, ease: "power2.out" }, at + 0.45);
    if (contents) tl.fromTo(contents.scale, { y: 0.001 }, { y: 1, duration: 0.6, ease: "power2.out" }, at + 0.8);
  });
  return tl;
}

/** Show levels up to and including `selected`; lift the rest up and out of the way. */
export function isolate(levels: LevelHandle[], selected: string | "all") {
  const idx = levels.findIndex((l) => l.key === selected);
  levels.forEach(({ group, elev }, i) => {
    const hide = selected !== "all" && i > idx;
    gsap.killTweensOf(group.position);
    if (reducedMotion()) {
      group.position.y = elev;
      group.visible = !hide;
      return;
    }
    if (hide) {
      gsap.to(group.position, { y: elev + 14, duration: 0.8, ease: "power2.in", onComplete: () => { group.visible = false; } });
    } else {
      group.visible = true;
      gsap.to(group.position, { y: elev, duration: 0.8, ease: "power3.out" });
    }
  });
}
