// Translated names that depend on the design. A level's label is, in order:
// `designs.<design id>.levels.<key>` (a label for that exact design and level), then
// `levelNames.<name>` for the floor's name in the overview's floors list ("ground", "main",
// "upper", "roof"), then a generic "Level <key>".
import type { TFunction } from "i18next";
import type { Design } from "../spec/design";
import type { DesignMeta } from "../spec/types";

export function levelLabel(t: TFunction, design: Pick<Design, "id" | "levelNames">, key: string): string {
  const name = design.levelNames[key];
  const keys = [`designs.${design.id}.levels.${key}`, ...(name ? [`levelNames.${name}`] : []), "ui.level"];
  return t(keys, { level: key });
}

/** A design's name from its spec, or a translated placeholder while it has none. */
export function designName(t: TFunction, meta: Pick<DesignMeta, "id" | "name">): string {
  return meta.name ?? t("landing.untitled", { id: meta.id });
}
