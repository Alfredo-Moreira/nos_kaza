// A design card's drawing: the ground floor plan, drawn by the same code as the viewer's
// 2D plan from the design's own spec. The design's JSON is fetched here, after the page has
// painted, so the landing page itself only carries the small index.
import gsap from "gsap";
import { useContext, useEffect, useLayoutEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { type LevelModel, levelModel, previewLevelKey } from "../geometry/levelModel";
import { levelLabel } from "../i18n/labels";
import { LevelDrawing } from "../plan2d/PlanView";
import type { Design } from "../spec/design";
import { loadDesign } from "../spec/designs";
import { EntranceContext, INTRO, planSlot } from "./entrance";

interface Loaded {
  design: Design;
  level: LevelModel;
}

export function PlanThumb({ id, name, order }: { id: string; name: string; order: number }) {
  const { t } = useTranslation();
  const entrance = useContext(EntranceContext);
  const [loaded, setLoaded] = useState<Loaded | null>(null);
  const [failed, setFailed] = useState(false);
  const drawing = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let alive = true;
    // Wait a frame so the page (and its entrance) paints before the plan is computed.
    const frame = requestAnimationFrame(() => {
      loadDesign(id).then(
        (design) => {
          if (!alive) return;
          const key = previewLevelKey(design);
          const level = key ? levelModel(design, key) : undefined;
          if (level) setLoaded({ design, level });
          else setFailed(true);
        },
        () => alive && setFailed(true),
      );
    });
    return () => {
      alive = false;
      cancelAnimationFrame(frame);
    };
  }, [id]);

  // The last beat of the landing entrance: the plan unrolls from the street (bottom) up to
  // the garden, rising out of the ground like the logo's letters. It joins the page's one
  // timeline (Landing), in its slot or right away if that has passed. No timeline (the intro
  // already played this session, was skipped, or motion is reduced): the plan just appears.
  useLayoutEffect(() => {
    const timeline = entrance.current?.timeline;
    if (!timeline || !loaded || !drawing.current) return;
    const ctx = gsap.context(() => {
      const { dur, caption } = INTRO.plans;
      const unroll = gsap.timeline({ defaults: { ease: "power4.out" } })
        .fromTo(drawing.current, { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: dur })
        .fromTo(".sheet-plan-caption", { opacity: 0 }, { opacity: 1, duration: caption }, `-=${caption}`);
      timeline.add(unroll, planSlot(timeline, order));
    }, drawing.current.parentElement ?? undefined);
    return () => ctx.revert();
  }, [loaded, order, entrance]);

  // Tell the entrance this plan is drawn (or could not be), so it can start.
  const settled = loaded !== null || failed;
  useEffect(() => {
    if (settled) entrance.current?.settled();
  }, [settled, entrance]);

  if (failed) return <p className="sheet-plan-status">{t("landing.planError")}</p>;
  if (!loaded) return <p className="sheet-plan-status">{t("landing.planLoading")}</p>;
  const level = levelLabel(t, loaded.design, loaded.level.key);
  return (
    <>
      <div className="sheet-plan-drawing" ref={drawing}>
        <LevelDrawing
          design={loaded.design}
          level={loaded.level}
          review={false}
          furniture={false}
          labels={false}
          crop
          label={t("landing.planAria", { level, name })}
        />
      </div>
      <p className="sheet-plan-caption">
        <strong>{level}</strong>
        <span>{t("landing.planCaption")}</span>
      </p>
    </>
  );
}
