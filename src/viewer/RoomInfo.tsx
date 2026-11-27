// The card for a tapped room: its name and floor, its size and floor area, what the spec
// says it is (the room's own description, in the spec's English), which way it looks, and
// whether its size and place are decided or still proposed.
import { useTranslation } from "react-i18next";
import { houseModel } from "../geometry/levelModel";
import { roomShape } from "../geometry/roomShape";
import { languageInfo } from "../i18n";
import { formatNumber } from "../i18n/labels";
import type { Design } from "../spec/design";
import { val } from "../spec/read";

interface Props {
  design: Design;
  levelKey: string;
  roomId: string;
  levelName: string;
  onClose: () => void;
}

/** The words of a description, to tell whether it says more than the room's name. */
const words = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();

export function RoomInfo({ design, levelKey, roomId, levelName, onClose }: Props) {
  const { t, i18n } = useTranslation();
  const level = houseModel(design).levels.find((l) => l.key === levelKey);
  const room = level?.rooms.find((r) => r.id === roomId);
  const spec = level?.level.rooms?.find((r) => r.id === roomId);
  if (!level || !room || !spec) return null;
  const shape = roomShape(design, level, roomId);
  const lng = i18n.language;
  const name = t(`rooms.${roomId}`);
  const description = typeof spec.name === "string" && words(spec.name) !== words(i18n.getFixedT("en")(`rooms.${roomId}`)) ? spec.name : undefined;
  const faces = ([] as string[]).concat(val(spec.faces as never) ?? []).filter((p) => i18n.exists(`roomInfo.place.${p}`));
  const places = new Intl.ListFormat(languageInfo(lng).intl, { type: "conjunction" }).format(faces.map((p) => t(`roomInfo.place.${p}`)));
  const box = room.box;
  return (
    <section className="stage-sheet room-info" aria-labelledby="room-info-title" aria-live="polite">
      <div className="stage-sheet-head">
        <h2 id="room-info-title">{name}</h2>
        <button type="button" className="stage-sheet-close" onClick={onClose} aria-label={t("ui.close")} />
      </div>
      <p className="room-info-floor">{levelName}</p>
      {shape && (
        <p className="room-info-size">
          {box && <span>{t("roomInfo.size", { width: formatNumber(box[2] - box[0], lng, 2), depth: formatNumber(box[3] - box[1], lng, 2) })}</span>}
          <span>
            {shape.exact
              ? t("roomInfo.area", { area: formatNumber(shape.area, lng, 1) })
              : t("roomInfo.areaAbout", { area: formatNumber(Math.round(shape.area), lng, 0) })}
          </span>
        </p>
      )}
      {/* The spec's own words (docs/designs), in English like the design summaries */}
      {description && <p className="room-info-about" lang="en">{description}</p>}
      {faces.length > 0 && <p className="room-info-faces">{t("roomInfo.faces", { places })}</p>}
      <p className={`room-info-status${room.proposed ? " room-info-status--proposed" : ""}`}>
        {t(room.proposed ? "roomInfo.proposed" : "roomInfo.settled")}
      </p>
    </section>
  );
}
