// The family's opening (brand.md "The family name"): the first time the landing page opens in
// a visit, a basalt screen builds the family name the way the house will be built. The ground
// line is drawn, the letters of "Ramos Moreira" rise out of it like walls, the sun roof lands
// over the name, and the place line settles under the ground. Then the screen lifts away like
// a curtain, and the landing page's own opening (entrance.ts) plays as it goes.
// Any key, press, wheel or touch lifts it at once. Under reduced motion it never shows.
import gsap from "gsap";
import { Fragment, useLayoutEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { initialSearch } from "../route";

/** The opening, in seconds from its start (about 3 s). */
export const FAMILY_INTRO = {
  ground: { at: 0.1, dur: 0.7 },                           // drawn out from the middle
  letters: { at: 0.3, dur: 0.6, stagger: 0.045, rise: 115 }, // rise in % of a letter's height
  roof: { at: 1.15, dur: 0.55, drop: 60, opaqueBy: 0.45 },  // lands last, as on the logo
  place: { at: 1.4, dur: 0.6, rise: 12 },
  lift: { at: 2.3, dur: 0.75 },                             // the curtain lifts; the page opens
  /** Longest wait for the fonts and the cards' plans before starting (seconds): the plans are
   * computed on the main thread, so the name is built once they are in, without a stutter. */
  maxWait: 1.5,
} as const;

const SESSION_KEY = "nk-family-intro";
const SKIP_INPUTS = ["keydown", "pointerdown", "wheel", "touchstart"] as const;
/** While a word's letters rise, it is clipped at the ground line (0.1em above the bottom of the
 * name's line, as in landing.css), with room above for the roof. */
const GROUND_MASK = "inset(-1em -0.2em 0.1em -0.2em)";

/**
 * Whether the opening plays now: once per visit (a session flag), never under reduced motion.
 * In `npm run dev`, `?intro=replay` plays it again and `?intro=<seconds>` holds it at that time.
 */
export function familyIntroDue(): boolean {
  if (typeof window === "undefined") return false;
  // dev only, for screenshots (which force reduced motion): ?intro= always shows it
  if (import.meta.env.DEV && new URLSearchParams(initialSearch).get("intro")) return true;
  if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return false;
  try {
    return window.sessionStorage.getItem(SESSION_KEY) !== "played";
  } catch {
    return true; // storage blocked: play it, the page works either way
  }
}

/** The roof over the family: a low gable with plumb-cut eaves, drawn like the logo's roof (1000 x 110). */
const ROOF = "M0 88L500 0L1000 88L1000 110L500 22L0 110Z";

export function FamilyIntro({ onReveal, plansIn }: { onReveal: () => void; plansIn: Promise<void> }) {
  const { t } = useTranslation();
  const root = useRef<HTMLDivElement>(null);
  const [done, setDone] = useState(false);
  const name = t("brand.familyName");
  const words = name.split(" ").filter(Boolean);

  useLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    const q = gsap.utils.selector(el);
    const { ground, letters, roof, place, lift, maxWait } = FAMILY_INTRO;
    const html = document.documentElement;
    const overflow = html.style.overflow;
    html.style.overflow = "hidden"; // the page under the curtain doesn't scroll
    try { window.sessionStorage.setItem(SESSION_KEY, "played"); } catch { /* not remembered: plays next time too */ }

    let revealed = false;
    const reveal = () => { if (!revealed) { revealed = true; onReveal(); } };
    let ended = false;
    const end = () => {
      if (ended) return;
      ended = true;
      for (const type of SKIP_INPUTS) window.removeEventListener(type, skip, true);
      html.style.overflow = overflow;
      reveal();
      setDone(true);
    };

    let skipTo = () => {};
    function skip(event: Event) {
      // the landing page's own opening listens for the same inputs: this one is for the curtain
      event.stopImmediatePropagation();
      skipTo();
    }

    const ctx = gsap.context(() => {
      const words = q(".family-word");
      // from-tweens apply their start state now, before the first paint: only the basalt shows
      const tl = gsap.timeline({ paused: true, defaults: { ease: "power4.out" } })
        .fromTo(q(".family-ground"), { clipPath: "inset(0 50% 0 50%)" }, { clipPath: "inset(0 0% 0 0%)", duration: ground.dur, ease: "power3.out" }, ground.at)
        .fromTo(words, { clipPath: GROUND_MASK }, { clipPath: GROUND_MASK, duration: 0 }, 0)
        .from(q(".family-letter"), { yPercent: letters.rise, duration: letters.dur, stagger: letters.stagger }, letters.at)
        .from(q(".family-roof"), { y: -roof.drop, duration: roof.dur, ease: "power3.out" }, roof.at)
        .from(q(".family-roof"), { opacity: 0, duration: roof.dur * roof.opaqueBy, ease: "power3.out" }, roof.at)
        .from(q(".family-place"), { y: place.rise, opacity: 0, duration: place.dur }, place.at)
        .set(words, { clipPath: "none" }, lift.at)
        .call(reveal, undefined, lift.at)
        .to(el, { yPercent: -100, duration: lift.dur, ease: "power2.inOut" }, lift.at)
        .eventCallback("onComplete", end);

      // Dev only: ?intro=<seconds> holds the opening at that moment, for screenshots; a time past
      // its end plays the end (the curtain goes and the page opens).
      const hold = import.meta.env.DEV ? Number(new URLSearchParams(initialSearch).get("intro")) : NaN;
      if (Number.isFinite(hold) && hold > 0) {
        if (hold >= tl.duration()) tl.progress(1);
        else tl.seek(hold);
        return;
      }
      let started = false;
      const start = () => { if (!started && !ended) { started = true; tl.play(); } };
      const wait = window.setTimeout(start, maxWait * 1000);
      void Promise.all([document.fonts?.ready, plansIn]).then(() => { window.clearTimeout(wait); requestAnimationFrame(start); });
      skipTo = () => {
        // the first input lifts the curtain straight away; a second one ends it
        if (tl.time() < lift.at) { started = true; tl.play(lift.at); } else tl.progress(1);
      };
    }, el);

    for (const type of SKIP_INPUTS) window.addEventListener(type, skip, { capture: true, passive: true });

    return () => {
      ended = true;
      for (const type of SKIP_INPUTS) window.removeEventListener(type, skip, true);
      html.style.overflow = overflow;
      ctx.revert();
    };
    // onReveal is read once: the opening runs a single time per mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (done) return null;
  return (
    <div className="family-intro brand-dark" ref={root} aria-hidden="true">
      <div className="family-lockup">
        <svg className="family-roof" viewBox="0 0 1000 110" focusable="false">
          <path d={ROOF} />
        </svg>
        <p className="family-name">
          {words.map((word, w) => (
            <Fragment key={w}>
              {w > 0 && " "}
              <span className="family-word">
                {[...word].map((letter, i) => <span key={i} className="family-letter">{letter}</span>)}
              </span>
            </Fragment>
          ))}
        </p>
        <div className="family-ground" />
        <p className="family-place">{t("app.tagline")}</p>
      </div>
    </div>
  );
}
