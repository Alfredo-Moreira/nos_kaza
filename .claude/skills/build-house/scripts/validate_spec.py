#!/usr/bin/env python3
"""Validate the house designs before they are rendered, one design at a time.

Each folder in docs/designs/ is a design, at one of three stages (its overview's
design.stage): draft (still being described), plan (2D plans only) or ready (2D + 3D).
Its report lists:
Errors: yaml that does not parse, a missing or wrong `design` block, a missing lot,
rooms outside the lot, overlapping rooms, openings on unknown rooms or running past
the end of their wall.
Warnings: wet rooms that do not stack over a wet room on the level below; enclosed rooms
with no door into the rest of the building; staging furniture out of place.
Always prints how many fields are settled / proposed / open.

One design's errors never hide or block another's report. The exit code is 1 when a
`plan` or `ready` design has errors (or the design picked with --design has any). A
draft's errors are reported but do not fail the run: a draft is still being described.

Usage: validate_spec.py [repo_root] [--design <id>]
"""
import argparse
import re
import sys
from collections import Counter
from dataclasses import dataclass, field
from pathlib import Path

from spec_lib import (
    DESIGN_ID,
    EXPORTED_STAGES,
    GROUPS,
    STAGES,
    design_dir,
    design_ids,
    design_meta,
    level_key,
    load_block,
    lot_box,
    room_box,
    spec_files,
    stair_box,
    statuses,
    value,
)

WET = ("bath", "wc", "kitchen", "laundry")
# Open-plan zones inside larger spaces (mirrors UNWALLED in src/geometry/levelModel.ts).
UNWALLED = re.compile(r"^(hall|aisle.*|walkway|bikes|ramp_link|ramp_landing|turning_area|parking_.*|bbq_area|bbq_lounge)$")
EPS = 0.005


@dataclass
class Report:
    """Everything validation learned about one design; export_spec.py reuses it."""
    id: str
    meta: dict
    overview: dict = None
    floors: list = field(default_factory=list)  # (file name, parsed yaml) for every floor file that parses
    errors: list = field(default_factory=list)
    warnings: list = field(default_factory=list)
    counts: Counter = field(default_factory=Counter)
    open_items: list = field(default_factory=list)

    @property
    def ok(self):
        return not self.errors


def overlaps(a, b):
    return a[0] < b[2] - EPS and b[0] < a[2] - EPS and a[1] < b[3] - EPS and b[1] < a[3] - EPS


def wall_length(box, wall):
    return box[2] - box[0] if wall in ("north", "south") else box[3] - box[1]


def check_access(name, data, warnings):
    """Every enclosed room needs a door or opening to another indoor space, not only to outside."""
    rooms = [r for r in data.get("rooms") or [] if isinstance(r, dict) and "id" in r]
    # rooms, the shared stair, and named zones inside open-plan rooms (living, kitchen, dining)
    indoor = {r["id"] for r in rooms} | {"shared_stair", "living", "kitchen", "dining"} | set(data.get("zones") or {})
    doors = (data.get("doors") or {}).get("list", [])
    # a room holding an open stair (`in_room`) is reached by that stair
    stair_rooms = {value(s["in_room"]) for s in data.get("stairs") or [] if isinstance(s, dict) and s.get("in_room")}
    for room in rooms:
        rid = room["id"]
        # open-air rooms (`outdoor: true`: a courtyard, a roof terrace) are reached from outside
        if UNWALLED.match(rid) or room.get("polygon") or room_box(room) is None or rid in stair_rooms or value(room.get("outdoor")) is True:
            continue
        inside = [d for d in doors if (d.get("room") == rid and d.get("to") in indoor) or d.get("to") == rid]
        if not inside:
            warnings.append(f"{name}: room '{rid}' has no door into the rest of the building")


# Staging items that sit on or under other items, so overlaps with them are expected.
ON_TOP = {"rug", "cooktop", "sink", "partition"}
CLEAR = 0.5  # clear strip in front of doors that don't swing (pocket doors, openings)


def region_box(text):
    m = re.search(r"x\s*([\d.]+)\s*-\s*([\d.]+),\s*y\s*([\d.]+)\s*-\s*([\d.]+)", text or "")
    return (float(m[1]), float(m[3]), float(m[2]), float(m[4])) if m else None


def door_zones(data, boxes):
    """Rectangles a door needs kept clear: its swing (or a 0.5 m strip) on each side."""
    zones = []
    for d in (data.get("doors") or {}).get("list", []):
        box = boxes.get(d.get("room"))
        if box is None or "offset" not in d:
            continue
        w = d.get("width", 0.9)
        horiz = d["wall"] in ("north", "south")
        a0 = (box[0] if horiz else box[1]) + d["offset"]
        line = {"north": box[3], "south": box[1], "east": box[2], "west": box[0]}[d["wall"]]
        inward = -1 if d["wall"] in ("north", "east") else 1  # into the door's own room
        swing_in = d.get("type") == "hinged" and d.get("swing") == "in"
        swing_out = d.get("type") == "hinged" and d.get("swing") == "out"
        for side, depth in ((inward, w if swing_in else CLEAR), (-inward, w if swing_out else CLEAR)):
            near, far = (line, line + side * depth) if side > 0 else (line + side * depth, line)
            if side < 0:
                near, far = far, near
            lo, hi = min(near, far), max(near, far)
            # step past the wall thickness on the outward side
            if side == -inward:
                lo, hi = (lo - 0.2, hi - 0.2) if side < 0 else (lo + 0.2, hi + 0.2)
            zones.append(((a0, lo, a0 + w, hi) if horiz else (lo, a0, hi, a0 + w), f"{d['room']}->{d.get('to')}"))
    return zones


def check_staging(path, floor_data, warnings):
    """Staging furniture stays in its room, off other furniture, and out of door swings."""
    if not path.exists():
        return
    staging = load_block(path).get("staging") or {}
    for key, items in staging.items():
        data = floor_data.get(str(key))
        if data is None:
            continue  # outdoor groups are not checked against rooms
        rooms = {r["id"]: r for r in data.get("rooms") or []}
        boxes = {rid: room_box(r) or region_box(value(r.get("polygon"))) for rid, r in rooms.items()}
        walled = {rid: b for rid, b in boxes.items() if b and not rooms[rid].get("polygon")}
        zones = door_zones(data, boxes)
        for i, it in enumerate(items):
            b, room = tuple(it["box"]), it["room"]
            where = f"staging {key} {room}/{it['type']}"
            rb = boxes.get(room)
            if rb is None:
                warnings.append(f"{where}: unknown room")
                continue
            if not (rb[0] - EPS <= b[0] and b[2] <= rb[2] + EPS and rb[1] - EPS <= b[1] and b[3] <= rb[3] + EPS):
                warnings.append(f"{where}: leaves its room")
            if rooms[room].get("polygon"):
                for rid, wb in walled.items():
                    if overlaps(b, wb):
                        warnings.append(f"{where}: overlaps room '{rid}'")
            if it["type"] in ON_TOP:
                continue
            for zone, label in zones:
                if overlaps(b, zone):
                    warnings.append(f"{where}: blocks door {label}")
            for other in items[i + 1:]:
                if other["type"] in ON_TOP or {it["type"], other["type"]} == {"fridge", "kitchen_base"}:
                    continue
                if overlaps(b, tuple(other["box"])):
                    warnings.append(f"{where}: overlaps {other['room']}/{other['type']}")


def check_floor(name, data, errors, lot, stair):
    boxes = {}
    for room in data.get("rooms") or []:
        if not isinstance(room, dict) or "id" not in room:
            errors.append(f"{name}: a room has no id")
            continue
        box = room_box(room)
        if box is None:
            continue
        if lot and not (lot[0] - EPS <= box[0] and box[2] <= lot[2] + EPS and lot[1] - EPS <= box[1] and box[3] <= lot[3] + EPS):
            errors.append(f"{name}: room '{room['id']}' {box} lies outside the lot")
        boxes[room["id"]] = box
    if data.get("stairs") and stair:
        boxes.setdefault("shared_stair", stair)
    # an open stair declared `in_room` stands inside that room on this level, so they may overlap
    open_in = {value(s["in_room"]) for s in data.get("stairs") or [] if isinstance(s, dict) and s.get("in_room")}
    ids = list(boxes)
    for i, a in enumerate(ids):
        for b in ids[i + 1:]:
            if "shared_stair" in (a, b) and ({a, b} - {"shared_stair"}) & open_in:
                continue
            if overlaps(boxes[a], boxes[b]):
                errors.append(f"{name}: rooms '{a}' and '{b}' overlap")
    known = {r.get("id") for r in data.get("rooms") or [] if isinstance(r, dict)}
    if "shared_stair" in boxes:
        known.add("shared_stair")  # a level the stair crosses: an opening may sit on the stair's own walls (its street door)
    for kind in ("doors", "windows"):
        for item in (data.get(kind) or {}).get("list", []):
            room = item.get("room")
            if room not in known:
                errors.append(f"{name}: {kind[:-1]} on unknown room '{room}'")
                continue
            box = boxes.get(room)
            if box is None or "offset" not in item:
                continue  # polygon zones and at_x / at_y openings are placed directly
            width = item.get("width", 0.90)
            if item["offset"] + width > wall_length(box, item["wall"]) + EPS:
                errors.append(f"{name}: {kind[:-1]} on '{room}' {item['wall']} wall runs past the wall end")
    return boxes


def check_site_walls(overview, lot, errors):
    """Gates sit on a lot edge (south = street, north, west, east), within it, and don't overlap."""
    walls = overview.get("site_walls")
    if not isinstance(walls, dict):
        return
    gates = value(walls.get("gates")) or []
    spans = {"south": (lot[0], lot[2]), "north": (lot[0], lot[2]), "west": (lot[1], lot[3]), "east": (lot[1], lot[3])}
    seen = []
    for g in gates:
        if not isinstance(g, dict):
            continue
        gid, side = g.get("id", "gate"), g.get("side")
        if side not in spans:
            errors.append(f"00-overview.md: gate '{gid}' has side '{side}' (use south, north, west or east)")
            continue
        a, b = g.get("from"), g.get("to")
        lo, hi = spans[side]
        if not isinstance(a, (int, float)) or not isinstance(b, (int, float)) or not (lo - EPS <= a < b <= hi + EPS):
            errors.append(f"00-overview.md: gate '{gid}' must run from < to within its lot edge ({lo:.2f} to {hi:.2f})")
            continue
        for other_id, other_side, oa, ob in seen:
            if other_side == side and a < ob - EPS and oa < b - EPS:
                errors.append(f"00-overview.md: gates '{other_id}' and '{gid}' overlap")
        seen.append((gid, side, a, b))
        parks = g.get("parks")
        if parks is not None and not (isinstance(parks, list) and len(parks) == 2 and lo - EPS <= parks[0] < parks[1] <= hi + EPS):
            errors.append(f"00-overview.md: gate '{gid}' parks must be [from, to] within its lot edge")
    for kind in ("piers", "segments"):
        for item in value(walls.get(kind)) or []:
            if not isinstance(item, dict):
                continue
            iid, side = item.get("id", kind[:-1]), item.get("side")
            a, b = item.get("from"), item.get("to")
            if side not in spans or not isinstance(a, (int, float)) or not isinstance(b, (int, float)) or not (spans[side][0] - EPS <= a < b <= spans[side][1] + EPS):
                errors.append(f"00-overview.md: {kind[:-1]} '{iid}' must sit on a lot edge with from < to within it")


def check_design_block(design_id, overview, errors, warnings):
    block = overview.get("design")
    if not isinstance(block, dict):
        errors.append("00-overview.md: no `design` block (id, name, summary, stage); treated as a draft")
        return
    if block.get("id") != design_id:
        errors.append(f"00-overview.md: design.id '{block.get('id')}' does not match the folder name '{design_id}'")
    if value(block.get("stage")) not in STAGES:
        errors.append(f"00-overview.md: design.stage must be one of {', '.join(STAGES)}; treated as a draft")
    group = value(block.get("group"))
    if group is not None and group not in GROUPS:
        errors.append(f"00-overview.md: design.group must be one of {', '.join(GROUPS)} (the landing page's tabs)")
    for key in ("name", "summary"):
        if not value(block.get(key)):
            warnings.append(f"00-overview.md: design.{key} is missing; the landing page cannot show it")


def validate_design(root, design_id):
    """Validate one design folder. Never raises on bad spec content: problems become errors."""
    path = design_dir(root, design_id)
    report = Report(id=design_id, meta=design_meta(design_id, None))
    if not DESIGN_ID.match(design_id):
        report.errors.append(f"folder name '{design_id}' is not a valid design id (lowercase letters, digits, dashes)")
    files = spec_files(path)
    parsed = []
    for file in files:
        try:
            data = load_block(file)
        except ValueError as exc:
            report.errors.append(str(exc))
            continue
        for fld, status in statuses(data):
            report.counts[status] += 1
            if status == "open":
                report.open_items.append(f"{file.name}: {fld}")
        parsed.append((file, data))

    overview = next((d for f, d in parsed if f.name == "00-overview.md"), None)
    if overview is not None:
        report.overview = overview
        report.meta = design_meta(design_id, overview)
        check_design_block(design_id, overview, report.errors, report.warnings)
    lot = lot_box(overview)
    if overview is not None and lot is None:
        report.errors.append("00-overview.md: site.lot_size is missing, so rooms cannot be checked against the lot")
    if overview is not None and lot is not None:
        check_site_walls(overview, lot, report.errors)

    floors = [(f, d) for f, d in parsed if f.name != "00-overview.md"]
    if not floors and len(files) == 1:
        report.errors.append("floors/: no floor files yet")
    report.floors = [(f.name, d) for f, d in floors]
    stair = stair_box([d for _, d in floors])

    seen, checked, floor_data, by_name = {}, [], {}, {}
    for f, data in floors:
        level = data.get("level")
        if level is None:
            report.errors.append(f"{f.name}: no `level`")
            continue
        if level in seen:
            report.errors.append(f"{f.name}: level {level} is also used by {seen[level]}")
        seen[level] = f.name
        if isinstance(level, int) and not isinstance(level, bool):
            checked.append((level_key(data), f.name, check_floor(f.name, data, report.errors, lot, stair)))
            check_access(f.name, data, report.warnings)
            floor_data[str(level)] = data
            by_name[f.name] = data

    checked.sort()
    for (_, below_name, below), (_, name, above) in zip(checked, checked[1:]):
        if not any(any(w in bid for w in WET) for bid in below):
            continue  # nothing wet below (e.g. the garage), so stacking does not apply
        # wet rooms the family accepted draining through a boxed ceiling in the dry room below
        accepted = set(value(by_name.get(name, {}).get("drains_through_ceiling_below")) or [])
        for rid, box in above.items():
            if any(w in rid for w in WET) and rid not in accepted and not any(
                any(w in bid for w in WET) and overlaps(box, bbox) for bid, bbox in below.items()
            ):
                report.warnings.append(f"{name}: wet room '{rid}' does not sit over a wet room in {below_name}")

    try:
        check_staging(path / "staging.md", floor_data, report.warnings)
    except (ValueError, KeyError, TypeError, IndexError) as exc:
        report.errors.append(f"staging.md: {exc}")
    return report


def blocking(report, picked=False):
    """A design's errors fail the run when it is exported (plan or ready), or when it was
    picked with --design."""
    return bool(report.errors) and (picked or report.meta["stage"] in EXPORTED_STAGES)


def print_report(report, picked=False):
    name = report.meta["name"] or "no name yet"
    print(f"== {report.id}: {name} ({report.meta['stage']})")
    for line in report.errors:
        print(f"ERROR   {line}")
    for line in report.warnings:
        print(f"WARNING {line}")
    c = report.counts
    print(f"status: {c['settled']} settled, {c['proposed']} proposed, {c['open']} open")
    for item in report.open_items:
        print(f"open    {item}")
    if report.ok:
        print("OK")
    elif blocking(report, picked):
        print(f"{len(report.errors)} error(s)")
    else:
        print(f"{len(report.errors)} error(s), not blocking: {report.id} is a draft")


def main(root=".", design=None):
    known = design_ids(root)
    if not known:
        print(f"ERROR   no designs found in {Path(root) / 'docs' / 'designs'}")
        return 1
    if design is not None and design not in known:
        print(f"ERROR   unknown design '{design}'; known designs: {', '.join(known)}")
        return 1
    picked = [design] if design else known
    failed = False
    for i, design_id in enumerate(picked):
        if i:
            print()
        report = validate_design(root, design_id)
        print_report(report, picked=design is not None)
        failed |= blocking(report, picked=design is not None)
    return 1 if failed else 0


def cli(argv=None):
    parser = argparse.ArgumentParser(description="Validate the Nôs Kaza house designs.")
    parser.add_argument("root", nargs="?", default=".", help="repository root (default: .)")
    parser.add_argument("--design", help="validate only this design id (its errors fail the run even as a draft)")
    args = parser.parse_args(argv)
    return main(args.root, args.design)


if __name__ == "__main__":
    sys.exit(cli())
