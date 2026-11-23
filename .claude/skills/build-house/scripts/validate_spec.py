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

    floors.sort()
    for (_, below_name, below), (_, name, above) in zip(floors, floors[1:]):
        if not any(any(w in bid for w in WET) for bid in below):
            continue  # nothing wet below (e.g. the garage), so stacking does not apply
        for rid, box in above.items():
            if any(w in rid for w in WET) and not any(
                any(w in bid for w in WET) and overlaps(box, bbox) for bid, bbox in below.items()
            ):
                warnings.append(f"{name}: wet room '{rid}' does not sit over a wet room in {below_name}")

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
