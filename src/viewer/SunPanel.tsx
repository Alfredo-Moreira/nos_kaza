// The sun over Praia: a month and a time of day (any hour: after dark the moon is up and the
// lights are on in the 3D model) that place the model's sun (geometry/sun.ts), with where
// the sun is in plain words, and two shortcuts, day and night. While true north is
// only proposed in the spec, a note says the directions may still change.
import { useTranslation } from "react-i18next";
import { clock, compass, daylight, sunAt } from "../geometry/sun";
import { languageInfo } from "../i18n";
import { formatNumber } from "../i18n/labels";
import type { SunSetting } from "../scene/HouseScene";

interface Props {
  sun: SunSetting;
  onChange: (sun: SunSetting) => void;
  /** True north is settled in the spec. */
  northSettled: boolean;
  onClose: () => void;
}

const MONTHS = Array.from({ length: 12 }, (_, i) => i + 1);
const clamp = (m: number, { from, to }: { from: number; to: number }) => Math.min(to, Math.max(from, m));

/** The slider's range: the whole day, in 10-minute steps. */
const DAY = { from: 0, to: 24 * 60 - 10 };
/** The shortcuts: an afternoon with light deep in the rooms (the model's usual time), and a night. */
const DAYTIME = 16 * 60 + 30, NIGHT = 21 * 60;

/** A month and a time of day, kept on the clock. */
export const sunSetting = (month: number, minutes: number): SunSetting => ({ month, minutes: clamp(minutes, DAY) });

export function SunPanel({ sun, onChange, northSettled, onClose }: Props) {
  const { t, i18n } = useTranslation();
  const lng = i18n.language;
  // sunrise and sunset as calendars give them: the top of the sun's disc, with refraction
  const day = daylight(sun.month, -0.83, 1);
  const where = sunAt(sun.month, sun.minutes);
  const monthName = new Intl.DateTimeFormat(languageInfo(lng).intl, { month: "long", timeZone: "UTC" });
  const time = clock(sun.minutes);
  return (
    <section className="stage-sheet sun-panel" aria-labelledby="sun-title">
      <div className="stage-sheet-head">
        <h2 id="sun-title">{t("sun.title")}</h2>
        <button type="button" className="stage-sheet-close" onClick={onClose} aria-label={t("ui.close")} />
      </div>
      <div className="sun-row">
        <label className="sun-month">
          <span>{t("sun.month")}</span>
          <select value={sun.month} onChange={(e) => onChange(sunSetting(Number(e.target.value), sun.minutes))}>
            {MONTHS.map((m) => <option key={m} value={m}>{monthName.format(Date.UTC(2026, m - 1, 15))}</option>)}
          </select>
        </label>
        <label className="sun-time">
          <span>{t("sun.time")} <output>{time}</output></span>
          <input
            type="range" min={DAY.from} max={DAY.to} step={10} value={sun.minutes} aria-valuetext={time}
            onChange={(e) => onChange({ month: sun.month, minutes: Number(e.target.value) })}
          />
        </label>
      </div>
      <div className="seg sun-presets">
        <button type="button" aria-pressed={sun.minutes === DAYTIME} onClick={() => onChange({ month: sun.month, minutes: DAYTIME })}>{t("sun.daytime")}</button>
        <button type="button" aria-pressed={sun.minutes === NIGHT} onClick={() => onChange({ month: sun.month, minutes: NIGHT })}>{t("sun.night")}</button>
      </div>
      <p className="sun-where">
        {where.altitude > -0.83
          ? t("sun.where", { dir: t(`sun.dir.${compass(where.azimuth)}`), alt: formatNumber(Math.round(where.altitude), lng, 0) })
          : t("sun.down")}
      </p>
      <p className="sun-day">{t("sun.day", { rise: clock(day.from), set: clock(day.to) })}</p>
      {!northSettled && <p className="sun-note">{t("sun.northNote")}</p>}
    </section>
  );
}
