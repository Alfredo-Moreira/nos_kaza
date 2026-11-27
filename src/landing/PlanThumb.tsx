// A design card's drawing: the ground floor plan, drawn by the same code as the viewer's
// 2D plan from the design's own spec. The design's JSON is fetched here, after the page has
// painted (and, behind the opening, once it has finished building: PlansGate), so the landing
// page itself only carries the small index.
import { useContext, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { type LevelModel, levelModel, previewLevelKey } from "../geometry/levelModel";
import { levelLabel } from "../i18n/labels";
import { LevelDrawing } from "../plan2d/PlanView";
import type { Design } from "../spec/design";
import { loadDesign } from "../spec/designs";
import { PlansGate } from "./Opening";

interface Loaded {
  design: Design;
  level: LevelModel;
}

export function PlanThumb({ id, name }: { id: string; name: string }) {
  const { t } = useTranslation();
  const open = useContext(PlansGate);
  const [loaded, setLoaded] = useState<Loaded | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!open) return;
    let alive = true;
    // Wait a frame so the page paints before the plan is computed.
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
  }, [id, open]);

  if (failed) return <p className="sheet-plan-status">{t("landing.planError")}</p>;
  if (!loaded) return <p className="sheet-plan-status">{t("landing.planLoading")}</p>;
  const level = levelLabel(t, loaded.design, loaded.level.key);
  return (
    <>
      <div className="sheet-plan-drawing">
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
