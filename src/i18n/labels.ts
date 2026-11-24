// Translated names that depend on the design. A level's label is, in order:
// `designs.<design id>.levels.<key>` (a label for that exact design and level), then
// `levelNames.<name>` for the floor's name in the overview's floors list ("ground", "main",
// "upper", "roof"), then a generic "Level <key>".
import type { TFunction } from "i18next";
import type { Design } from "../spec/design";
import type { DesignMeta } from "../spec/types";
import { languageInfo } from "./index";

export function levelLabel(t: TFunction, design: Pick<Design, "id" | "levelNames">, key: string): string {
  const name = design.levelNames[key];
  const keys = [`designs.${design.id}.levels.${key}`, ...(name ? [`levelNames.${name}`] : []), "ui.level"];
  return t(keys, { level: key });
}

/** A design's name from its spec, or a translated placeholder while it has none. */
export function designName(t: TFunction, meta: Pick<DesignMeta, "id" | "name">): string {
  return meta.name ?? t("landing.untitled", { id: meta.id });
}

/**
 * A design's one-line summary in the current language. The spec's English is the source;
 * a translation (`designs.<id>.summary`) is shown only while its `summarySource` is still
 * that exact English, so a summary changed in the spec shows in English (never an outdated
 * translation) until it is translated again. English itself has no summary keys.
 */
export function designSummary(t: TFunction, meta: Pick<DesignMeta, "id" | "summary">): string | null {
  if (!meta.summary) return null;
  const key = `designs.${meta.id}`;
  const source = t(`${key}.summarySource`, { defaultValue: "" });
  return source === meta.summary ? t(`${key}.summary`, { defaultValue: meta.summary }) : meta.summary;
}

const formats = new Map<string, Intl.NumberFormat>();

/** A number written the way the language writes it (3.45 in English, 3,45 in Kriolu). */
export function formatNumber(value: number, lng: string, fractionDigits?: number): string {
  const key = `${lng}|${fractionDigits ?? ""}`;
  let format = formats.get(key);
  if (!format) {
    const digits = fractionDigits === undefined ? {} : { minimumFractionDigits: fractionDigits, maximumFractionDigits: fractionDigits };
    format = new Intl.NumberFormat(languageInfo(lng).intl, digits);
    formats.set(key, format);
  }
  return format.format(value);
}
