// The landing page: what Nôs Kaza is, and one drawing sheet per design. Written for the
// owner's parents first: large type, plain words, big targets, works on a phone.
// Styled only through the --brand-* custom properties (landing.css).
import gsap from "gsap";
import { useLayoutEffect, useRef, useState } from "react";
import { Trans, useTranslation } from "react-i18next";
import { languages } from "../i18n";
import { designName } from "../i18n/labels";
import { designHref, linkClick, openDesign } from "../route";
import { designIndex } from "../spec/designs";
import type { DesignIndexEntry } from "../spec/types";
import { BrandMark } from "./BrandMark";
import { EntranceContext, type EntranceHandle, INTRO, introPlayed, markIntroPlayed } from "./entrance";
import { PlanThumb } from "./PlanThumb";
import "./landing.css";

export interface Notice {
  kind: "draft" | "unknown" | "failed";
  name: string;
}

/** What a card can do: be opened in 3D + 2D, be opened in 2D only, or not be opened yet. */
const mode = (d: DesignIndexEntry) => (!d.exported ? "closed" : d.stage === "ready" ? "full" : "plans");

function Counts({ counts }: { counts: NonNullable<DesignIndexEntry["counts"]> }) {
  const rows = (["levels", "bedrooms", "bathrooms", "toilets"] as const).filter((k) => k !== "toilets" || counts.toilets > 0);
  return (
    <ul className="sheet-counts">
      {rows.map((k) => (
        <li key={k}>
          <Trans i18nKey={`landing.counts.${k}`} count={counts[k]} components={{ n: <span className="sheet-count-n" /> }} />
        </li>
      ))}
    </ul>
  );
}

function DesignSheet({ entry, order }: { entry: DesignIndexEntry; order: number }) {
  const { t } = useTranslation();
  const name = designName(t, entry);
  const m = mode(entry);
  const titleId = `design-${entry.id}`;
  return (
    <article className={`sheet sheet-${m}`} aria-labelledby={titleId}>
      <div className="sheet-plan">
        {m === "closed" ? (
          <p className="sheet-plan-status sheet-plan-draft">{t("landing.beingDesigned")}</p>
        ) : (
          <PlanThumb id={entry.id} name={name} order={order} />
        )}
      </div>
      {/* Title block: stacked cells, like the corner of an architect's drawing sheet */}
      <div className="sheet-title">
        <div className="sheet-about">
          <h3 id={titleId}>{name}</h3>
          {entry.summary && <p className="sheet-summary">{entry.summary}</p>}
          {m === "closed" && <p className="sheet-stage">{t("landing.notReady")}</p>}
          {m === "plans" && <p className="sheet-stage">{t("landing.plansOnly")}</p>}
        </div>
        {m !== "closed" && entry.counts && <Counts counts={entry.counts} />}
        {m !== "closed" && (
          <div className="sheet-action">
            <a className="sheet-open" href={designHref(entry.id)} onClick={linkClick(() => openDesign(entry.id))}>
              <span>{t("landing.open", { name })}</span>
              <small>{t(m === "full" ? "landing.openHint" : "landing.openHintPlans")}</small>
            </a>
          </div>
        )}
      </div>
    </article>
  );
}

export function Landing({ notice }: { notice?: Notice }) {
  const { t, i18n } = useTranslation();
  const root = useRef<HTMLDivElement>(null);
  const entrance = useRef<EntranceHandle | null>(null);
  // Decided once per mount (StrictMode re-runs the effect below, not this): once per session.
  const [play] = useState(() => !introPlayed());

  // The page's one entrance, as one timeline: the logo builds itself (tile, walls, roofs;
  // brand.md "Logo intro"), the headline settles, then each card's plan unrolls (PlanThumb
  // adds those as its plan loads). It is built paused, so the starting state is set before
  // the first paint, and starts on the next frame once the fonts and plans are in (at most
  // INTRO.maxWait), so their loading cannot stutter it. Any key, press, scroll or touch
  // skips to the end. Nothing blocks the page: everything is in place and clickable from
  // the start, only transformed.
  useLayoutEffect(() => {
    if (!play || !root.current) return;
    markIntroPlayed();
    let started = false; // matchMedia re-runs on a preference change: never replay
    const mm = gsap.matchMedia();
    mm.add({ motion: "(prefers-reduced-motion: no-preference)", reduce: "(prefers-reduced-motion: reduce)" }, (context) => {
      if (started) return;
      started = true;
      const logo = ".landing-bar .nk-logo";
      if (context.conditions?.reduce) {
        // Reduced motion: no transforms, at most a short fade of the whole logo.
        gsap.from(logo, { opacity: 0, duration: INTRO.reducedFade, ease: "none" });
        return;
      }
      const roofs = `${logo} .nk-roof, ${logo} .nk-tile-roof`;
      const { tile, letters, roof, headline } = INTRO;
      const tl = gsap.timeline({ paused: true })
        .from(`${logo} .nk-tile`, { y: tile.rise, opacity: 0, duration: tile.dur, ease: "power4.out" }, tile.at)
        // Letters grow out of the ground (the .nk-word clip) like walls, left to right.
        .from(`${logo} .nk-letter`, { y: letters.rise, duration: letters.dur, ease: "power4.out", stagger: letters.stagger }, letters.at)
        // Then the roofs land; they are fully opaque by 45% of the way down.
        .from(roofs, { y: -roof.drop, duration: roof.dur, ease: "power3.out" }, roof.at)
        .from(roofs, { opacity: 0, duration: roof.dur * roof.opaqueBy, ease: "power3.out" }, roof.at)
        .addLabel("page", headline.at)
        .from(".landing-title", { y: headline.rise, opacity: 0, duration: headline.dur, ease: "power4.out" }, "page")
        .from(".landing-intro", { y: headline.rise * 0.66, opacity: 0, duration: headline.dur, ease: "power4.out" }, "page+=0.1");

      // Start when the fonts and every card's plan are ready, or after maxWait, on a frame.
      let plans = designIndex.filter((d) => mode(d) !== "closed").length;
      let fonts = false;
      let frame = 0;
      const start = () => {
        if (frame) return;
        window.clearTimeout(wait);
        frame = requestAnimationFrame(() => tl.play());
      };
      const ready = () => fonts && plans <= 0 && start();
      const wait = window.setTimeout(start, INTRO.maxWait * 1000);
      void document.fonts?.ready.then(() => { fonts = true; ready(); });
      entrance.current = { timeline: tl, settled: () => { plans -= 1; ready(); } };

      const inputs = ["keydown", "pointerdown", "wheel", "touchstart", "scroll"] as const;
      const stop = () => {
        for (const type of inputs) window.removeEventListener(type, skip, true);
        window.clearTimeout(wait);
        cancelAnimationFrame(frame);
        frame = -1; // never start after this
        entrance.current = null;
      };
      function skip() {
        tl.progress(1);
        stop();
      }
      for (const type of inputs) window.addEventListener(type, skip, { capture: true, passive: true });
      tl.eventCallback("onComplete", stop);
      return stop;
    }, root.current);
    return () => mm.revert();
  }, [play]);

  return (
    <EntranceContext.Provider value={entrance}>
      <div className="landing" ref={root}>
        <header className="landing-bar">
          <BrandMark ground={play} />
          {languages.length > 1 && (
            <label className="landing-lang">
              <span className="sr-only">{t("ui.language")}</span>
              <select value={i18n.language} onChange={(e) => void i18n.changeLanguage(e.target.value)}>
                {languages.map((l) => <option key={l.code} value={l.code}>{l.label}</option>)}
              </select>
            </label>
          )}
        </header>
        <main>
          <section className="landing-hero">
            <h1 className="landing-title">{t("landing.title")}</h1>
            <p className="landing-intro">{t("landing.intro")}</p>
          </section>
          {notice && (
            <p className="landing-notice" role="status">{t(`landing.notice.${notice.kind}`, { name: notice.name })}</p>
          )}
          <section className="landing-designs" aria-labelledby="designs-heading">
            <h2 id="designs-heading" className="sr-only">{t("landing.designsHeading")}</h2>
            {designIndex.length === 0 ? (
              <p className="landing-empty">{t("landing.none")}</p>
            ) : (
              <div className="sheets">
                {designIndex.map((entry, i) => <DesignSheet key={entry.id} entry={entry} order={i} />)}
              </div>
            )}
          </section>
        </main>
        <footer className="landing-foot">
          <p>{t("landing.footer")}</p>
        </footer>
      </div>
    </EntranceContext.Provider>
  );
}
