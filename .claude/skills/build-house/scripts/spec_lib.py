"""Shared loading helpers for the Nôs Kaza house designs (docs/designs/<id>/)."""
import re
from pathlib import Path

import yaml

YAML_BLOCK = re.compile(r"```yaml\n(.*?)```", re.S)
DESIGNS_DIR = Path("docs") / "designs"
DESIGN_ID = re.compile(r"^[a-z0-9][a-z0-9-]*$")
# draft: index only, no geometry. plan: geometry exported, the site shows 2D plans only.
# ready: everything (3D and 2D).
STAGES = ("draft", "plan", "ready")
# Who a design is for: the whole family (the parents' lot) or the two brothers on their own plot.
GROUPS = ("family", "brothers")
EXPORTED_STAGES = ("plan", "ready")
# Render order of levels; "roof" sorts last.
LEVEL_ORDER = {"roof": 99}
# Room ids the site counts (docs/designs/README.md, "Room ids").
BEDROOM = re.compile(r"^(.*_)?bedroom(_\d+)?$")
BATHROOM = re.compile(r"(^|_)bath($|_)")
TOILET = re.compile(r"(^|_)wc($|_)")
PARKING = re.compile(r"^parking(_\d+)?$")  # one bay each
# Rooms the viewer does not name beside the counts: passages, closets, technical rooms,
# parking bays (counted instead) and plan markers. Every other room is named: living spaces
# first, storage last.
UNLISTED = re.compile(
    r"(^|_)(hall|foyer|entry|stair|aisle|walkway|landing|closet|linen|pump_room|battery_room|cistern"
    r"|parking|open_to_below|vault|sloped_roof)($|_)"
)
LIVING = re.compile(r"(^|_)(living|kitchen|dining)($|_)")
STORAGE = re.compile(r"(^|_)(storage|store|bikes)($|_)")


def _natural(text):
    return [int(part) if part.isdigit() else part for part in re.split(r"(\d+)", text)]


def designs_root(root):
    return Path(root) / DESIGNS_DIR


def design_ids(root):
    """Every design folder under docs/designs/, in natural order (design-2 before design-10).
    Folders starting with "_" or "." are not designs."""
    base = designs_root(root)
    if not base.is_dir():
        return []
    ids = [p.name for p in base.iterdir() if p.is_dir() and not p.name.startswith(("_", "."))]
    return sorted(ids, key=_natural)


def design_dir(root, design_id):
    return designs_root(root) / design_id


def spec_files(design_path):
    """Return the overview plus every floor file of one design, skipping templates."""
    design_path = Path(design_path)
    floors_dir = design_path / "floors"
    floors = sorted(p for p in floors_dir.glob("*.md") if not p.name.startswith("_")) if floors_dir.is_dir() else []
    return [design_path / "00-overview.md", *floors]


def load_block(path):
    """Parse the first yaml block in a spec markdown file."""
    path = Path(path)
    if not path.exists():
        raise ValueError(f"{path.name}: file is missing")
    match = YAML_BLOCK.search(path.read_text())
    if not match:
        raise ValueError(f"{path.name}: no ```yaml block found")
    try:
        data = yaml.safe_load(match.group(1))
    except yaml.YAMLError as exc:
        raise ValueError(f"{path.name}: yaml does not parse: {exc}") from exc
    if data is None:
        return {}
    if not isinstance(data, dict):
        raise ValueError(f"{path.name}: yaml block is not a mapping")
    return data


def level_key(data):
    level = data.get("level")
    if isinstance(level, int) and not isinstance(level, bool):
        return level
    return LEVEL_ORDER.get(level, -99) if isinstance(level, str) else -99


def value(field):
    """Spec fields are usually {value, status}; plain values pass through."""
    return field.get("value") if isinstance(field, dict) and "value" in field else field


def design_meta(design_id, overview):
    """The overview's `design` block as plain values. A design without one is a draft."""
    block = (overview or {}).get("design")
    block = block if isinstance(block, dict) else {}
    stage = value(block.get("stage"))
    name, summary = value(block.get("name")), value(block.get("summary"))
    group = value(block.get("group"))
    return {
        "id": design_id,
        "name": name if isinstance(name, str) and name.strip() else None,
        "summary": summary if isinstance(summary, str) and summary.strip() else None,
        "stage": stage if stage in STAGES else "draft",
        "group": group if group in GROUPS else "family",
    }


def _pair(field):
    v = value(field)
    if isinstance(v, (list, tuple)) and len(v) == 2 and all(isinstance(n, (int, float)) for n in v):
        return float(v[0]), float(v[1])
    return None


def lot_box(overview):
    """The lot as (x0, y0, x1, y1) in house coordinates, from site.lot_size and site.lot_origin.
    Without a lot_origin, the lot starts at the street line, front_strip in front of the house."""
    site = (overview or {}).get("site") or {}
    size = _pair(site.get("lot_size"))
    if not size:
        return None
    origin = _pair(site.get("lot_origin"))
    if origin is None:
        strip = value(site.get("front_strip"))
        origin = (0.0, -float(strip) if isinstance(strip, (int, float)) else 0.0)
    return (round(origin[0], 3), round(origin[1], 3), round(origin[0] + size[0], 3), round(origin[1] + size[1], 3))


def stair_box(levels):
    """The shared stair's interior box, from whichever level defines `box_interior`."""
    for data in levels:
        for stair in data.get("stairs") or []:
            box = value(stair.get("box_interior")) if isinstance(stair, dict) else None
            if isinstance(box, dict) and _pair(box.get("x")) and _pair(box.get("y")):
                (x0, x1), (y0, y1) = _pair(box["x"]), _pair(box["y"])
                return (x0, y0, x1, y1)
    return None


def room_box(room):
    """Axis-aligned interior box (x0, y0, x1, y1) of a room, or None for zones without one."""
    origin, size = _pair(room.get("origin")), _pair(room.get("size"))
    if not origin or not size:
        return None
    x, y = origin
    w, h = size
    return (round(x, 3), round(y, 3), round(x + w, 3), round(y + h, 3))


def floor_names(overview):
    """Level -> name from the overview's `floors` list (e.g. {0: "ground", 2: "roof"})."""
    names = {}
    for entry in (overview or {}).get("floors") or []:
        if isinstance(entry, dict) and "level" in entry and isinstance(entry.get("name"), str):
            names[entry["level"]] = entry["name"]
    return names


def room_ids(data):
    return [r["id"] for r in (data.get("rooms") or []) if isinstance(r, dict) and isinstance(r.get("id"), str)]


def tally(ids, cars=0):
    """Bedrooms, full bathrooms, half baths (separate WCs) and parking spaces among some room
    ids, plus `cars` parked outside the rooms (the overview's parking block)."""
    return {
        "bedrooms": sum(1 for i in ids if BEDROOM.match(i)),
        "bathrooms": sum(1 for i in ids if BATHROOM.search(i)),
        "toilets": sum(1 for i in ids if TOILET.search(i) and not BATHROOM.search(i)),
        "parking": sum(1 for i in ids if PARKING.match(i)) + cars,
    }


def other_rooms(ids):
    """The rooms worth naming beside the counts (not counted, not UNLISTED), each id once:
    living spaces first, storage last, otherwise in spec order."""
    counted = lambda i: BEDROOM.match(i) or BATHROOM.search(i) or TOILET.search(i)
    named = dict.fromkeys(i for i in ids if not counted(i) and not UNLISTED.search(i))
    return sorted(named, key=lambda i: 0 if LIVING.search(i) else 2 if STORAGE.search(i) else 1)


def tour_rooms(ids):
    """The rooms the viewer's guided tour stops at on a floor: bedrooms, full bathrooms and the
    other named rooms, but not half baths or storage. Each id once, living spaces first."""
    keep = lambda i: BEDROOM.match(i) or BATHROOM.search(i) or (
        not TOILET.search(i) and not UNLISTED.search(i) and not STORAGE.search(i))
    return sorted(dict.fromkeys(i for i in ids if keep(i)), key=lambda i: not LIVING.search(i))


def parked_cars(overview):
    """Cars the overview's `parking` block holds on the lot (a carport or garage not drawn as
    `parking_<n>` rooms), and the level key they're on: ("0", 2). `parking.level` is a floor
    name from the floors list (or a level number; ground level when it names neither). Cars on
    the street are not counted. None when there are no cars, or their number is still open."""
    parking = (overview or {}).get("parking")
    if not isinstance(parking, dict):
        return None
    field = parking.get("cars")
    cars = value(field)
    if not isinstance(cars, int) or isinstance(cars, bool) or cars <= 0:
        return None
    if isinstance(field, dict) and field.get("status") == "open":
        return None
    level = value(parking.get("level"))
    if isinstance(level, str):
        level = next((lvl for lvl, name in floor_names(overview).items() if name == level), 0)
    return str(level if isinstance(level, int) and not isinstance(level, bool) else 0), cars


def room_counts(levels, overview=None):
    """Counts for the site, from room ids (see docs/designs/README.md): the whole house for
    the landing page cards, and each floor (bottom to top, keyed like the site's levels:
    "-1", "0", "roof") for the viewer, with the floor's other rooms named and the rooms its
    guided tour stops at.
    `levels` counts the numbered floor files, not a roof (by `level: roof` or by its name in
    the overview's floors list)."""
    names = floor_names(overview)
    car_level, cars = parked_cars(overview) or (None, 0)
    numbered = [d.get("level") for d in levels if isinstance(d.get("level"), int) and not isinstance(d.get("level"), bool)]
    by_floor = {}
    for data in sorted(levels, key=level_key):
        level = data.get("level")
        if isinstance(level, (int, str)) and not isinstance(level, bool):
            by_floor.setdefault(str(level), []).extend(room_ids(data))
    return {
        "levels": sum(1 for level in numbered if names.get(level) != "roof"),
        **tally([i for data in levels for i in room_ids(data)], cars),
        "floors": [
            {"level": key, **tally(ids, cars if key == car_level else 0), "other_rooms": other_rooms(ids), "tour": tour_rooms(ids)}
            for key, ids in by_floor.items()
        ],
    }


def statuses(node, path=""):
    """Yield (path, status) for every {value, status} field in a spec tree."""
    if isinstance(node, dict):
        if "status" in node and isinstance(node["status"], str):
            yield path, node["status"]
        for key, child in node.items():
            if key != "status":
                yield from statuses(child, f"{path}.{key}" if path else str(key))
    elif isinstance(node, list):
        for i, child in enumerate(node):
            label = child.get("id") or child.get("room") if isinstance(child, dict) else None
            yield from statuses(child, f"{path}[{label or i}]")
