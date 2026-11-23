"""Shared loading helpers for the Nôs Kaza house spec (docs/house/)."""
import re
from pathlib import Path

import yaml

YAML_BLOCK = re.compile(r"```yaml\n(.*?)```", re.S)
# Render order of levels; "roof" sorts last.
LEVEL_ORDER = {"roof": 99}


def spec_files(root):
    """Return the overview plus every floor file, skipping the template."""
    house = Path(root) / "docs" / "house"
    floors = sorted(p for p in (house / "floors").glob("*.md") if not p.name.startswith("_"))
    return [house / "00-overview.md", *floors]


def load_block(path):
    """Parse the first yaml block in a spec markdown file."""
    match = YAML_BLOCK.search(Path(path).read_text())
    if not match:
        raise ValueError(f"{path}: no ```yaml block found")
    try:
        return yaml.safe_load(match.group(1))
    except yaml.YAMLError as exc:
        raise ValueError(f"{path}: yaml does not parse: {exc}") from exc


def level_key(data):
    level = data.get("level")
    return LEVEL_ORDER.get(level, level) if level is not None else -99


def value(field):
    """Spec fields are usually {value, status}; plain values pass through."""
    return field.get("value") if isinstance(field, dict) and "value" in field else field


def room_box(room):
    """Axis-aligned interior box (x0, y0, x1, y1) of a room, or None for zones without one."""
    origin, size = value(room.get("origin")), value(room.get("size"))
    if not origin or not size:
        return None
    x, y = origin
    w, h = size
    return (round(x, 3), round(y, 3), round(x + w, 3), round(y + h, 3))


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
