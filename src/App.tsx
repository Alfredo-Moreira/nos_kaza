import { Suspense, lazy, useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { houseModel } from "./geometry/levelModel";
import { languages } from "./i18n";
import { PlanView } from "./plan2d/PlanView";
import type { LightPreset } from "./scene/HouseScene";
import { house, proposedItems } from "./spec/read";

const HouseScene = lazy(() => import("./scene/HouseScene").then((m) => ({ default: m.HouseScene })));

type View = "3d" | "2d";

// Shareable state in the URL: ?floor=0&view=2d&review=1&light=noon
const params = new URLSearchParams(window.location.search);

export default function App() {
  const { t, i18n } = useTranslation();
  const model = houseModel();
  const keys = useMemo(() => [...model.levels.map((l) => l.key), ...(model.roof ? [model.roof.key] : [])], [model]);
  const [view, setView] = useState<View>(params.get("view") === "2d" ? "2d" : "3d");
  const [selected, setSelected] = useState<string>(() => {
    const floor = params.get("floor");
    return floor && keys.includes(floor) ? floor : "all";
  });
  const [review, setReview] = useState(params.get("review") === "1");
  const [light, setLight] = useState<LightPreset>(params.get("light") === "noon" ? "noon" : "sunset");
  const [furniture, setFurniture] = useState(params.get("furniture") !== "0");

  useEffect(() => {
    const next = new URLSearchParams();
    if (selected !== "all") next.set("floor", selected);
    if (view === "2d") next.set("view", "2d");
    if (review) next.set("review", "1");
    if (light === "noon") next.set("light", "noon");
    if (!furniture) next.set("furniture", "0");
    const query = next.toString();
    window.history.replaceState(null, "", query ? `?${query}` : window.location.pathname);
  }, [selected, view, review, light, furniture]);
  const [buildKey, setBuildKey] = useState(0);

  const planKey = selected === "all" ? "0" : selected;
  const proposed = useMemo(() => {
    const levels = house.levels.filter((l) => selected === "all" || String(l.level) === selected);
    return levels.flatMap(proposedItems);
  }, [selected]);

  return (
    <div className="app">
      <header className="bar">
        <div className="brand">
          <span className="brand-name">{t("app.title")}</span>
          <span className="brand-tag">{t("app.tagline")}</span>
        </div>
        <nav className="floors" aria-label={t("ui.floors")}>
          {["all", ...keys].map((k) => (
            <button key={k} className="chip" aria-pressed={selected === k} onClick={() => setSelected(k)}>
              {k === "all" ? t("ui.all") : t(`levels.${k}`)}
            </button>
          ))}
        </nav>
        <div className="tools">
          <div className="seg" role="group" aria-label={t("ui.views")}>
            <button aria-pressed={view === "3d"} onClick={() => setView("3d")}>{t("ui.view3d")}</button>
            <button aria-pressed={view === "2d"} onClick={() => setView("2d")}>{t("ui.view2d")}</button>
          </div>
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
          <label className="lang">
            <span className="sr-only">{t("ui.language")}</span>
            <select id="language" value={i18n.language} onChange={(e) => void i18n.changeLanguage(e.target.value)}>
              {languages.map((l) => <option key={l.code} value={l.code}>{l.label}</option>)}
            </select>
          </label>
        </div>
      </header>

      <main className="stage">
        {view === "3d" ? (
          <Suspense fallback={<div className="loading">{t("app.loading")}</div>}>
            <HouseScene selected={selected} review={review} light={light} buildKey={buildKey} furniture={furniture} />
            <p className="hint">{t("ui.hint")}</p>
          </Suspense>
        ) : (
          <div className="plan-stage">
            <h1 className="plan-title">{t(`levels.${planKey}`)}</h1>
            <PlanView levelKey={planKey} review={review} furniture={furniture} />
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
                {proposed.map((p, i) => (
                  <li key={i}>
                    <span className="review-level">{t(`levels.${p.level}`, { defaultValue: p.level })}</span>
                    <code>{p.path}</code>
                  </li>
                ))}
              </ul>
            )}
            <p className="review-note">{t("ui.indicative")}</p>
          </aside>
        )}
      </main>
    </div>
  );
}
