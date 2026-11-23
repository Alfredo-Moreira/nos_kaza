// The 2D floor plan of one level, drawn as SVG from the same level model as the 3D
// view, so walls, rooms and openings always match. Street at the bottom.
import { useTranslation } from "react-i18next";
import { houseModel, type LevelModel, type Opening3D, rampChannel } from "../geometry/levelModel";
import { roofLayout } from "../geometry/roofLayout";
import { type Box, house, val } from "../spec/read";

const S = 40; // px per metre
const M = 36;
const lotOrigin = val<[number, number]>(house.overview.site?.lot_origin) ?? [0, -1.5];
const lotSize = val<[number, number]>(house.overview.site?.lot_size) ?? [17.32, 17.32];
const [LX, LY] = lotOrigin;
const [LW, LD] = lotSize;
const W = LW * S + 2 * M;
const H = LD * S + 2 * M;
const px = (x: number) => M + (x - LX) * S;
const py = (y: number) => M + (LY + LD - y) * S;

function R({ b, className }: { b: Box; className: string }) {
  return <rect className={className} x={px(b[0])} y={py(b[3])} width={(b[2] - b[0]) * S} height={(b[3] - b[1]) * S} />;
}

function openingLine(o: Opening3D) {
  const c = o.line + (o.outward * o.thick) / 2;
  const cls = o.kind === "glass" ? "p-glass" : o.kind === "entry" ? "p-entry" : "p-door";
  return o.axis === "x"
    ? <line className={cls} x1={px(o.a0)} x2={px(o.a1)} y1={py(c)} y2={py(c)} />
    : <line className={cls} x1={px(c)} x2={px(c)} y1={py(o.a0)} y2={py(o.a1)} />;
}

function RoofPlan({ review }: { review: boolean }) {
  const { t } = useTranslation();
  const roof = houseModel().roof;
  if (!roof) return null;
  const layout = roofLayout(roof);
  const volumes = Object.values(val<Record<string, number>>((roof.level as any).water_tanks?.volumes_l) ?? {});
  const label = (b: [number, number, number, number], text: string, dy = 0) => (
    <text x={px((b[0] + b[2]) / 2)} y={py((b[1] + b[3]) / 2) + dy} textAnchor="middle">{text}</text>
  );
  return (
    <div className="plan-wrap">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={t("plan.aria", { level: t("levels.roof") })}>
        <rect className="p-lot" x={px(LX)} y={py(LY + LD)} width={LW * S} height={LD * S} />
        {roof.slab.map((b, i) => <R key={`s${i}`} b={b} className="p-slab" />)}
        {layout.panels.map((p, i) => <R key={`p${i}`} b={p.box} className="p-solar" />)}
        {layout.enclosure && <R b={layout.enclosure} className="p-louvre" />}
        {layout.ac.map((b, i) => <R key={`a${i}`} b={b} className="p-kit" />)}
        {layout.tanks.map((tk, i) => <circle key={`t${i}`} className="p-tank" cx={px(tk.x)} cy={py(tk.y)} r={tk.r * S} />)}
        {roof.parapet.map((b, i) => <R key={`w${i}`} b={b} className="p-wall" />)}
        {roof.stairWalls.filter((w) => w.z0 === 0).map((w, i) => <R key={`sw${i}`} b={w.box} className="p-wall" />)}
        {roof.doors.map((o, i) => <g key={`d${i}`}>{openingLine({ ...o, kind: "door" })}</g>)}
        {layout.masts.map((m, i) => <circle key={`m${i}`} className="p-mast" cx={px(m.x)} cy={py(m.y)} r={5} />)}
        {review && [...layout.solarZones, ...(layout.kitZone ? [layout.kitZone] : [])].map((b, i) => <R key={`rv${i}`} b={b} className="p-review" />)}
        <g className="p-label">
          {layout.solarZones[0] && label(layout.solarZones[0], t("plan.roof.solar", { count: layout.panels.length }))}
          {roof.stair && <text x={px((roof.stair[0] + roof.stair[2]) / 2)} y={py(roof.stair[3]) + 18} textAnchor="middle">{t("plan.roof.stairRoom")}</text>}
          {roof.stair && layout.masts.length > 0 && (
            <text className="p-dim" x={px((roof.stair[0] + roof.stair[2]) / 2)} y={py(roof.stair[1] - 0.75)} textAnchor="middle">
              {t("plan.roof.starlink", { count: layout.masts.length })}
            </text>
          )}
          {layout.kitZone && (
            <>
              <text x={px(layout.kitZone[0])} y={py(layout.kitZone[3] + 1.15)} textAnchor="start">
                {t("plan.roof.tanks", { count: volumes.length, litres: volumes[0]?.toLocaleString("en") ?? "" })}
              </text>
              <text className="p-dim" x={px(layout.kitZone[0])} y={py(layout.kitZone[3] + 0.7)} textAnchor="start">
                {t("plan.roof.ac", { count: layout.ac.length })}
              </text>
            </>
          )}
        </g>
        <text className="p-street" x={W / 2} y={H - 8} textAnchor="middle">{t("plan.street")}</text>
        <text className="p-street" x={W / 2} y={20} textAnchor="middle">{t("plan.garden")}</text>
      </svg>
      <ul className="plan-legend">
        <li><i className="sw sw-wall" />{t("plan.legend.parapet")}</li>
        <li><i className="sw sw-solar" />{t("plan.legend.solar")}</li>
        <li><i className="sw sw-tank" />{t("plan.legend.tank")}</li>
        <li><i className="sw sw-door" />{t("plan.legend.door")}</li>
        {review && <li><i className="sw sw-review" />{t("plan.legend.indicative")}</li>}
      </ul>
      <p className="plan-note">{t("plan.roofNote")}</p>
    </div>
  );
}

export function PlanView({ levelKey, review }: { levelKey: string; review: boolean }) {
  const { t } = useTranslation();
  const model = houseModel();
  if (levelKey === "roof") return <RoofPlan review={review} />;
  const level: LevelModel = model.levels.find((l) => l.key === levelKey) ?? model.levels.find((l) => l.key === "0")!;
  const outdoor = level.level.outdoor ?? [];
  const labelled = level.rooms.filter((r) => r.box || r.region);
  return (
    <div className="plan-wrap">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={t("plan.aria", { level: t(`levels.${level.key}`) })}>
        <rect className="p-lot" x={px(LX)} y={py(LY + LD)} width={LW * S} height={LD * S} />
        {level.elev <= 0.9 && rampChannel && <R b={rampChannel} className="p-ramp" />}
        {level.slab.map((b, i) => <R key={`s${i}`} b={b} className="p-slab" />)}
        {outdoor.filter((o) => o.from && o.to).map((o) => (
          <R key={o.id} b={[o.from![0], o.from![1], o.to![0], o.to![1]]} className="p-outdoor" />
        ))}
        {labelled.map((r) => r.box && <R key={r.id} b={r.box} className={r.outdoor ? "p-outdoor" : "p-room"} />)}
        {level.plan.map((b, i) => <R key={`w${i}`} b={b} className="p-wall" />)}
        {level.openings.map((o, i) => <g key={`o${i}`}>{openingLine(o)}</g>)}
        {review && labelled.filter((r) => r.proposed && r.box).map((r) => <R key={`rv${r.id}`} b={r.box!} className="p-review" />)}
        {review && level.openings.filter((o) => o.proposed).map((o, i) => <g key={`ro${i}`} className="p-review-line">{openingLine(o)}</g>)}
        {labelled.map((r) => {
          const b = (r.box ?? r.region)!;
          const cx = px((b[0] + b[2]) / 2), cy = py((b[1] + b[3]) / 2);
          const wide = (b[2] - b[0]) * S > 70;
          return (
            <g key={`l${r.id}`} className="p-label">
              <text x={cx} y={cy - (r.box && wide ? 4 : -4)} textAnchor="middle">{t(`rooms.${r.id}`)}</text>
              {r.box && wide && (
                <text className="p-dim" x={cx} y={cy + 11} textAnchor="middle">
                  {(b[2] - b[0]).toFixed(2)} × {(b[3] - b[1]).toFixed(2)}
                </text>
              )}
            </g>
          );
        })}
        <text className="p-street" x={W / 2} y={H - 8} textAnchor="middle">{t("plan.street")}</text>
        <text className="p-street" x={W / 2} y={20} textAnchor="middle">{t("plan.garden")}</text>
      </svg>
      <ul className="plan-legend">
        <li><i className="sw sw-wall" />{t("plan.legend.wall")}</li>
        <li><i className="sw sw-glass" />{t("plan.legend.glass")}</li>
        <li><i className="sw sw-door" />{t("plan.legend.door")}</li>
        <li><i className="sw sw-entry" />{t("plan.legend.entry")}</li>
        <li><i className="sw sw-outdoor" />{t("plan.legend.outdoor")}</li>
        {review && <li><i className="sw sw-review" />{t("plan.legend.proposed")}</li>}
      </ul>
      <p className="plan-note">{t("plan.note")}</p>
    </div>
  );
}
