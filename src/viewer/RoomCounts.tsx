// How many bedrooms, full bathrooms, half baths and parking spaces the chosen floor has, and
// its other rooms by name (living spaces, offices, laundry, storage...); for the whole house, the totals and
// then floor by floor. Counts and names come from room ids (export_spec.py, see
// docs/designs/README.md "Room ids") through index.json, the same numbers as the landing cards.
// A card over the 3D model, or a sheet above the plan; it folds away to show the house.
import { Trans, useTranslation } from "react-i18next";
import { findEntry } from "../spec/designs";
import type { DesignCounts, RoomTally } from "../spec/types";

type Floor = DesignCounts["floors"][number];

const KINDS = ["bedrooms", "bathrooms", "toilets", "parking"] as const;
const hasCounts = (tally: RoomTally) => KINDS.some((k) => tally[k] > 0);
const hasAnything = (floor: Floor) => hasCounts(floor) || floor.other_rooms.length > 0;

/** The kinds this floor (or house) has; a kind it has none of is left out. */
export function Tally({ tally, className }: { tally: RoomTally; className: string }) {
  return (
    <ul className={className}>
      {KINDS.filter((k) => tally[k] > 0).map((k) => (
        <li key={k}>
          <Trans i18nKey={`counts.${k}`} count={tally[k]} components={{ n: <span className="rooms-n" /> }} />
        </li>
      ))}
    </ul>
  );
}

/** The floor's other rooms by name; "Also:" only when counts come before them. */
export function OtherRooms({ floor }: { floor: Floor }) {
  const { t } = useTranslation();
  if (floor.other_rooms.length === 0) return null;
  return (
    <p className="rooms-other">
      {hasCounts(floor) && <span className="rooms-also">{t("counts.also")} </span>}
      {floor.other_rooms.map((id) => t(`rooms.${id}`)).join(", ")}
    </p>
  );
}

interface Props {
  designId: string;
  /** "all" for the whole house, else a level key. */
  selected: string;
  /** The viewer's level keys, in the order of its floor buttons. */
  keys: string[];
  label: (key: string) => string;
  className: string;
}

export function RoomCounts({ designId, selected, keys, label, className }: Props) {
  const { t } = useTranslation();
  const counts = findEntry(designId)?.counts;
  if (!counts) return null;
  const whole = selected === "all";
  const floor = whole ? undefined : counts.floors.find((f) => f.level === selected);
  const floors = whole
    ? keys.flatMap((k) => counts.floors.filter((f) => f.level === k && hasAnything(f)))
    : [];
  return (
    <details className={`rooms ${className}`} open>
      <summary>{t(whole ? "counts.wholeHouse" : "counts.thisFloor")}</summary>
      {whole && <Tally tally={counts} className="rooms-total" />}
      {floor && hasCounts(floor) && <Tally tally={floor} className="rooms-total" />}
      {floor && <OtherRooms floor={floor} />}
      {!whole && !(floor && hasAnything(floor)) && <p className="rooms-none">{t("counts.none")}</p>}
      {floors.length > 0 && (
        <ul className="rooms-floors">
          {floors.map((f) => (
            <li key={f.level}>
              <span className="rooms-floor">{label(f.level)}</span>
              {hasCounts(f) && <Tally tally={f} className="rooms-line" />}
              <OtherRooms floor={f} />
            </li>
          ))}
        </ul>
      )}
    </details>
  );
}
