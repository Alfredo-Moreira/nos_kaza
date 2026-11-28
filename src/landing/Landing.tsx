// The landing page: what Nôs Kaza is, and one drawing sheet per design. Written for the
// owner's parents first: large type, plain words, big targets, works on a phone.
// Styled only through the --brand-* custom properties (landing.css). It never animates: when the
// site is first loaded here, the opening (Opening.tsx) plays in front of it and becomes it.
import { type KeyboardEvent, useRef, useState } from "react";
import { Trans, useTranslation } from "react-i18next";
import { designName, designSummary } from "../i18n/labels";
import { designHref, linkClick, openDesign } from "../route";
import { designIndex } from "../spec/designs";
import type { DesignGroup, DesignIndexEntry } from "../spec/types";
import { LanguageSelect } from "../ui/LanguageSelect";
import { BrandMark } from "./BrandMark";
import { Opening, openingDue, PlansGate } from "./Opening";
import { PlanThumb } from "./PlanThumb";
import "./landing.css";

export interface Notice {
  kind: "draft" | "unknown" | "failed";
  name: string;
  /** The design it is about, when it exists: the page opens on that design's tab. */
  id?: string;
}

/** What a card can do: be opened in 3D + 2D, be opened in 2D only, or not be opened yet. */
const mode = (d: DesignIndexEntry) => (!d.exported ? "closed" : d.stage === "ready" ? "full" : "plans");

function Counts({ counts }: { counts: NonNullable<DesignIndexEntry["counts"]> }) {
  // half baths and parking spaces only when the design has some
  const rows = (["levels", "bedrooms", "bathrooms", "toilets", "parking"] as const).filter((k) => (k !== "toilets" && k !== "parking") || counts[k] > 0);
  return (
    <ul className="sheet-counts">
      {rows.map((k) => (
        <li key={k}>
          <Trans i18nKey={`counts.${k}`} count={counts[k]} components={{ n: <span className="sheet-count-n" /> }} />
        </li>
      ))}
    </ul>
  );
}

function DesignSheet({ entry }: { entry: DesignIndexEntry }) {
  const { t } = useTranslation();
  const name = designName(t, entry);
  const summary = designSummary(t, entry);
  const m = mode(entry);
  const titleId = `design-${entry.id}`;
  return (
    <article className={`sheet sheet-${m}`} aria-labelledby={titleId}>
      <div className="sheet-plan">
        {m === "closed" ? (
          <p className="sheet-plan-status sheet-plan-draft">{t("landing.beingDesigned")}</p>
        ) : (
          <PlanThumb id={entry.id} name={name} />
        )}
      </div>
      {/* Title block: stacked cells, like the corner of an architect's drawing sheet */}
      <div className="sheet-title">
        <div className="sheet-about">
          <h3 id={titleId}>{name}</h3>
          {summary && <p className="sheet-summary">{summary}</p>}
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
            {m === "full" && (
              <a className="sheet-tour" href={designHref(entry.id, true)} onClick={linkClick(() => openDesign(entry.id, true))}>
                {t("landing.takeTour")}
              </a>
            )}
          </div>
        )}
      </div>
    </article>
  );
}

/** The landing page's tabs, one per group of designs (the overview's design.group). */
const GROUPS: DesignGroup[] = ["family", "brothers"];
const groupOf = (id: string | null | undefined): DesignGroup | undefined => designIndex.find((d) => d.id === id)?.group;
// The tab stays chosen while the site is open (coming back from a design), and the page can be
// opened on one: ?group=brothers. A notice about a design opens the tab that design is in.
let chosen: DesignGroup | undefined;
function firstGroup(notice?: Notice): DesignGroup {
  const fromUrl = new URLSearchParams(window.location.search).get("group");
  if (notice?.id && groupOf(notice.id)) return groupOf(notice.id)!;
  if (GROUPS.includes(fromUrl as DesignGroup)) return fromUrl as DesignGroup;
  return chosen ?? "family";
}

/** The tabs, as an ARIA tab list: arrow keys, Home and End move between them, Tab enters the panel. */
function GroupTabs({ group, onChange }: { group: DesignGroup; onChange: (g: DesignGroup) => void }) {
  const { t } = useTranslation();
  const tabs = useRef<Array<HTMLButtonElement | null>>([]);
  const move = (e: KeyboardEvent) => {
    const i = GROUPS.indexOf(group);
    const next = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: GROUPS.length - 1 }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    const g = GROUPS[(next + GROUPS.length) % GROUPS.length];
    onChange(g);
    tabs.current[GROUPS.indexOf(g)]?.focus();
  };
  return (
    <div className="landing-tabs" role="tablist" aria-label={t("landing.groups.label")} onKeyDown={move}>
      {GROUPS.map((g, i) => {
        const count = designIndex.filter((d) => d.group === g).length;
        return (
          <button
            key={g}
            ref={(el) => { tabs.current[i] = el; }}
            type="button"
            role="tab"
            id={`tab-${g}`}
            aria-selected={g === group}
            aria-controls="designs-panel"
            tabIndex={g === group ? 0 : -1}
            className="landing-tab"
            onClick={() => onChange(g)}
          >
            <span>{t(`landing.groups.${g}.tab`)}</span>
            <span className="landing-tab-count">{count}</span>
          </button>
        );
      })}
    </div>
  );
}

export function Landing({ notice }: { notice?: Notice }) {
  const { t } = useTranslation();
  const [group, setGroup] = useState<DesignGroup>(() => firstGroup(notice));
  const choose = (g: DesignGroup) => {
    chosen = g;
    setGroup(g);
    // keep the tab in the address, so the page can be shared or reloaded on it
    const url = new URL(window.location.href);
    if (g === "family") url.searchParams.delete("group");
    else url.searchParams.set("group", g);
    window.history.replaceState(window.history.state, "", url);
  };
  const designs = designIndex.filter((d) => d.group === group);
  // The opening, the first time the site is loaded here; the page under it stays still. Its
  // plans are computed once the opening has finished building (they would stall the build).
  const [opening, setOpening] = useState(openingDue);
  const [plansOpen, setPlansOpen] = useState(!opening);

  return (
    <PlansGate.Provider value={plansOpen}>
      {opening && <Opening onBuilt={() => setPlansOpen(true)} onDone={() => setOpening(false)} />}
      <div className={`landing${opening ? " landing--opening" : ""}`}>
        <header className="landing-bar">
          {/* The lockup signed with the family's name (brand.md "The family name") */}
          <div className="landing-brand">
            <BrandMark />
            <p className="landing-family">{t("brand.family", { name: t("brand.familyName") })}</p>
          </div>
          <LanguageSelect className="landing-lang" />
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
            <GroupTabs group={group} onChange={choose} />
            <div id="designs-panel" role="tabpanel" aria-labelledby={`tab-${group}`} className="landing-panel">
              <p className="landing-group-about">{t(`landing.groups.${group}.about`)}</p>
              {designs.length === 0 ? (
                <p className="landing-empty">{t("landing.none")}</p>
              ) : (
                <div className="sheets">
                  {designs.map((entry) => <DesignSheet key={entry.id} entry={entry} />)}
                </div>
              )}
            </div>
          </section>
        </main>
        <footer className="landing-foot">
          <p>{t("landing.footer")}</p>
        </footer>
      </div>
    </PlansGate.Provider>
  );
}
