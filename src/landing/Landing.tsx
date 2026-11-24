// The landing page: what Nôs Kaza is, and one drawing sheet per design. Written for the
// owner's parents first: large type, plain words, big targets, works on a phone.
// Styled only through the --brand-* custom properties (landing.css).
import gsap from "gsap";
import { Fragment, useLayoutEffect, useRef } from "react";
import { Trans, useTranslation } from "react-i18next";
import { languages } from "../i18n";
import { designName } from "../i18n/labels";
import { designHref, linkClick, openDesign } from "../route";
import { designIndex } from "../spec/designs";
import type { DesignIndexEntry } from "../spec/types";
import { BrandMark } from "./BrandMark";
import { EntranceContext, type EntranceHandle, INTRO, sketch } from "./entrance";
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

/**
 * The headline as words that React owns, so the opening can raise it line by line without
 * rewriting its text (SplitText's revert would swap out the text node React updates when the
 * language changes). Screen readers get the sentence once, from the hidden copy.
 */
function Headline({ text }: { text: string }) {
  const words = text.split(/\s+/).filter(Boolean);
  return (
    <h1 className="landing-title">
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {words.map((word, i) => (
          <Fragment key={i}>
            {i > 0 && " "}
            <span className="landing-word"><span>{word}</span></span>
          </Fragment>
        ))}
      </span>
    </h1>
  );
}

/** While a headline word rises, it is clipped at its line's ground (with room for accents and descenders). */
const WORD_MASK = "inset(-0.4em -0.25em -0.25em -0.25em)";
const SKIP_INPUTS = ["keydown", "pointerdown", "wheel", "touchstart", "scroll"] as const;

export function Landing({ notice }: { notice?: Notice }) {
  const { t, i18n } = useTranslation();
  const root = useRef<HTMLDivElement>(null);
  const entrance = useRef<EntranceHandle | null>(null);

  // The opening (entrance.ts), every time the page opens. Before the first paint it hides what
  // it will bring in; it starts on a frame once the fonts and the plans are in (at most
  // INTRO.maxWait), so their loading cannot stutter it, and reverts itself when it ends, so the
  // page is left exactly as its CSS draws it. Any key, press, scroll or touch ends it at once.
  // Plans below the fold are drawn instead when they are scrolled into view.
  useLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    let started = false; // matchMedia re-runs on a preference change: never replay
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", (context) => {
      if (started) return;
      started = true;
      const q = gsap.utils.selector(el);
      const vh = window.innerHeight;
      const inView = (n: Element) => { const r = n.getBoundingClientRect(); return r.bottom > 0 && r.top < vh; };
      const belowFold = (n: Element) => n.getBoundingClientRect().top >= vh;
      const logo = q(".landing-bar .nk-logo");
      const titleParts = q(".sheet-about > *, .sheet-counts, .sheet-action").filter(inView);

      const tl = gsap.timeline({ paused: true, defaults: { ease: "power4.out" } });
      // Until it starts, what it brings in is hidden (opacity only, so nothing stops being clickable).
      const hold = gsap.set([...logo, ...q(".landing-title, .landing-intro"), ...titleParts], { opacity: 0 });
      let phase: "waiting" | "playing" | "done" = "waiting";
      const sketched = new WeakSet<Element>();
      const observers: IntersectionObserver[] = [];

      // A plan below the fold is drawn when it is scrolled into view, on its own.
      const drawOnArrival = (card: Element) => {
        const anim = sketch(card).pause();
        const io = new IntersectionObserver((entries) => {
          if (!entries.some((e) => e.isIntersecting)) return;
          io.disconnect();
          anim.eventCallback("onComplete", () => anim.revert()).play();
        }, { rootMargin: "0px 0px -12% 0px" });
        io.observe(card);
        observers.push(io);
      };

      let plansDue = designIndex.filter((d) => mode(d) !== "closed").length;
      let fontsIn = false;
      let frame = 0;
      const ready = () => fontsIn && plansDue <= 0 && begin();
      const wait = window.setTimeout(() => begin(), INTRO.maxWait * 1000);
      void document.fonts?.ready.then(() => { fontsIn = true; ready(); });

      entrance.current = {
        plan: (card, order) => context.add(() => {
          if (context.isReverted || sketched.has(card)) return;
          sketched.add(card);
          plansDue -= 1;
          if (belowFold(card)) drawOnArrival(card);
          else if (phase !== "done" && inView(card)) {
            tl.add(sketch(card), Math.max(INTRO.plans.at + order * INTRO.plans.stagger, tl.time()));
          }
          ready();
        }),
        settled: () => { plansDue -= 1; ready(); },
      };

      function begin() {
        if (frame || phase !== "waiting") return;
        window.clearTimeout(wait);
        frame = requestAnimationFrame(() => context.add(() => {
          if (context.isReverted || phase !== "waiting") return;
          phase = "playing";
          hold.revert();
          const { tile, letters, headline, lead, titles, roof } = INTRO;
          const roofs = q(".landing-bar .nk-roof, .landing-bar .nk-tile-roof");
          // The headline's lines, measured now that the fonts are in.
          const words = q(".landing-word");
          const tops = words.map((w) => (w as HTMLElement).offsetTop);
          const lines = [...new Set(tops)].sort((a, b) => a - b);
          tl.from(q(".landing-bar .nk-tile"), { y: tile.rise, opacity: 0, duration: tile.dur }, tile.at)
            // The letters grow out of the ground (the logo's clip) like walls, left to right.
            .from(q(".landing-bar .nk-letter"), { y: letters.rise, duration: letters.dur, stagger: letters.stagger }, letters.at)
            .fromTo(words, { clipPath: WORD_MASK }, { clipPath: WORD_MASK, duration: 0 }, 0)
            .from(words.map((w) => w.firstElementChild), {
              yPercent: headline.rise, duration: headline.dur,
              stagger: (i: number) => lines.indexOf(tops[i]) * headline.line,
            }, headline.at)
            .from(q(".landing-intro"), { y: lead.rise, opacity: 0, duration: lead.dur }, lead.at)
            // Last, the roofs land (fully opaque by 45% of the way down): the house is finished.
            .from(roofs, { y: -roof.drop, duration: roof.dur, ease: "power3.out" }, roof.at)
            .from(roofs, { opacity: 0, duration: roof.dur * roof.opaqueBy, ease: "power3.out" }, roof.at)
            .eventCallback("onComplete", finish);
          // Title blocks already in view (a tall screen) settle once their plans are drawn.
          if (titleParts.length) tl.from(titleParts, { y: titles.rise, opacity: 0, duration: titles.dur, stagger: titles.stagger }, titles.at);
          tl.play();
        }));
      }

      // The end, played out or skipped: back to the page exactly as its CSS draws it.
      function finish() {
        if (phase === "done") return;
        phase = "done";
        for (const type of SKIP_INPUTS) window.removeEventListener(type, finish, true);
        window.clearTimeout(wait);
        cancelAnimationFrame(frame);
        hold.revert();
        tl.revert();
      }
      for (const type of SKIP_INPUTS) window.addEventListener(type, finish, { capture: true, passive: true });

      return () => {
        finish();
        for (const io of observers) io.disconnect();
        entrance.current = null;
      };
    }, el);
    return () => mm.revert();
  }, []);

  return (
    <EntranceContext.Provider value={entrance}>
      <div className="landing" ref={root}>
        <header className="landing-bar">
          <BrandMark ground />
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
            <Headline text={t("landing.title")} />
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
