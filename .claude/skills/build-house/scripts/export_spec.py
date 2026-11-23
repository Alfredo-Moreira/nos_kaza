#!/usr/bin/env python3
"""Export the house spec to the JSON file the site renders from.

The output keeps every {value, status} pair so the site can drive Review mode,
orders levels bottom to top, and contains no timestamp so regenerating an
unchanged spec produces an identical file.

Usage: export_spec.py [repo_root] [output_path]   (default output: src/data/house.json)
"""
import json
import sys
from pathlib import Path

from spec_lib import load_block, level_key, spec_files


def export(root=".", out=None):
    out = Path(out or Path(root) / "src" / "data" / "house.json")
    files = spec_files(root)
    overview = load_block(files[0])
    levels = []
    for path in files[1:]:
        data = load_block(path)
        data["source"] = f"docs/house/floors/{path.name}"
        levels.append(data)
    levels.sort(key=level_key)
    staging_path = Path(root) / "docs" / "house" / "staging.md"
    staging = (load_block(staging_path) or {}).get("staging", {}) if staging_path.exists() else {}
    payload = {
        "generated_from": "docs/house (run .claude/skills/build-house/scripts/export_spec.py)",
        "conventions": "docs/house/README.md",
        "overview": overview,
        "levels": levels,
        "staging": staging,  # illustrative furniture, not decisions (docs/house/staging.md)
    }
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(json.dumps(payload, indent=2, ensure_ascii=False) + "\n")
    return out, [lvl.get("level") for lvl in levels]


if __name__ == "__main__":
    path, order = export(*sys.argv[1:])
    print(f"wrote {path} with levels {order}")
