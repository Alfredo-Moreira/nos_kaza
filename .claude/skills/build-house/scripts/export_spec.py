#!/usr/bin/env python3
"""Export the house designs to the JSON files the site renders from.

For every folder in docs/designs/ it writes:
- src/data/designs/<id>.json for each design at stage `plan` (2D only) or `ready`
  (2D + 3D) that passes validation:
  the overview, the levels (bottom to top, every {value, status} pair kept so the site
  can drive Review mode) and the staging furniture;
- src/data/designs/index.json listing every design (id, name, summary, stage, whether
  it was exported, and room counts for the landing page cards).

A draft, or a design that fails validation, appears in the index only: no geometry is
exported for it, and a stale <id>.json from an earlier run is removed. One design's
problems never stop the others from being exported. The exit code is 1 when a `plan`
or `ready` design was skipped because of errors (everything else is still written).

The output has no timestamp, so regenerating an unchanged spec gives identical files.

Usage: export_spec.py [repo_root] [output_dir]   (default output: src/data/designs)
"""
import argparse
import json
import sys
from pathlib import Path

from spec_lib import EXPORTED_STAGES, design_ids, level_key, load_block, room_counts
from validate_spec import validate_design

INDEX = "index.json"


def write_json(path, payload):
    path.write_text(json.dumps(payload, indent=2, ensure_ascii=False) + "\n")


def design_payload(root, report):
    base = f"docs/designs/{report.id}"
    levels = []
    for name, data in report.floors:
        levels.append({**data, "source": f"{base}/floors/{name}"})
    levels.sort(key=level_key)
    staging_path = Path(root) / base / "staging.md"
    staging = (load_block(staging_path).get("staging") or {}) if staging_path.exists() else {}
    return {
        "generated_from": f"{base} (run .claude/skills/build-house/scripts/export_spec.py)",
        "conventions": "docs/designs/README.md",
        "design": report.meta,
        "overview": report.overview,
        "levels": levels,
        "staging": staging,  # illustrative furniture, not decisions (staging.md)
    }


def export(root=".", out_dir=None):
    """Write every design's JSON plus the index. Returns (out_dir, index entries)."""
    out_dir = Path(out_dir or Path(root) / "src" / "data" / "designs")
    out_dir.mkdir(parents=True, exist_ok=True)
    entries = []
    for design_id in design_ids(root):
        report = validate_design(root, design_id)
        exported = report.ok and report.meta["stage"] in EXPORTED_STAGES
        levels = [data for _, data in report.floors]
        entry = {
            **report.meta,
            "exported": exported,
            "errors": len(report.errors),
            "counts": room_counts(levels, report.overview) if levels else None,
        }
        entries.append(entry)
        target = out_dir / f"{design_id}.json"
        if exported:
            write_json(target, design_payload(root, report))
        elif target.exists():
            target.unlink()  # never leave geometry for a design that is no longer exportable
    # Remove files of designs whose folders are gone.
    keep = {f"{e['id']}.json" for e in entries if e["exported"]} | {INDEX}
    for stale in out_dir.glob("*.json"):
        if stale.name not in keep:
            stale.unlink()
    write_json(out_dir / INDEX, {
        "generated_from": "docs/designs (run .claude/skills/build-house/scripts/export_spec.py)",
        "designs": entries,
    })
    return out_dir, entries


def main(root=".", out_dir=None):
    path, entries = export(root, out_dir)
    failed = False
    for e in entries:
        if e["exported"]:
            print(f"wrote   {path / (e['id'] + '.json')} ({e['stage']})")
        elif e["stage"] in EXPORTED_STAGES:
            failed = True
            print(f"SKIPPED {e['id']}: {e['stage']} but has {e['errors']} error(s); run validate_spec.py --design {e['id']}")
        else:
            print(f"index   {e['id']}: draft, listed on the landing page only")
    print(f"wrote   {path / INDEX} with {len(entries)} design(s)")
    return 1 if failed else 0


def cli(argv=None):
    parser = argparse.ArgumentParser(description="Export the Nôs Kaza house designs to JSON.")
    parser.add_argument("root", nargs="?", default=".", help="repository root (default: .)")
    parser.add_argument("out_dir", nargs="?", help="output folder (default: <root>/src/data/designs)")
    args = parser.parse_args(argv)
    return main(args.root, args.out_dir)


if __name__ == "__main__":
    sys.exit(cli())
