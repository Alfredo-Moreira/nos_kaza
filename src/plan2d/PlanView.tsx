// The 2D floor plan of one level, drawn as SVG from the same level model as the 3D
// view, so walls, rooms and openings always match. Street at the bottom.
// LevelDrawing is the bare drawing; the landing page's design cards reuse it.
import { useTranslation } from "react-i18next";
import { houseModel, levelOverhangs, levelScreens, type LevelModel, type Opening3D, type SlopedRoof, slopedParts } from "../geometry/levelModel";
import { canopyPanels, roofLayout, slopePanels } from "../geometry/roofLayout";
import { pickable, roomShape } from "../geometry/roomShape";
import { siteWalls } from "../geometry/siteWalls";
import { formatNumber } from "../i18n/labels";
import type { StagingItem } from "../scene/furniture";
import { openingInfo } from "../scene/openingInfo";
import { type Design, type Side, type StairSpec, xyBox } from "../spec/design";
import { useDesign } from "../spec/DesignContext";
import { type Box, val } from "../spec/read";
import { specFixtureItems, stagingItems } from "../spec/staging";
import "./plan2d.css";

const S = 40; // px per metre
const M = 36;

/** Plan coordinates for one design's lot: metres -> SVG units, north (garden) up. */
function frame(design: Design) {
  const [LX, LY] = design.lot.origin;
  const [LW, LD] = design.lot.size;
  const px = (x: number) => M + (x - LX) * S;
  const py = (y: number) => M + (LY + LD - y) * S;
  return { LX, LY, LW, LD, W: LW * S + 2 * M, H: LD * S + 2 * M, px, py };
}
type Frame = ReturnType<typeof frame>;

function R({ f, b, className }: { f: Frame; b: Box; className: string }) {
  return <rect className={className} x={f.px(b[0])} y={f.py(b[3])} width={(b[2] - b[0]) * S} height={(b[3] - b[1]) * S} />;
}

function openingLine(f: Frame, o: Opening3D) {
  const { px, py } = f;
  const c = o.line + (o.outward * o.thick) / 2;
  const cls = o.kind === "glass" ? "p-glass" : o.kind === "entry" ? "p-entry" : "p-door";
  return o.axis === "x"
    ? <line className={cls} x1={px(o.a0)} x2={px(o.a1)} y1={py(c)} y2={py(c)} />
    : <line className={cls} x1={px(c)} x2={px(c)} y1={py(o.a0)} y2={py(o.a1)} />;
}

/** A sloped part in plan: a light hatched area with lines down its fall, its flush panels, and its
 * name (a listed part's `rooms.<id>`, else `rooms.sloped_roof`) with the panel count. */
function SlopePlan({ f, slope, labels }: { f: Frame; slope: SlopedRoof; labels: boolean }) {
  const { t } = useTranslation();
  const { px, py } = f;
  const [x0, y0, x1, y1] = slope.box;
  const alongY = slope.fallsTo === "north" || slope.fallsTo === "south";
  const lines: number[] = [];
  for (let a = 0.6; a < (alongY ? x1 - x0 : y1 - y0); a += 0.6) lines.push(a);
  const panels = slopePanels(slope);
  // the name goes in the widest strip the panels leave free along the fall (else the middle)
  let [lx, ly] = [(x0 + x1) / 2, (y0 + y1) / 2];
  if (panels.length) {
    const [a0, a1] = alongY ? [y0, y1] : [x0, x1];
    const p0 = Math.min(...panels.map((p) => (alongY ? p.box[1] : p.box[0]))), p1 = Math.max(...panels.map((p) => (alongY ? p.box[3] : p.box[2])));
    const [below, above] = [p0 - a0, a1 - p1];
    if (Math.max(below, above) >= 1.0) {
      const at = below > above ? (a0 + p0) / 2 : (p1 + a1) / 2;
      if (alongY) ly = at; else lx = at;
    }
  }
  const cx = px(lx), cy = py(ly);
  return (
    <g>
      <R f={f} b={slope.box} className="p-slope" />
      {lines.map((a, i) => (alongY
        ? <line key={`sl${i}`} className="p-slope-line" x1={px(x0 + a)} x2={px(x0 + a)} y1={py(y0)} y2={py(y1)} />
        : <line key={`sl${i}`} className="p-slope-line" x1={px(x0)} x2={px(x1)} y1={py(y0 + a)} y2={py(y0 + a)} />))}
      {panels.map((p, i) => <R f={f} key={`sp${i}`} b={p.box} className="p-solar" />)}
      {labels && (
        <g className="p-label">
          <text x={cx} y={cy - (panels.length ? 10 : -4)} textAnchor="middle">{t(slope.listed && slope.id ? `rooms.${slope.id}` : "rooms.sloped_roof")}</text>
          {panels.length > 0 && <text className="p-dim" x={cx} y={cy + 8} textAnchor="middle">{t("plan.roof.solar", { count: panels.length })}</text>}
        </g>
      )}
    </g>
  );
}
function RoofPlan({ review, levelName }: { review: boolean; levelName: string }) {
  const { t, i18n } = useTranslation();
  const design = useDesign();
  const f = frame(design);
  const { px, py, LX, LY, LW, LD, W, H } = f;
  const roof = houseModel(design).roof;
  if (!roof) return null;
  const layout = roofLayout(design, roof);
  // when every panel is on a solar canopy (no flat-roof panel zones), the roof plan shows the
  // canopy's panels, so it still says where the power comes from; a roof with both shows them
  // too when its spec asks (`solar.canopy_on_roof_plan: true`, design-7)
  const roofSolar = (roof.level as Record<string, any>).solar;
  const canopy = layout.solarZones.length && val<boolean>(roofSolar?.canopy_on_roof_plan) !== true ? [] : canopyPanels(roof.level as Record<string, any>);
  const volumes = Object.values(val<Record<string, number>>((roof.level as any).water_tanks?.volumes_l) ?? {});
  const label = (b: [number, number, number, number], text: string, dy = 0) => (
    <text x={px((b[0] + b[2]) / 2)} y={py((b[1] + b[3]) / 2) + dy} textAnchor="middle">{text}</text>
  );
  return (
    <div className="plan-wrap">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={t("plan.aria", { level: levelName })}>
        <rect className="p-lot" x={px(LX)} y={py(LY + LD)} width={LW * S} height={LD * S} />
        {roof.slab.map((b, i) => <R f={f} key={`s${i}`} b={b} className="p-slab" />)}
        {roof.slopes.filter((sp) => sp.listed).map((sp, i) => <SlopePlan key={`rs${i}`} f={f} slope={sp} labels />)}
        {layout.panels.map((p, i) => <R f={f} key={`p${i}`} b={p.box} className="p-solar" />)}
        {canopy.map((b, i) => <R f={f} key={`cp${i}`} b={b} className="p-solar" />)}
        {layout.enclosure && <R f={f} b={layout.enclosure} className="p-louvre" />}
        {layout.ac.map((b, i) => <R f={f} key={`a${i}`} b={b} className="p-kit" />)}
        {layout.tanks.map((tk, i) => <circle key={`t${i}`} className="p-tank" cx={px(tk.x)} cy={py(tk.y)} r={tk.r * S} />)}
        {roof.parapet.map((b, i) => <R f={f} key={`w${i}`} b={b} className="p-wall" />)}
        {roof.stairWalls.filter((w) => w.z0 === 0).map((w, i) => <R f={f} key={`sw${i}`} b={w.box} className="p-wall" />)}
        {roof.doors.map((o, i) => <g key={`d${i}`}>{openingLine(f, { ...o, kind: "door" })}</g>)}
        {layout.masts.map((m, i) => <circle key={`m${i}`} className="p-mast" cx={px(m.x)} cy={py(m.y)} r={5} />)}
        {review && [...layout.solarZones, ...(layout.kitZone ? [layout.kitZone] : [])].map((b, i) => <R f={f} key={`rv${i}`} b={b} className="p-review" />)}
        <g className="p-label">
          {layout.solarZones[0] && label(layout.solarZones[0], t("plan.roof.solar", { count: layout.panels.length }))}
          {canopy.length > 0 && label([canopy[0][0], canopy[0][1], canopy[canopy.length - 1][2], canopy[canopy.length - 1][3]], t("plan.roof.solar", { count: canopy.length }))}
          {roof.stair && <text x={px((roof.stair[0] + roof.stair[2]) / 2)} y={py(roof.stair[3]) + 18} textAnchor="middle">{t("plan.roof.stairRoom")}</text>}
          {roof.stair && layout.masts.length > 0 && (
            <text className="p-dim" x={px((roof.stair[0] + roof.stair[2]) / 2)} y={py(roof.stair[1] - 0.75)} textAnchor="middle">
              {t("plan.roof.starlink", { count: layout.masts.length })}
            </text>
          )}
          {layout.kitZone && (() => {
            // Written toward the middle of the lot, so a longer line (or language) stays on the sheet.
            const [k0, , k1, k3] = layout.kitZone;
            const right = (k0 + k1) / 2 > LX + LW / 2;
            const at = { x: px(right ? k1 : k0), textAnchor: right ? "end" : "start" } as const;
            return (
              <>
                <text {...at} y={py(k3 + 1.15)}>
                  {t("plan.roof.tanks", { count: volumes.length, litres: volumes[0] === undefined ? "" : formatNumber(volumes[0], i18n.language) })}
                </text>
                <text className="p-dim" {...at} y={py(k3 + 0.7)}>
                  {t("plan.roof.ac", { count: layout.ac.length })}
                </text>
              </>
            );
          })()}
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

/** An open straight stair: a line per tread and an arrow from the foot toward the top
 * (reversed on the top floor, where you go down). */
function StairTreads({ f, box, spec, down, label }: { f: Frame; box: Box; spec: StairSpec; down: boolean; label: string }) {
  if (!spec.rises) return null;
  const { px, py } = f;
  const alongY = spec.rises === "north" || spec.rises === "south";
  const [a0, a1] = alongY ? [box[1], box[3]] : [box[0], box[2]];
  const mid = alongY ? (box[0] + box[2]) / 2 : (box[1] + box[3]) / 2;
  const half = (alongY ? box[2] - box[0] : box[3] - box[1]) / 2;
  const P = (a: number, m: number): [number, number] => (alongY ? [px(m), py(a)] : [px(a), py(m)]);
  const treads: number[] = [];
  for (let a = a0 + spec.tread; a < a1 - 0.01; a += spec.tread) treads.push(a);
  const up = spec.rises === "north" || spec.rises === "east" ? 1 : -1;
  const dir = down ? -up : up;
  const from = dir > 0 ? a0 + 0.35 : a1 - 0.35;
  const to = dir > 0 ? a1 - 0.25 : a0 + 0.25;
  const [fx, fy] = P(from, mid), [tx, ty] = P(to, mid);
  const [h1x, h1y] = P(to - dir * 0.3, mid - 0.22), [h2x, h2y] = P(to - dir * 0.3, mid + 0.22);
  const [lx, ly] = P(from - dir * 0.2, mid);
  return (
    <g>
      {treads.map((a, i) => {
        const [x1, y1] = P(a, mid - half), [x2, y2] = P(a, mid + half);
        return <line key={i} className="p-tread" x1={x1} y1={y1} x2={x2} y2={y2} />;
      })}
      <polyline className="p-arrow" points={`${fx},${fy} ${tx},${ty}`} />
      <polyline className="p-arrow" points={`${h1x},${h1y} ${tx},${ty} ${h2x},${h2y}`} />
      <text className="p-stair-label" x={lx} y={ly + (alongY ? (dir > 0 ? 12 : -4) : 4)} textAnchor="middle">{label}</text>
    </g>
  );
}

const FACING_ANGLE = { south: 0, north: Math.PI, east: Math.PI / 2, west: -Math.PI / 2 };

/** Furniture as plan symbols: an outline plus marks drawn in the item's own frame (width
 * along its front, depth toward its back), matching the 3D models in scene/furniture.ts. */
function FurnitureSymbol({ f, item }: { f: Frame; item: StagingItem }) {
  const { px, py } = f;
  const [x0, y0, x1, y1] = item.box;
  const X0 = px(x0), X1 = px(x1), Y0 = py(y1), Y1 = py(y0); // SVG top-left / bottom-right
  const w = X1 - X0, h = Y1 - Y0, cx = (X0 + X1) / 2, cy = (Y0 + Y1) / 2;
  const sideways = item.facing === "east" || item.facing === "west";
  const W = sideways ? y1 - y0 : x1 - x0, D = sideways ? x1 - x0 : y1 - y0;
  const a = FACING_ANGLE[item.facing] ?? 0, cos = Math.cos(a), sin = Math.sin(a);
  const mx = (x0 + x1) / 2, my = (y0 + y1) / 2;
  // item frame (lx across the front, lz toward the front) -> SVG
  const P = (lx: number, lz: number): [number, number] => [px(mx + lx * cos + lz * sin), py(my - (-lx * sin + lz * cos))];
  const pts = (list: Array<[number, number]>) => list.map(([lx, lz]) => P(lx, lz).join(",")).join(" ");
  const rect = (lx0: number, lz0: number, lx1: number, lz1: number, cls: string, key?: string | number) =>
    <polygon key={key} className={cls} points={pts([[lx0, lz0], [lx1, lz0], [lx1, lz1], [lx0, lz1]])} />;
  const line = (lx0: number, lz0: number, lx1: number, lz1: number, key?: string | number) => {
    const [ax, ay] = P(lx0, lz0), [bx, by] = P(lx1, lz1);
    return <line key={key} className="f-line" x1={ax} y1={ay} x2={bx} y2={by} />;
  };
  const ellipse = (lx: number, lz: number, rx: number, rz: number, cls: string, key?: string | number) =>
    <polygon key={key} className={cls} points={pts(Array.from({ length: 20 }, (_, k) => [lx + rx * Math.cos((k / 20) * Math.PI * 2), lz + rz * Math.sin((k / 20) * Math.PI * 2)] as [number, number]))} />;
  const back = -D / 2, front = D / 2;
  const r = Math.min(w, h);
  const cls = item.type === "rug" ? "f-rug" : "f-item";
  let mark: React.ReactNode = null;
  switch (item.type) {
    case "bed": {
      const np = W > 1.2 ? 2 : 1, dl = D * 0.64;
      mark = <>
        {rect(-W / 2, back, W / 2, back + 0.08, "f-back")}
        {Array.from({ length: np }, (_, i) => rect(-W / 2 + (W / np) * i + 0.07, back + 0.12, -W / 2 + (W / np) * (i + 1) - 0.07, back + 0.56, "f-pillow", i))}
        {line(-W / 2, front - 0.02 - dl, W / 2, front - 0.02 - dl)}
        {rect(-W / 2, front - 0.53, W / 2, front - 0.11, "f-back")}
      </>;
      break;
    }
    case "sofa": case "outdoor_sofa": case "armchair": {
      const arm = item.type === "armchair" ? 0.07 : item.type === "outdoor_sofa" ? 0.1 : Math.min(0.18, W * 0.12);
      const inner = W - 2 * arm, n = item.type === "armchair" ? 1 : inner > 1.5 ? 3 : inner > 0.9 ? 2 : 1;
      mark = <>
        {rect(-W / 2, back, W / 2, back + 0.2, "f-back")}
        {rect(-W / 2, back, -W / 2 + arm, front, "f-back")}
        {rect(W / 2 - arm, back, W / 2, front, "f-back")}
        {Array.from({ length: n - 1 }, (_, i) => line(-inner / 2 + (inner / n) * (i + 1), back + 0.2, -inner / 2 + (inner / n) * (i + 1), front - 0.04, i))}
      </>;
      break;
    }
    case "tv_unit": mark = rect(-Math.min(W - 0.12, 1.45) / 2, back + 0.1, Math.min(W - 0.12, 1.45) / 2, back + 0.14, "f-dark"); break;
    case "toilet": {
      const rr = Math.min(0.19, W / 2 - 0.01);
      mark = <>{rect(-Math.min(W, 0.42) / 2, back, Math.min(W, 0.42) / 2, back + 0.12, "f-porc")}{ellipse(0, back + 0.12 + rr * 1.42, rr, rr * 1.42, "f-porc")}</>;
      break;
    }
    case "vanity": {
      const n = Number(item.basins ?? 1);
      mark = <>{Array.from({ length: n }, (_, i) => ellipse(-W / 2 + (W / n) * (i + 0.5), 0.03, Math.min(0.19, W / n / 2 - 0.05), Math.min(0.19, W / n / 2 - 0.05), "f-porc", i))}</>;
      break;
    }
    case "basin": mark = ellipse(0, 0.02, W * 0.45, D * 0.42, "f-porc"); break;
    case "sink": case "kitchen_base": case "utility_counter": case "outdoor_sink": case "kitchenette": {
      const sink = item.type === "sink" || item.sink || item.type === "outdoor_sink" || item.type === "kitchenette";
      const sw = item.type === "kitchenette" ? 0.3 : Math.min(item.type === "sink" ? 0.6 : 0.5, W * (item.type === "sink" ? 0.7 : 0.6));
      const sx = item.type === "kitchenette" ? -W / 4 : 0, sd = Math.min(0.42, D * 0.66);
      mark = <>
        {item.type !== "sink" && line(-W / 2, front - 0.03, W / 2, front - 0.03)}
        {sink && rect(sx - sw / 2, 0.02 - sd / 2, sx + sw / 2, 0.02 + sd / 2, "f-porc")}
      </>;
      break;
    }
    case "island": mark = line(-W / 2, -0.13 + (D - 0.32) / 2, W / 2, -0.13 + (D - 0.32) / 2); break;
    case "shower": mark = <><line className="f-line" x1={X0} y1={Y0} x2={X1} y2={Y1} /><line className="f-line" x1={X1} y1={Y0} x2={X0} y2={Y1} /></>; break;
    case "bathtub": mark = <rect className="f-porc" x={X0 + 4} y={Y0 + 4} width={w - 8} height={h - 8} rx={10} />; break;
    case "cooktop": mark = <>{[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([u, v], i) => <circle key={i} className="f-line" cx={cx + u * w * 0.22} cy={cy + v * h * 0.22} r={r * 0.15} />)}</>; break;
    case "fridge": mark = <line className="f-line" x1={X0} y1={Y1} x2={X1} y2={Y0} />; break;
    case "plant": mark = <circle className="f-leaf" cx={cx} cy={cy} r={r * 0.45} />; break;
    case "car": {
      const L = D * 0.97;
      mark = <>
        {rect(-W / 2 + 0.12, -L / 2 + 0.15, W / 2 - 0.12, L / 2 - 1.0, "f-pillow")}
        {line(-W / 2 + 0.12, L / 2 - 1.0, W / 2 - 0.12, L / 2 - 1.0)}
        {[L / 2 - 0.92, -L / 2 + 0.95].flatMap((z, i) => [rect(-W / 2, z - 0.36, -W / 2 + 0.24, z + 0.36, "f-dark", `l${i}`), rect(W / 2 - 0.24, z - 0.36, W / 2, z + 0.36, "f-dark", `r${i}`)])}
      </>;
      break;
    }
    case "bikes": mark = <>{[-W / 4, W / 4].map((x, i) => <g key={i}>{line(x, -0.86, x, 0.86)}{ellipse(x, -0.52, 0.03, 0.34, "f-dark")}{ellipse(x, 0.52, 0.03, 0.34, "f-dark")}{line(x - 0.27, 0.32, x + 0.27, 0.32)}</g>)}</>; break;
    case "stool": mark = <circle className="f-line" cx={cx} cy={cy} r={r * 0.4} />; break;
    case "wardrobe": case "cupboard": {
      const n = Math.max(1, Math.round(W / 0.55));
      mark = <>{line(-W / 2, front - 0.02, W / 2, front - 0.02)}{Array.from({ length: n - 1 }, (_, i) => line(-W / 2 + (W / n) * (i + 1), back + 0.05, -W / 2 + (W / n) * (i + 1), front - 0.02, i))}</>;
      break;
    }
    case "washer_dryer": case "tank": case "grill": mark = <circle className="f-line" cx={cx} cy={cy} r={r * 0.36} />; break;
    case "nightstand": mark = <circle className="f-line" cx={cx} cy={cy} r={r * 0.3} />; break;
    case "desk": mark = rect(-Math.min(W - 0.3, 0.62) / 2, back + 0.13, Math.min(W - 0.3, 0.62) / 2, back + 0.17, "f-dark"); break;
    case "chair": mark = <>{ellipse(0, 0.02, 0.22, 0.21, "f-line")}{rect(-0.23, back + 0.02, 0.23, back + 0.08, "f-back")}</>; break;
    case "bookshelf": mark = line(-W / 2, front - 0.03, W / 2, front - 0.03); break;
  }
  // dining and outdoor tables: their chairs, as in 3D
  let chairs: React.ReactNode = null;
  if (item.type === "dining_table" || item.type === "outdoor_table") {
    const outdoor = item.type === "outdoor_table", off = outdoor ? 0.36 : 0.3, c = outdoor ? 0.26 : 0.22;
    const seats = Number(item.seats ?? 4), ends = seats >= 8 ? 2 : seats % 2 === 1 ? 1 : 0, perSide = Math.max(1, Math.floor((seats - ends) / 2));
    const at: Array<[number, number, number]> = [];
    for (let i = 0; i < perSide; i++) { const x = -W / 2 + (W / perSide) * (i + 0.5); at.push([x, D / 2 + off, 1], [x, -D / 2 - off, -1]); }
    if (ends >= 1) at.push([W / 2 + off, 0, 0]);
    if (ends >= 2) at.push([-W / 2 - off, 0, 0]);
    chairs = at.map(([x, z, side], i) => (
      <g key={i}>
        {rect(x - c, z - c, x + c, z + c, "f-item")}
        {side ? rect(x - c, z + side * (c - 0.05), x + c, z + side * c, "f-back") : rect(x + Math.sign(x) * (c - 0.05), z - c, x + Math.sign(x) * c, z + c, "f-back")}
      </g>
    ));
  }
  return <g>{chairs}<rect className={cls} x={X0} y={Y0} width={w} height={h} rx={item.type === "stool" || item.type === "plant" ? r / 2 : 2} />{mark}</g>;
}

/** A hinged door: its leaf drawn open on the side the spec swings it, with the swing arc
 * (hinge side as in 3D, scene/openingInfo.ts). */
/** Walls round the lot, piers, and gates: swing arcs, sliding gates with their parking zone,
 * and walk-in doors in a gate leaf. Drawn on the ground-floor plan. */
function SiteWallsPlan({ f, design, review }: { f: Frame; design: Design; review: boolean }) {
  const { px, py } = f;
  const { walls, piers, gates } = siteWalls(design);
  const arcs: React.ReactNode[] = [];
  const P = (x: number, y: number) => [px(x), py(y)] as const;
  // the inner face of a wall strip and the direction into the lot
  const inner = (side: Side, b: Box) => ({ south: { line: b[3], dir: [0, 1] }, north: { line: b[1], dir: [0, -1] }, west: { line: b[2], dir: [1, 0] }, east: { line: b[0], dir: [-1, 0] } }[side]);
  const swing = (key: string, side: Side, b: Box, hingeAtStart: boolean, into: boolean, a0: number, a1: number) => {
    const along = side === "south" || side === "north";
    const { line, dir } = inner(side, b);
    const sgn = into ? 1 : -1;
    const [ha, fa] = hingeAtStart ? [a0, a1] : [a1, a0];
    const w = Math.abs(a1 - a0);
    const H = along ? [ha, line] : [line, ha];
    const F = along ? [fa, line] : [line, fa];
    const O = [H[0] + dir[0] * sgn * w, H[1] + dir[1] * sgn * w];
    const [hx, hy] = P(H[0], H[1]), [fx, fy] = P(F[0], F[1]), [ox, oy] = P(O[0], O[1]);
    const cross = (fx - hx) * (oy - hy) - (fy - hy) * (ox - hx);
    const r = w * S;
    arcs.push(
      <g key={key} className="p-gate-swing">
        <line x1={hx} y1={hy} x2={ox} y2={oy} />
        <path d={`M ${fx} ${fy} A ${r} ${r} 0 0 ${cross > 0 ? 1 : 0} ${ox} ${oy}`} />
      </g>,
    );
  };
  gates.forEach((g, i) => {
    const along = g.side === "south" || g.side === "north";
    const [a0, a1] = along ? [g.box[0], g.box[2]] : [g.box[1], g.box[3]];
    if (g.sliding && g.park) {
      const [c0x, c0y] = P((g.box[0] + g.box[2]) / 2, (g.box[1] + g.box[3]) / 2);
      const [c1x, c1y] = P((g.park[0] + g.park[2]) / 2, (g.park[1] + g.park[3]) / 2);
      arcs.push(<line key={`gs${i}`} className="p-gate-slide" x1={c0x} y1={c0y} x2={c1x} y2={c1y} markerEnd="url(#p-arrow)" />);
    }
    if (!g.sliding) swing(`gw${i}`, g.side, g.box, g.hinge !== "end", g.swingIn, a0, a1);
    if (g.wicket) swing(`gk${i}`, g.side, g.box, true, true, g.wicket.a0, g.wicket.a1);
  });
  return (
    <g>
      <defs>
        <marker id="p-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 0 L 10 5 L 0 10 z" className="p-gate-arrowhead" />
        </marker>
      </defs>
      {walls.map((w, i) => <R f={f} key={`sw${i}`} b={w.box} className={w.screened ? "p-site-wall p-site-screen" : "p-site-wall"} />)}
      {piers.map((p, i) => <R f={f} key={`sp${i}`} b={p.box} className="p-pier" />)}
      {gates.map((g, i) => g.park && <R f={f} key={`gp${i}`} b={g.park} className="p-gate-park" />)}
      {gates.map((g, i) => <R f={f} key={`sg${i}`} b={g.box} className="p-gate" />)}
      {arcs}
      {review && [...walls, ...piers, ...gates].filter((x) => x.proposed).map((x, i) => <R f={f} key={`rv${i}`} b={x.box} className="p-review" />)}
    </g>
  );
}

function doorSwing(f: Frame, level: LevelModel, o: Opening3D) {
  const info = openingInfo(level, o);
  const out = info.swing === "out";
  const face = out ? o.line + o.outward * o.thick : o.line;
  const dir = out ? o.outward : -o.outward;
  const hingeA = info.hinge === "a0" ? o.a0 : o.a1, freeA = info.hinge === "a0" ? o.a1 : o.a0;
  const W = o.a1 - o.a0;
  const P = (a: number, c: number): [number, number] => (o.axis === "x" ? [f.px(a), f.py(c)] : [f.px(c), f.py(a)]);
  const [hx, hy] = P(hingeA, face), [ex, ey] = P(hingeA, face + dir * W), [cx2, cy2] = P(freeA, face);
  const cross = (ex - hx) * (cy2 - hy) - (ey - hy) * (cx2 - hx);
  const rad = W * S;
  return (
    <>
      <line className="f-line" x1={hx} y1={hy} x2={ex} y2={ey} style={{ strokeWidth: 1.6 }} />
      <path className="f-line" d={`M ${ex} ${ey} A ${rad} ${rad} 0 0 ${cross > 0 ? 1 : 0} ${cx2} ${cy2}`} style={{ strokeDasharray: "3 2" }} />
    </>
  );
}

/** Room names are 12 px bold (styles.css .p-label): about 0.5 em per character (measured; 0.55 to be safe). */
const NAME = { size: 12, em: 0.55, min: 9, pad: 8 };

/**
 * A room name that fits its room: on one line if it can, else broken in two where the longer
 * line is shortest (never before a "·"), and only then made smaller. Translations run longer
 * than English (Kriolu "Kasa di banhu prinsipal" for "Main bath").
 */
function fitName(text: string, roomWidth: number): { lines: string[]; size?: number; line: number } {
  const room = roomWidth - NAME.pad;
  const width = (s: string) => s.length * NAME.size * NAME.em;
  if (width(text) <= room) return { lines: [text], line: NAME.size + 1 };
  const words = text.split(/ (?!·)/);
  let lines = [text];
  for (let i = 1, best = Infinity; i < words.length; i++) {
    const pair = [words.slice(0, i).join(" "), words.slice(i).join(" ")];
    const longest = Math.max(...pair.map((l) => l.length));
    if (longest < best) [best, lines] = [longest, pair];
  }
  const longest = Math.max(...lines.map(width));
  const size = longest > room ? Math.max(NAME.min, Math.floor((NAME.size * room) / longest)) : undefined;
  return { lines, size, line: (size ?? NAME.size) + 1 };
}

interface DrawingProps {
  design: Design;
  level: LevelModel;
  review: boolean;
  furniture: boolean;
  /** Room names, sizes and the street / garden captions; off for small previews. */
  labels?: boolean;
  label: string; // accessible name of the drawing
  className?: string;
  /** Crop to the lot (no margin for captions), for small previews. */
  crop?: boolean;
  /** Rooms can be picked (clicked, tapped, or Enter on a focused room) to open their card. */
  onRoom?: (id: string) => void;
  /** The picked room, tinted. */
  activeRoom?: string;
}

/** One level's plan as SVG: lot, slab, rooms, furniture, walls and openings. */
export function LevelDrawing({ design, level, review, furniture, labels = true, label, className, crop = false, onRoom, activeRoom }: DrawingProps) {
  const { t, i18n } = useTranslation();
  const metres = (m: number) => formatNumber(m, i18n.language, 2);
  const f = frame(design);
  const { px, py, LX, LY, LW, LD, W, H } = f;
  const rampChannel = design.rampChannel;
  const outdoor = level.level.outdoor ?? [];
  const labelled = level.rooms.filter((r) => r.box || r.region);
  const balconies = Object.values((level.level.balconies ?? {}) as Record<string, unknown>).map(xyBox).filter((b): b is Box => !!b);
  const stairRoom = level.rooms.find((r) => r.kind === "stair");
  const stairLevels = design.house.levels.filter((l) => l.stairs?.length && typeof l.level === "number").map((l) => l.level as number);
  const topStair = level.level.level === Math.max(...stairLevels);
  // a sloping roof of the floor below, seen from this level's terraces, with fall lines
  const slopes = slopedParts(level.level);
  const slope = slopes.find((sp) => !sp.listed); // the single `sloped_part`, drawn as before
  const slopeLines: number[] = [];
  if (slope) for (let a = 0.6; a < (slope.fallsTo === "north" || slope.fallsTo === "south" ? slope.box[2] - slope.box[0] : slope.box[3] - slope.box[1]); a += 0.6) slopeLines.push(a);
  // planters the spec places with a box, and slat screens and gates
  const planters = outdoor.filter((o) => (o as { type?: string }).type === "planter" && Array.isArray((o as { box?: Box }).box)).map((o) => (o as { box?: Box }).box!);
  const screens = levelScreens(level.level);
  const active = activeRoom ? roomShape(design, level, activeRoom) : undefined;
  // pick targets: the "remainder" zones first, so the rooms drawn inside them sit on top
  const targets = onRoom ? level.rooms.filter(pickable).sort((a, b) => Number(!!a.box) - Number(!!b.box)) : [];
  const pickKey = (id: string) => (e: React.KeyboardEvent) => {
    if (e.key !== "Enter" && e.key !== " ") return;
    e.preventDefault();
    onRoom?.(id);
  };
  return (
    <svg className={className} viewBox={crop ? `${M - 6} ${M - 6} ${LW * S + 12} ${LD * S + 12}` : `0 0 ${W} ${H}`} role="img" aria-label={label}>
      <rect className="p-lot" x={px(LX)} y={py(LY + LD)} width={LW * S} height={LD * S} />
      {level.elev <= 0.9 && rampChannel && <R f={f} b={rampChannel} className="p-ramp" />}
      {level.key === "0" && design.parking.map((b, i) => <R f={f} key={`pk${i}`} b={b} className="p-drive" />)}
      {level.slab.map((b, i) => <R f={f} key={`s${i}`} b={b} className="p-slab" />)}
      {outdoor.filter((o) => o.from && o.to).map((o) => (
        <R f={f} key={o.id} b={[o.from![0], o.from![1], o.to![0], o.to![1]]} className={/garden|planter/.test(o.id) ? "p-garden" : "p-outdoor"} />
      ))}
      {outdoor.flatMap((o) => (o.from && o.to ? (o.guard_edges ?? []).map((side) => {
        const [x0, y0] = o.from!, [x1, y1] = o.to!;
        const [ax, ay, bx, by] = side === "east" ? [x1, y0, x1, y1] : side === "west" ? [x0, y0, x0, y1] : side === "north" ? [x0, y1, x1, y1] : [x0, y0, x1, y0];
        return <line key={`og-${o.id}-${side}`} className="p-guard" x1={px(ax)} y1={py(ay)} x2={px(bx)} y2={py(by)} />;
      }) : []))}
      {balconies.map((b, i) => <R f={f} key={`b${i}`} b={b} className="p-balcony" />)}
      {levelOverhangs(level.level).map((b, i) => <R f={f} key={`oh${i}`} b={b} className="p-slope" />)}
      {slope && <R f={f} b={slope.box} className="p-slope" />}
      {slopes.filter((sp) => sp.listed).map((sp, i) => <SlopePlan key={`ls${i}`} f={f} slope={sp} labels={labels} />)}
      {slope && slopeLines.map((a, i) => (slope.fallsTo === "north" || slope.fallsTo === "south"
        ? <line key={`sl${i}`} className="p-slope-line" x1={px(slope.box[0] + a)} x2={px(slope.box[0] + a)} y1={py(slope.box[1])} y2={py(slope.box[3])} />
        : <line key={`sl${i}`} className="p-slope-line" x1={px(slope.box[0])} x2={px(slope.box[2])} y1={py(slope.box[1] + a)} y2={py(slope.box[1] + a)} />))}
      {labelled.map((r) => r.box && <R f={f} key={r.id} b={r.box} className={r.outdoor ? "p-outdoor" : r.kind === "void" ? "p-void" : "p-room"} />)}
      {active?.boxes.map((b, i) => <R f={f} key={`pk${i}`} b={b} className="p-picked" />)}
      {stairRoom?.box && design.stairSpec?.open && (
        <StairTreads f={f} box={stairRoom.box} spec={design.stairSpec} down={topStair} label={t(topStair ? "plan.down" : "plan.up")} />
      )}
      {(level.level.stairs ?? []).map((s, i) => {
        // outdoor stairs with their own box (the guest stair, the roof stair), climbing from this level
        const box = xyBox(s.box), rises = val<StairSpec["rises"]>(s.rises as never);
        if (!box || !rises) return null;
        const spec: StairSpec = { id: String(s.id ?? `stair_${i}`), open: true, tread: val<number>(s.tread as never) ?? 0.28, rises };
        return <StairTreads key={`os${i}`} f={f} box={box} spec={spec} down={false} label={t("plan.up")} />;
      })}
      {[...specFixtureItems(level.level), ...(furniture ? stagingItems(design, level.level) : [])]
        .sort((a, b) => (a.type === "rug" ? -1 : 0) - (b.type === "rug" ? -1 : 0))
        .map((item, i) => <FurnitureSymbol f={f} key={`f${i}`} item={item} />)}
      {planters.map((b, i) => <R f={f} key={`pl${i}`} b={b} className="p-garden" />)}
      {level.plan.map((b, i) => <R f={f} key={`w${i}`} b={b} className="p-wall" />)}
      {screens.map((sc, i) => sc.axis === "x"
        ? <line key={`sc${i}`} className={sc.kind === "slats" ? "p-screen" : "p-stone"} x1={px(sc.a0)} x2={px(sc.a1)} y1={py(sc.line)} y2={py(sc.line)} />
        : <line key={`sc${i}`} className={sc.kind === "slats" ? "p-screen" : "p-stone"} x1={px(sc.line)} x2={px(sc.line)} y1={py(sc.a0)} y2={py(sc.a1)} />)}
      {level.openings.map((o, i) => <g key={`o${i}`}>{o.kind === "door" ? doorSwing(f, level, o) : openingLine(f, o)}</g>)}
      {level.key === "0" && <SiteWallsPlan f={f} design={design} review={review} />}
      {level.guards.map((gl, i) => gl.axis === "x"
        ? <line key={`g${i}`} className="p-guard" x1={px(gl.a0)} x2={px(gl.a1)} y1={py(gl.line)} y2={py(gl.line)} />
        : <line key={`g${i}`} className="p-guard" x1={px(gl.line)} x2={px(gl.line)} y1={py(gl.a0)} y2={py(gl.a1)} />)}
      {review && labelled.filter((r) => r.proposed && r.box).map((r) => <R f={f} key={`rv${r.id}`} b={r.box!} className="p-review" />)}
      {review && level.openings.filter((o) => o.proposed).map((o, i) => <g key={`ro${i}`} className="p-review-line">{openingLine(f, o)}</g>)}
      {labels && slope && (
        <text className="p-balcony-label" x={px((slope.box[0] + slope.box[2]) / 2)} y={py((slope.box[1] + slope.box[3]) / 2) + 4} textAnchor="middle">{t("rooms.sloped_roof")}</text>
      )}
      {labels && balconies.map((b, i) => (
        <text key={`bl${i}`} className="p-balcony-label" x={px((b[0] + b[2]) / 2)} y={py((b[1] + b[3]) / 2) + 4} textAnchor="middle">{t("plan.balcony")}</text>
      ))}
      {labels && labelled.map((r) => {
        const b = (r.box ?? r.region)!;
        const cx = px(r.labelAt?.[0] ?? (b[0] + b[2]) / 2), cy = py(r.labelAt?.[1] ?? (b[1] + b[3]) / 2);
        const wide = (b[2] - b[0]) * S > 70;
        const name = fitName(t(`rooms.${r.id}`), (b[2] - b[0]) * S);
        const lift = ((name.lines.length - 1) * name.line) / 2; // keeps a two-line name centred
        return (
          <g key={`l${r.id}`} className="p-label">
            <text x={cx} y={cy - (r.box && wide ? 4 : -4) - lift} textAnchor="middle" style={name.size ? { fontSize: name.size } : undefined}>
              {name.lines.map((line, i) => <tspan key={i} x={cx} dy={i ? name.line : 0}>{line}</tspan>)}
            </text>
            {r.box && wide && (
              <text className="p-dim" x={cx} y={cy + 11 + lift} textAnchor="middle">
                {t("plan.size", { width: metres(b[2] - b[0]), depth: metres(b[3] - b[1]) })}
              </text>
            )}
          </g>
        );
      })}
      {labels && <text className="p-street" x={W / 2} y={H - 8} textAnchor="middle">{t("plan.street")}</text>}
      {labels && <text className="p-street" x={W / 2} y={20} textAnchor="middle">{t("plan.garden")}</text>}
      {targets.map((r) => {
        const b = (r.box ?? r.region)!;
        return (
          <rect
            key={`hit${r.id}`} className="p-hit" x={px(b[0])} y={py(b[3])} width={(b[2] - b[0]) * S} height={(b[3] - b[1]) * S}
            role="button" tabIndex={0} aria-label={t(`rooms.${r.id}`)} aria-pressed={r.id === activeRoom}
            onClick={() => onRoom?.(r.id)} onKeyDown={pickKey(r.id)}
          />
        );
      })}
    </svg>
  );
}

interface PlanProps {
  levelKey: string;
  levelName: string;
  review: boolean;
  furniture: boolean;
  onRoom?: (id: string) => void;
  activeRoom?: string;
}

export function PlanView({ levelKey, levelName, review, furniture, onRoom, activeRoom }: PlanProps) {
  const { t } = useTranslation();
  const design = useDesign();
  const model = houseModel(design);
  if (levelKey === "roof") return <RoofPlan review={review} levelName={levelName} />;
  const level: LevelModel = model.levels.find((l) => l.key === levelKey) ?? model.levels.find((l) => l.key === "0") ?? model.levels[0];
  return (
    <div className="plan-wrap">
      <LevelDrawing
        design={design} level={level} review={review} furniture={furniture} label={t("plan.aria", { level: levelName })}
        onRoom={onRoom} activeRoom={activeRoom}
      />
      <ul className="plan-legend">
        <li><i className="sw sw-wall" />{t("plan.legend.wall")}</li>
        <li><i className="sw sw-glass" />{t("plan.legend.glass")}</li>
        <li><i className="sw sw-door" />{t("plan.legend.door")}</li>
        <li><i className="sw sw-entry" />{t("plan.legend.entry")}</li>
        <li><i className="sw sw-outdoor" />{t("plan.legend.outdoor")}</li>
        {level.key === "0" && siteWalls(design).walls.length > 0 && <li><i className="sw sw-site-wall" />{t("plan.legend.siteWall")}</li>}
        {level.key === "0" && siteWalls(design).gates.length > 0 && <li><i className="sw sw-gate" />{t("plan.legend.gate")}</li>}
        {review && <li><i className="sw sw-review" />{t("plan.legend.proposed")}</li>}
      </ul>
      {onRoom && <p className="plan-note">{t("plan.tapHint")}</p>}
      <p className="plan-note">{t("plan.note")}</p>
    </div>
  );
}
