#!/usr/bin/env python3
"""Validate the house spec before it is rendered.

Errors (exit 1): yaml that does not parse, rooms outside the lot, overlapping rooms,
openings on unknown rooms or running past the end of their wall.
Warnings: wet rooms that do not stack over a wet room on the level below; enclosed rooms
with no door into the rest of the building.
Always prints how many fields are settled / proposed / open.

Usage: validate_spec.py [repo_root]
"""
import re
import sys
from collections import Counter

from spec_lib import load_block, level_key, room_box, spec_files, statuses, value

LOT = (0.0, -1.50, 17.32, 15.82)  # house coordinates, see docs/house/README.md
SHARED_STAIR = (11.12, 0.20, 13.62, 5.20)
WET = ("bath", "wc", "kitchen", "laundry")
# Open-plan zones inside larger spaces (mirrors UNWALLED in src/geometry/levelModel.ts).
UNWALLED = re.compile(r"^(hall|aisle.*|walkway|bikes|ramp_link|ramp_landing|turning_area|parking_.*|bbq_area)$")
EPS = 0.005


def overlaps(a, b):
    return a[0] < b[2] - EPS and b[0] < a[2] - EPS and a[1] < b[3] - EPS and b[1] < a[3] - EPS


def wall_length(box, wall):
    return box[2] - box[0] if wall in ("north", "south") else box[3] - box[1]


def check_access(name, data, warnings):
    """Every enclosed room needs a door or opening to another indoor space, not only to outside."""
    rooms = data.get("rooms") or []
    # rooms, the shared stair, and named zones inside open-plan rooms (living, kitchen, dining)
    indoor = {r["id"] for r in rooms} | {"shared_stair", "living", "kitchen", "dining"} | set(data.get("zones") or {})
    doors = (data.get("doors") or {}).get("list", [])
    for room in rooms:
        rid = room["id"]
        if UNWALLED.match(rid) or room.get("polygon") or room_box(room) is None:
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


def check_staging(root, floor_data, warnings):
    """Staging furniture stays in its room, off other furniture, and out of door swings."""
    from spec_lib import load_block
    from pathlib import Path
    path = Path(root) / "docs" / "house" / "staging.md"
    if not path.exists():
        return
    staging = (load_block(path) or {}).get("staging", {})
    for key, items in staging.items():
        data = floor_data.get(key)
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


def check_floor(name, data, errors):
    boxes = {}
    for room in data.get("rooms") or []:
        box = room_box(room)
        if box is None:
            continue
        if not (LOT[0] - EPS <= box[0] and box[2] <= LOT[2] + EPS and LOT[1] - EPS <= box[1] and box[3] <= LOT[3] + EPS):
            errors.append(f"{name}: room '{room['id']}' {box} lies outside the lot")
        boxes[room["id"]] = box
    if data.get("stairs"):
        boxes.setdefault("shared_stair", SHARED_STAIR)
    ids = list(boxes)
    for i, a in enumerate(ids):
        for b in ids[i + 1:]:
            if overlaps(boxes[a], boxes[b]):
                errors.append(f"{name}: rooms '{a}' and '{b}' overlap")
    known = {r.get("id") for r in data.get("rooms") or []}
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


def main(root="."):
    errors, warnings, floors = [], [], []
    floor_data = {}
    counts = Counter()
    open_items = []
    for path in spec_files(root):
        try:
            data = load_block(path)
        except ValueError as exc:
            errors.append(str(exc))
            continue
        for field, status in statuses(data):
            counts[status] += 1
            if status == "open":
                open_items.append(f"{path.name}: {field}")
        if path.name != "00-overview.md" and isinstance(data.get("level"), int):
            floors.append((level_key(data), path.name, check_floor(path.name, data, errors)))
            check_access(path.name, data, warnings)
            floor_data[str(data["level"])] = data

    floors.sort()
    for (_, below_name, below), (_, name, above) in zip(floors, floors[1:]):
        if not any(any(w in bid for w in WET) for bid in below):
            continue  # nothing wet below (e.g. the garage), so stacking does not apply
        for rid, box in above.items():
            if any(w in rid for w in WET) and not any(
                any(w in bid for w in WET) and overlaps(box, bbox) for bid, bbox in below.items()
            ):
                warnings.append(f"{name}: wet room '{rid}' does not sit over a wet room in {below_name}")

    check_staging(root, floor_data, warnings)

    for line in errors:
        print(f"ERROR   {line}")
    for line in warnings:
        print(f"WARNING {line}")
    print(f"status: {counts['settled']} settled, {counts['proposed']} proposed, {counts['open']} open")
    for item in open_items:
        print(f"open    {item}")
    print("OK" if not errors else f"{len(errors)} error(s)")
    return 1 if errors else 0


if __name__ == "__main__":
    sys.exit(main(*sys.argv[1:]))
