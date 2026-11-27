// The opening (brand.md "The opening"): when the site is first loaded on the landing page, the
// brand is built in front of it on a basalt screen. The logo's block and walls go up, the roofs
// land and the family signs it. Then the whole lockup moves into its place in the header while
// the basalt fades, so the opening becomes the landing page, which itself never animates.
//
// Plain CSS animations (landing.css), not GSAP or Motion: they don't wait on requestAnimationFrame.
// The landing page's plans are computed on the main thread, so they start only once the build is
// over (PlansGate): during the hold, while nothing on the main thread is moving, and the hand-off,
// which runs on transform and opacity, so the compositor plays it whatever the page is doing.
// Any key, press, wheel or touch skips to the hand-off; a second one ends it. Under reduced
// motion there is no opening at all.
import { createContext, type CSSProperties, useLayoutEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Logo } from "../brand/Logo";
import { initialSearch } from "../route";

/** The opening's beats, in milliseconds (the keyframes and delays live in landing.css). */
export const OPENING = {
  /** The build ends when the family's line has settled (landing.css: 1150 + 500 ms). */
  buildEnd: 1650,
  /** Then the finished lockup holds still this long, and moves onto the header. */
  hold: 400,
  handoff: 700,
  /** Longest wait for the brand fonts before starting (the family line is set in Atkinson). */
  maxWait: 1000,
} as const;

/** Whether the landing page's plans may be computed yet: not while the opening is building. */
export const PlansGate = createContext(true);

const SKIP_INPUTS = ["keydown", "pointerdown", "wheel", "touchstart"] as const;
let played = false; // once per page load: never again when coming back from a design

/**
 * Whether the opening plays now: the first time the landing page shows in this page load, and
 * never under reduced motion. In `npm run dev`, `?intro=replay` plays it whatever the motion
 * setting, and `?intro=<ms>` holds the build at that moment (for screenshots).
 */
export function openingDue(): boolean {
  if (typeof window === "undefined" || played) return false;
  if (import.meta.env.DEV && new URLSearchParams(initialSearch).get("intro")) return true;
  return !window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
}

type Phase = "waiting" | "building" | "handoff";

export function Opening({ onBuilt, onDone }: { onBuilt: () => void; onDone: () => void }) {
  const { t } = useTranslation();
  const root = useRef<HTMLDivElement>(null);
  const lockup = useRef<HTMLDivElement>(null);
  const [phase, setPhase] = useState<Phase>("waiting");
  const [skipped, setSkipped] = useState(false);
  const [move, setMove] = useState<CSSProperties>();
  const family = t("brand.family", { name: t("brand.familyName") });
  const hold = import.meta.env.DEV ? Number(new URLSearchParams(initialSearch).get("intro")) : NaN;

  useLayoutEffect(() => {
    played = true;
    const el = root.current, box = lockup.current;
    if (!el || !box) return;
    const html = document.documentElement;
    const overflow = html.style.overflow;
    html.style.overflow = "hidden"; // the page under the opening doesn't scroll

    // Size the family line so that, scaled down with the lockup, it matches the header's exactly.
    const header = () => document.querySelector<SVGSVGElement>(".landing-bar .landing-brand .nk-logo");
    const headerLine = document.querySelector<HTMLElement>(".landing-bar .landing-family");
    const logo = box.querySelector<SVGSVGElement>(".nk-logo");
    const target = header()?.getBoundingClientRect();
    if (logo && target && headerLine && target.width > 0) {
      const ratio = logo.getBoundingClientRect().width / target.width;
      box.style.setProperty("--opening-family-size", `${parseFloat(getComputedStyle(headerLine).fontSize) * ratio}px`);
    }

    let phaseNow: Phase = "waiting";
    let timer = 0, fallback = 0;
    let alive = true; // a stale callback (fonts, timers) from an earlier run does nothing
    const go = (next: Phase) => { if (alive) { phaseNow = next; setPhase(next); } };
    const end = () => {
      if (!alive) return;
      for (const type of SKIP_INPUTS) window.removeEventListener(type, skip, true);
      window.clearTimeout(timer);
      window.clearTimeout(fallback);
      html.style.overflow = overflow;
      onDone();
    };
    // The hand-off: measure where the header's lockup is, and move this one onto it (FLIP).
    const handoff = () => {
      if (!alive || phaseNow === "handoff") return;
      window.clearTimeout(timer);
      const from = logo?.getBoundingClientRect(), to = header()?.getBoundingClientRect();
      if (from && to && from.width > 0) {
        const s = to.width / from.width;
        setMove({ transform: `translate(${to.left - from.left}px, ${to.top - from.top}px) scale(${s})` });
      }
      go("handoff");
      onBuilt();
      fallback = window.setTimeout(end, OPENING.handoff + 300); // if transitionend never comes
    };
    const onEnd = (e: TransitionEvent) => { if (e.target === box && e.propertyName === "transform") end(); };
    box.addEventListener("transitionend", onEnd);
    // The hand-off follows the build's real end (its last animation), not a separate clock.
    const onBuildEnd = (e: AnimationEvent) => {
      if (e.animationName !== "opening-sign" || phaseNow !== "building") return;
      onBuilt(); // the landing page's plans may be computed now
      window.clearTimeout(timer);
      timer = window.setTimeout(handoff, OPENING.hold);
    };
    el.addEventListener("animationend", onBuildEnd);

    // Any input: the first skips to the hand-off, a second one ends it at once.
    function skip(event: Event) {
      event.stopImmediatePropagation();
      if (phaseNow === "handoff") end();
      else { setSkipped(true); handoff(); }
    }
    for (const type of SKIP_INPUTS) window.addEventListener(type, skip, { capture: true, passive: true });

    if (Number.isFinite(hold) && hold > 0) {
      // Dev only: hold the build at `hold` ms (the CSS reads --opening-hold); past it, hand off.
      if (hold < OPENING.buildEnd) go("building");
      else { setSkipped(true); handoff(); }
    } else {
      // Start once the fonts are in (at most OPENING.maxWait), so nothing is built in a fallback face.
      let started = false;
      const start = () => {
        if (started || !alive) return;
        started = true;
        go("building");
        // in case the build's end is never reported (animations turned off by the browser)
        timer = window.setTimeout(handoff, OPENING.buildEnd + OPENING.hold + 1500);
      };
      const wait = window.setTimeout(start, OPENING.maxWait);
      void document.fonts?.ready.then(() => { window.clearTimeout(wait); start(); });
    }

    return () => {
      alive = false;
      for (const type of SKIP_INPUTS) window.removeEventListener(type, skip, true);
      box.removeEventListener("transitionend", onEnd);
      el.removeEventListener("animationend", onBuildEnd);
      window.clearTimeout(timer);
      window.clearTimeout(fallback);
      html.style.overflow = overflow;
    };
    // the opening runs once per mount; its callbacks are read when it ends
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const held = Number.isFinite(hold) && hold > 0 && hold < OPENING.buildEnd;
  return (
    <div
      className={`opening is-${phase}${skipped ? " is-skipped" : ""}${held ? " is-held" : ""}`}
      ref={root}
      aria-hidden="true"
      style={held ? ({ "--opening-hold": `${hold}ms` } as CSSProperties) : undefined}
    >
      <div className="opening-bg brand-dark" />
      <div className={`opening-lockup landing-brand${phase === "handoff" ? "" : " brand-dark"}`} ref={lockup} style={move}>
        <Logo title="" ground />
        <p className="landing-family">{family}</p>
      </div>
    </div>
  );
}
