// The 3D / 2D viewer for one design. App mounts it with key={design.id}, so every piece of
// state (and every memo) starts fresh when another design is opened. A design at stage
// "plan" has no 3D yet: the viewer shows its 2D plans only and never loads the 3D scene.
import { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Logo } from "../brand/Logo";
import { houseModel } from "../geometry/levelModel";
import { pickable } from "../geometry/roomShape";
import { designName, levelLabel } from "../i18n/labels";
import { PlanView } from "../plan2d/PlanView";
import { goHome, homeHref, linkClick } from "../route";
import type { SunSetting } from "../scene/HouseScene";
import type { Design } from "../spec/design";
import { DesignProvider } from "../spec/DesignContext";
import { proposedItems } from "../spec/read";
import { findEntry } from "../spec/designs";
import { LanguageSelect } from "../ui/LanguageSelect";
import { RoomCounts } from "./RoomCounts";
import { RoomInfo } from "./RoomInfo";
import { SunPanel, sunSetting } from "./SunPanel";
import { stopFloor, tourStops } from "./tour";
import { TourPanel } from "./TourPanel";

const HouseScene = lazy(() => import("../scene/HouseScene").then((m) => ({ default: m.HouseScene })));

type View = "3d" | "2d";

const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** ?sun=3-17:30 is March at half past five (Cape Verde time); the old ?light=noon opens at
 * 12:30. Without either: this month at 16:30, warm light that still reaches into the rooms. */
function initialSun(params: URLSearchParams): SunSetting {
  const m = /^(\d{1,2})-(\d{1,2}):(\d{2})$/.exec(params.get("sun") ?? "");
  const month = m && Number(m[1]) >= 1 && Number(m[1]) <= 12 ? Number(m[1]) : new Date().getMonth() + 1;
  const minutes = m ? Number(m[2]) * 60 + Number(m[3]) : params.get("light") === "noon" ? 12 * 60 + 30 : 16 * 60 + 30;
  return sunSetting(month, minutes);
}

export function Viewer({ design }: { design: Design }) {
  const { t, i18n } = useTranslation();
  const model = houseModel(design);
  /** The room a proposed item belongs to (its spec path names it, e.g. doors.list[office_1]), translated. */
  const roomOf = (path: string) => {
    const id = /\[([a-z0-9_]+)\]/.exec(path)?.[1];
    return id && i18n.exists(`rooms.${id}`) ? t(`rooms.${id}`) : null;
  };
  const keys = useMemo(() => [...model.levels.map((l) => l.key), ...(model.roof ? [model.roof.key] : [])], [model]);
  // Shareable state in the URL: ?design=design-1&floor=0&view=2d&review=1&sun=3-17:30&furniture=0&room=office&tour=1
  const [params] = useState(() => new URLSearchParams(window.location.search));
  const [view, setView] = useState<View>(!design.has3d || params.get("view") === "2d" ? "2d" : "3d");
  // "Whole house" is a 3D view; a 2D-only design starts on its ground (or first) floor instead.
  const chips = design.has3d ? ["all", ...keys] : keys;
  // The floor the person chose; while the guided tour runs, the tour's stop decides instead.
  const [chosen, setChosen] = useState<string>(() => {
    const floor = params.get("floor");
    if (floor && keys.includes(floor)) return floor;
    return design.has3d ? "all" : keys.includes("0") ? "0" : keys[0] ?? "all";
  });
  // The guided tour (3D designs): its stops come from the spec (tour.ts); ?tour=1 starts it.
  const counts = findEntry(design.id)?.counts ?? undefined;
  const stops = useMemo(() => (design.has3d && counts ? tourStops(design, counts.floors) : []), [design, counts]);
  const [tour, setTour] = useState<{ index: number; playing: boolean } | null>(() =>
    stops.length && params.get("tour") === "1" ? { index: 0, playing: true } : null);
  const stop = tour ? stops[tour.index] : undefined;
  const selected = stop ? stopFloor(stop) : chosen;
  const [review, setReview] = useState(params.get("review") === "1");
  const [sun, setSun] = useState(() => initialSun(params));
  const usualSun = useMemo(() => initialSun(new URLSearchParams()), []);
  const [sunOpen, setSunOpen] = useState(false);
  const [furniture, setFurniture] = useState(params.get("furniture") !== "0");
  const name = designName(t, design.meta);
  const label = (key: string) => levelLabel(t, design, key);

  // The room whose card is open, on the floor being looked at: the plan's floor in 2D, the
  // opened floor in 3D (the whole house has no rooms to pick). Picking a room closes the sun panel.
  const planKey = selected === "all" ? "0" : selected;
  const roomLevel = view === "2d" ? planKey : selected;
  const [room, setRoom] = useState<{ level: string; id: string } | null>(() => {
    const id = params.get("room");
    return id && !tour ? { level: view === "2d" ? planKey : selected, id } : null;
  });
  const roomOpen = !tour && room && room.level === roomLevel
    && model.levels.find((l) => l.key === roomLevel)?.rooms.some((r) => r.id === room.id && pickable(r)) ? room.id : undefined;

  const goTo = (index: number) => setTour((tr) => tr && { ...tr, index: Math.min(stops.length - 1, Math.max(0, index)) });
  const setPlaying = (playing: boolean) => setTour((tr) => tr && { ...tr, playing });
  const startTour = () => {
    setView("3d");
    setRoom(null);
    setSunOpen(false);
    setTour({ index: 0, playing: true });
  };
  /** Leaves the tour where it is: its floor becomes the chosen one. */
  const endTour = () => {
    setChosen(selected);
    setTour(null);
  };
  // A tap on a room the tour visits jumps there (paused); any other room ends the tour and opens its card.
  const pick = (id: string) => {
    if (tour) {
      const at = stops.findIndex((s) => s.kind === "room" && s.level === selected && s.room === id);
      if (at >= 0) return setTour({ index: at, playing: false });
      endTour();
    }
    setRoom({ level: roomLevel, id });
    setSunOpen(false);
  };
  const pickNow = useRef(pick);
  pickNow.current = pick;
  const pickRoom = useCallback((id: string) => pickNow.current(id), []);
  // A floor button during the tour jumps to that floor's first stop ("Whole house": the start).
  const chooseFloor = (k: string) => {
    setRoom(null);
    const at = tour ? stops.findIndex((s) => stopFloor(s) === k) : -1;
    if (at >= 0) return goTo(at);
    if (tour) setTour(null);
    setChosen(k);
  };
  const chooseView = (v: View) => {
    if (v === "2d" && tour) endTour();
    setView(v);
  };
  // The sun panel takes the sheet's place; the tour waits, paused, behind it.
  const toggleSun = () => {
    setSunOpen((open) => !open);
    setRoom(null);
    if (!sunOpen) setPlaying(false);
  };
  // Escape closes the room card and the sun panel, else ends the tour; the arrow keys step through it.
  const sheetOpen = !!roomOpen || sunOpen || !!tour;
  const keysNow = useRef<(e: KeyboardEvent) => void>(() => {});
  keysNow.current = (e: KeyboardEvent) => {
    if (e.target instanceof HTMLElement && e.target.closest("input, select, textarea")) return;
    if (e.key === "Escape") {
      if (roomOpen || sunOpen) {
        setRoom(null);
        setSunOpen(false);
      } else if (tour) endTour();
    } else if (tour && !sunOpen && (e.key === "ArrowRight" || e.key === "ArrowLeft")) {
      goTo(tour.index + (e.key === "ArrowRight" ? 1 : -1));
    }
  };
  useEffect(() => {
    if (!sheetOpen) return;
    const onKey = (e: KeyboardEvent) => keysNow.current(e);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [sheetOpen]);

  useEffect(() => {
    const next = new URLSearchParams({ design: design.id });
    if (selected !== "all" && (design.has3d || selected !== (keys.includes("0") ? "0" : keys[0]))) next.set("floor", selected);
    if (view === "2d" && design.has3d) next.set("view", "2d");
    if (review) next.set("review", "1");
    if (sun.month !== usualSun.month || sun.minutes !== usualSun.minutes) next.set("sun", `${sun.month}-${Math.floor(sun.minutes / 60)}:${String(sun.minutes % 60).padStart(2, "0")}`);
    if (!furniture) next.set("furniture", "0");
    if (roomOpen) next.set("room", roomOpen);
    if (tour) next.set("tour", "1");
    // Only while this design is the one in the URL (not after "All designs" was pressed).
    if (new URLSearchParams(window.location.search).get("design") === design.id) {
      window.history.replaceState(null, "", `?${next.toString()}`);
    }
  }, [design.id, design.has3d, keys, selected, view, review, sun, usualSun, furniture, roomOpen, tour]);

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
              <button key={k} className="chip" aria-pressed={selected === k} onClick={() => chooseFloor(k)}>
                {k === "all" ? t("ui.all") : label(k)}
              </button>
            ))}
          </nav>
          <div className="tools">
            {design.has3d ? (
              <div className="seg" role="group" aria-label={t("ui.views")}>
                <button aria-pressed={view === "3d"} onClick={() => chooseView("3d")}>{t("ui.view3d")}</button>
                <button aria-pressed={view === "2d"} onClick={() => chooseView("2d")}>{t("ui.view2d")}</button>
              </div>
            ) : (
              <span className="plans-only">{t("ui.plansOnly")}</span>
            )}
            {view === "3d" && (
              <>
                {stops.length > 0 && (
                  <button className="action" aria-pressed={!!tour} onClick={tour ? endTour : startTour}>{t("tour.start")}</button>
                )}
                <button className="action" aria-pressed={sunOpen} onClick={toggleSun}>{t("ui.sun")}</button>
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
            <>
              <Suspense fallback={<div className="loading">{t("app.loading")}</div>}>
                <HouseScene
                  design={design} selected={selected} review={review} sun={sun} compass={sunOpen} buildKey={buildKey}
                  furniture={furniture} onRoom={pickRoom} activeRoom={stop?.kind === "room" ? stop.room : roomOpen}
                  focus={stop?.kind === "room" ? stop.box : undefined} drift={!!tour?.playing && !sunOpen && !calm()}
                />
                <p className="hint">{t(selected === "all" ? "ui.hint" : "ui.hintRoom")}</p>
              </Suspense>
              <RoomCounts designId={design.id} selected={selected} keys={keys} label={label} className="rooms--float" />
            </>
          ) : (
            <div className="plan-stage">
              <h1 className="plan-title">{label(planKey)}</h1>
              <RoomCounts designId={design.id} selected={selected} keys={keys} label={label} className="rooms--inline" />
              <PlanView levelKey={planKey} levelName={label(planKey)} review={review} furniture={furniture} onRoom={pickRoom} activeRoom={roomOpen} />
            </div>
          )}
          {(review || roomOpen || tour || (view === "3d" && sunOpen)) && (
            <div className="stage-side">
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
              {/* one sheet at a time: the sun, else the tour, else a room's card */}
              {view === "3d" && sunOpen ? (
                <SunPanel sun={sun} onChange={setSun} northSettled={design.north.settled} onClose={() => setSunOpen(false)} />
              ) : tour && counts ? (
                <TourPanel
                  design={design} counts={counts} stops={stops} index={tour.index} playing={tour.playing} label={label}
                  onIndex={goTo} onPlaying={setPlaying} onEnd={endTour}
                />
              ) : roomOpen ? (
                <RoomInfo design={design} levelKey={roomLevel} roomId={roomOpen} levelName={label(roomLevel)} onClose={() => setRoom(null)} />
              ) : null}
            </div>
          )}
        </main>
      </div>
    </DesignProvider>
  );
}
