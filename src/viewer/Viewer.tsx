// The 3D / 2D viewer for one design. App mounts it with key={design.id}, so every piece of
// state (and every memo) starts fresh when another design is opened. A design at stage
// "plan" has no 3D yet: the viewer shows its 2D plans only and never loads the 3D scene.
import { Suspense, lazy, useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Logo } from "../brand/Logo";
import { houseModel } from "../geometry/levelModel";
import { designName, levelLabel } from "../i18n/labels";
import { PlanView } from "../plan2d/PlanView";
import { goHome, homeHref, linkClick } from "../route";
import type { LightPreset } from "../scene/HouseScene";
import type { Design } from "../spec/design";
import { DesignProvider } from "../spec/DesignContext";
import { proposedItems } from "../spec/read";
import { LanguageSelect } from "../ui/LanguageSelect";

const HouseScene = lazy(() => import("../scene/HouseScene").then((m) => ({ default: m.HouseScene })));

type View = "3d" | "2d";

export function Viewer({ design }: { design: Design }) {
  const { t, i18n } = useTranslation();
  const model = houseModel(design);
  /** The room a proposed item belongs to (its spec path names it, e.g. doors.list[office_1]), translated. */
  const roomOf = (path: string) => {
    const id = /\[([a-z0-9_]+)\]/.exec(path)?.[1];
    return id && i18n.exists(`rooms.${id}`) ? t(`rooms.${id}`) : null;
  };
  const keys = useMemo(() => [...model.levels.map((l) => l.key), ...(model.roof ? [model.roof.key] : [])], [model]);
  // Shareable state in the URL: ?design=design-1&floor=0&view=2d&review=1&light=noon&furniture=0
  const [params] = useState(() => new URLSearchParams(window.location.search));
  const [view, setView] = useState<View>(!design.has3d || params.get("view") === "2d" ? "2d" : "3d");
  // "Whole house" is a 3D view; a 2D-only design starts on its ground (or first) floor instead.
  const chips = design.has3d ? ["all", ...keys] : keys;
  const [selected, setSelected] = useState<string>(() => {
    const floor = params.get("floor");
    if (floor && keys.includes(floor)) return floor;
    return design.has3d ? "all" : keys.includes("0") ? "0" : keys[0] ?? "all";
  });
  const [review, setReview] = useState(params.get("review") === "1");
  const [light, setLight] = useState<LightPreset>(params.get("light") === "noon" ? "noon" : "sunset");
  const [furniture, setFurniture] = useState(params.get("furniture") !== "0");
  const name = designName(t, design.meta);
  const label = (key: string) => levelLabel(t, design, key);

  useEffect(() => {
    const next = new URLSearchParams({ design: design.id });
    if (selected !== "all" && (design.has3d || selected !== (keys.includes("0") ? "0" : keys[0]))) next.set("floor", selected);
    if (view === "2d" && design.has3d) next.set("view", "2d");
    if (review) next.set("review", "1");
    if (light === "noon") next.set("light", "noon");
    if (!furniture) next.set("furniture", "0");
    // Only while this design is the one in the URL (not after "All designs" was pressed).
    if (new URLSearchParams(window.location.search).get("design") === design.id) {
      window.history.replaceState(null, "", `?${next.toString()}`);
    }
  }, [design.id, design.has3d, keys, selected, view, review, light, furniture]);

  useEffect(() => {
    document.title = t("app.docTitle", { name });
  }, [t, name]);

  const [buildKey, setBuildKey] = useState(0);

  // On phones the floors scroll sideways in one row: keep the selected one in view.
  const floorsNav = useRef<HTMLElement>(null);
  useEffect(() => {
    const nav = floorsNav.current;
    const chip = nav?.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (!nav || !chip || nav.scrollWidth <= nav.clientWidth) return;
    const n = nav.getBoundingClientRect();
    const c = chip.getBoundingClientRect();
    if (c.left < n.left || c.right > n.right) nav.scrollLeft += c.left - n.left - (n.width - c.width) / 2;
  }, [selected]);

  const planKey = selected === "all" ? "0" : selected;
  const proposed = useMemo(() => {
    const levels = design.house.levels.filter((l) => selected === "all" || String(l.level) === selected);
    // the walls and gates round the lot belong to the ground level
    const site = design.house.overview.site_walls && (selected === "all" || selected === "0")
      ? proposedItems({ level: 0, source: "", site_walls: design.house.overview.site_walls } as never)
      : [];
    return [...levels.flatMap(proposedItems), ...site];
  }, [design, selected]);

  return (
    <DesignProvider design={design}>
      <div className="app">
        <header className="bar">
          <a className="back" href={homeHref()} onClick={linkClick(goHome)}>{t("ui.allDesigns")}</a>
          <div className="brand">
            <Logo title={t("app.title")} />
            <span className="brand-tag">{name}</span>
          </div>
          <nav className="floors" aria-label={t("ui.floors")} ref={floorsNav}>
            {chips.map((k) => (
              <button key={k} className="chip" aria-pressed={selected === k} onClick={() => setSelected(k)}>
                {k === "all" ? t("ui.all") : label(k)}
              </button>
            ))}
          </nav>
          <div className="tools">
            {design.has3d ? (
              <div className="seg" role="group" aria-label={t("ui.views")}>
                <button aria-pressed={view === "3d"} onClick={() => setView("3d")}>{t("ui.view3d")}</button>
                <button aria-pressed={view === "2d"} onClick={() => setView("2d")}>{t("ui.view2d")}</button>
              </div>
            ) : (
              <span className="plans-only">{t("ui.plansOnly")}</span>
            )}
            {view === "3d" && (
              <>
                <div className="seg" role="group" aria-label={t("ui.light")}>
                  <button aria-pressed={light === "noon"} onClick={() => setLight("noon")}>{t("ui.noon")}</button>
                  <button aria-pressed={light === "sunset"} onClick={() => setLight("sunset")}>{t("ui.sunset")}</button>
                </div>
                <button className="action" onClick={() => setBuildKey((k) => k + 1)}>{t("ui.build")}</button>
              </>
            )}
            <label className="toggle">
              <input id="furniture" type="checkbox" checked={furniture} onChange={(e) => setFurniture(e.target.checked)} />
              <span>{t("ui.furniture")}</span>
            </label>
            <label className="toggle">
              <input id="review" type="checkbox" checked={review} onChange={(e) => setReview(e.target.checked)} />
              <span>{t("ui.review")}</span>
            </label>
            <LanguageSelect className="lang" />
          </div>
        </header>

        <main className="stage">
          {view === "3d" ? (
            <Suspense fallback={<div className="loading">{t("app.loading")}</div>}>
              <HouseScene design={design} selected={selected} review={review} light={light} buildKey={buildKey} furniture={furniture} />
              <p className="hint">{t("ui.hint")}</p>
            </Suspense>
          ) : (
            <div className="plan-stage">
              <h1 className="plan-title">{label(planKey)}</h1>
              <PlanView levelKey={planKey} levelName={label(planKey)} review={review} furniture={furniture} />
            </div>
          )}
          {review && (
            <aside className="review" aria-label={t("ui.reviewTitle")}>
              <h2>{t("ui.reviewTitle")}</h2>
              <p>{t("ui.reviewIntro")}</p>
              {proposed.length === 0 ? (
                <p>{t("ui.reviewNone")}</p>
              ) : (
                <ul>
                  {proposed.map((p, i) => {
                    const room = roomOf(p.path);
                    return (
                      <li key={i}>
                        <span className="review-level">{room ? t("ui.reviewWhere", { level: label(p.level), room }) : label(p.level)}</span>
                        {/* The spec's own path, as written in docs/designs (an identifier, not translated) */}
                        <code translate="no">{p.path}</code>
                      </li>
                    );
                  })}
                </ul>
              )}
              <p className="review-note">{t("ui.indicative")}</p>
            </aside>
          )}
        </main>
      </div>
    </DesignProvider>
  );
}
