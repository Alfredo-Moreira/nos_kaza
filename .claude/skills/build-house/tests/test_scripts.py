"""Tests for the build-house scripts. Run: python3 -m unittest discover -s .claude/skills/build-house/tests"""
import io
import json
import sys
import tempfile
import unittest
from contextlib import redirect_stdout
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "scripts"))

import export_spec  # noqa: E402
import validate_spec  # noqa: E402


def overview(design_id="design-1", stage="ready", name="Design 1", extra=""):
    block = (
        f"design:\n  id: {design_id}\n"
        f"  name: {{ value: \"{name}\", status: proposed }}\n"
        f"  summary: {{ value: \"A test house\", status: proposed }}\n"
        f"  stage: {{ value: {stage}, status: settled }}\n"
    ) if stage else ""
    return f"# Overview\n\n```yaml\n{block}site:\n  lot_size: {{ value: [17.32, 17.32], status: settled }}\n{extra}```\n"


def floor(level, rooms, doors=""):
    body = "\n".join(
        f"  - {{ id: {rid}, origin: {{ value: [{x}, {y}], status: settled }}, size: {{ value: [{w}, {h}], status: {st} }} }}"
        for rid, x, y, w, h, st in rooms
    )
    return f"# Floor\n\n```yaml\nlevel: {level}\nrooms:\n{body}\n{doors}```\n"


CLEAN = {"00-ground.md": floor(0, [("bed", 0.2, 0.2, 4, 3.8, "settled")])}
OVERLAP = {"00-ground.md": floor(0, [("bed", 0.2, 0.2, 4, 3.8, "settled"), ("bath", 3.0, 0.2, 2, 2, "settled")])}


def make_design(root, floors, design_id="design-1", stage="ready", overview_text=None, staging=None):
    """Write docs/designs/<id>/ with an overview and floor files; returns the repo root."""
    base = Path(root) / "docs" / "designs"
    base.mkdir(parents=True, exist_ok=True)
    (base / "_template.md").write_text("not parsed")
    design = base / design_id
    (design / "floors").mkdir(parents=True)
    (design / "00-overview.md").write_text(overview_text if overview_text is not None else overview(design_id, stage))
    for name, text in floors.items():
        (design / "floors" / name).write_text(text)
    if staging is not None:
        (design / "staging.md").write_text(staging)
    return root


def run(fn, *args, **kwargs):
    buf = io.StringIO()
    with redirect_stdout(buf):
        code = fn(*args, **kwargs)
    return code, buf.getvalue()


def run_validate(root, design=None):
    return run(validate_spec.main, root, design)


class ValidateTests(unittest.TestCase):
    def test_clean_spec_passes(self):
        with tempfile.TemporaryDirectory() as tmp:
            make_design(tmp, {"00-ground.md": floor(0, [("bed", 0.2, 0.2, 4, 3.8, "settled"), ("bath", 4.32, 0.2, 2, 2, "proposed")])})
            code, out = run_validate(tmp)
            self.assertEqual(code, 0, out)
            self.assertIn("== design-1: Design 1 (ready)", out)
            self.assertIn("5 settled, 3 proposed, 0 open", out)  # the bath, plus the design name and summary

    def test_overlapping_rooms_fail(self):
        with tempfile.TemporaryDirectory() as tmp:
            make_design(tmp, OVERLAP)
            code, out = run_validate(tmp)
            self.assertEqual(code, 1)
            self.assertIn("'bed' and 'bath' overlap", out)

    def test_open_stair_may_stand_inside_its_room(self):
        stair = "stairs:\n  - { id: main_stair, box_interior: { value: { x: [0.2, 1.4], y: [0.2, 3.0] }, status: proposed }, in_room: { value: living, status: proposed } }\n"
        closed = "stairs:\n  - { id: main_stair, box_interior: { value: { x: [0.2, 1.4], y: [0.2, 3.0] }, status: proposed } }\n"
        with tempfile.TemporaryDirectory() as tmp:
            make_design(tmp, {"00-ground.md": floor(0, [("living", 0.2, 0.2, 6, 4, "settled")], stair)})
            code, out = run_validate(tmp)
            self.assertEqual(code, 0, out)
        with tempfile.TemporaryDirectory() as tmp:
            make_design(tmp, {"00-ground.md": floor(0, [("living", 0.2, 0.2, 6, 4, "settled")], closed)})
            code, out = run_validate(tmp)
            self.assertIn("'living' and 'shared_stair' overlap", out)

    def test_room_holding_an_open_stair_counts_as_reached(self):
        stair = "stairs:\n  - { id: main_stair, box_interior: { value: { x: [0.2, 1.4], y: [0.2, 3.0] }, status: proposed }, in_room: { value: storage, status: proposed } }\n"
        with tempfile.TemporaryDirectory() as tmp:
            make_design(tmp, {"-1-basement.md": floor(-1, [("storage", 0.2, 0.2, 6, 4, "settled")], stair)})
            code, out = run_validate(tmp)
            self.assertNotIn("'storage' has no door", out)

    def test_accepted_drains_do_not_warn(self):
        below = floor(-1, [("office", 0.2, 0.2, 4, 4, "settled"), ("basement_wc", 4.32, 0.2, 2, 2, "settled")])
        above = floor(0, [("main_bath", 0.2, 0.2, 2, 2, "settled")])
        accepted = floor(0, [("main_bath", 0.2, 0.2, 2, 2, "settled")], "drains_through_ceiling_below: { value: [main_bath], status: settled }\n")
        with tempfile.TemporaryDirectory() as tmp:
            make_design(tmp, {"-1-basement.md": below, "00-ground.md": above})
            self.assertIn("wet room 'main_bath' does not sit over", run_validate(tmp)[1])
        with tempfile.TemporaryDirectory() as tmp:
            make_design(tmp, {"-1-basement.md": below, "00-ground.md": accepted})
            self.assertNotIn("does not sit over", run_validate(tmp)[1])

    def test_site_wall_gates_must_fit_their_edge_and_not_overlap(self):
        ok = "site_walls:\n  gates: { value: [{ id: car, side: south, from: 10.0, to: 16.0 }, { id: walk, side: south, from: 8.5, to: 9.5 }], status: proposed }\n"
        bad = "site_walls:\n  gates: { value: [{ id: car, side: south, from: 10.0, to: 16.0 }, { id: walk, side: south, from: 15.0, to: 16.5 }, { id: far, side: east, from: 2.0, to: 30.0 }], status: proposed }\n"
        with tempfile.TemporaryDirectory() as tmp:
            make_design(tmp, CLEAN, overview_text=overview(extra=ok))
            self.assertEqual(run_validate(tmp)[0], 0)
        with tempfile.TemporaryDirectory() as tmp:
            make_design(tmp, CLEAN, overview_text=overview(extra=bad))
            out = run_validate(tmp)[1]
            self.assertIn("gates 'car' and 'walk' overlap", out)
            self.assertIn("gate 'far' must run from < to within its lot edge", out)

    def test_room_outside_lot_fails(self):
        with tempfile.TemporaryDirectory() as tmp:
            make_design(tmp, {"00-ground.md": floor(0, [("bed", 16.0, 0.2, 4, 3.8, "settled")])})
            code, out = run_validate(tmp)
            self.assertEqual(code, 1)
            self.assertIn("outside the lot", out)

    def test_lot_comes_from_each_designs_overview(self):
        small = overview(extra="  lot_origin: { value: [0.00, -1.50], status: settled }\n").replace("[17.32, 17.32]", "[10.00, 12.00]")
        with tempfile.TemporaryDirectory() as tmp:
            make_design(tmp, CLEAN, "design-1")
            make_design(tmp, {"00-ground.md": floor(0, [("bed", 8.0, 0.2, 4, 3.8, "settled")])}, "design-2", overview_text=small.replace("design-1", "design-2"))
            code, out = run_validate(tmp)
            self.assertEqual(code, 1)
            self.assertIn("room 'bed' (8.0, 0.2, 12.0, 4.0) lies outside the lot", out)
            self.assertEqual(out.count("outside the lot"), 1, out)

    def test_door_past_wall_end_fails(self):
        doors = "doors:\n  list:\n    - { room: bed, wall: north, offset: 3.5, width: 0.90, status: settled }\n"
        with tempfile.TemporaryDirectory() as tmp:
            make_design(tmp, {"00-ground.md": floor(0, [("bed", 0.2, 0.2, 4, 3.8, "settled")], doors)})
            code, out = run_validate(tmp)
            self.assertEqual(code, 1)
            self.assertIn("runs past the wall end", out)

    def test_door_may_sit_on_the_shared_stair_where_the_stair_is(self):
        stair = "stairs:\n  - { id: shared_stair, box_interior: { value: { x: [0.2, 2.7], y: [0.2, 5.4] }, status: proposed } }\n"
        door = "doors:\n  list:\n    - { room: shared_stair, wall: south, offset: 0.6, width: 1.0, sill: 1.3, height: 2.2, type: front_entry, to: street, status: proposed }\n"
        with tempfile.TemporaryDirectory() as tmp:
            make_design(tmp, {"-1-basement.md": floor(-1, [("storage", 2.9, 0.2, 3, 3, "settled")], stair + door)})
            code, out = run_validate(tmp)
            self.assertNotIn("unknown room 'shared_stair'", out)
        with tempfile.TemporaryDirectory() as tmp:  # no stair on this level: still unknown
            make_design(tmp, {"00-ground.md": floor(0, [("bed", 0.2, 0.2, 4, 3.8, "settled")], door)})
            code, out = run_validate(tmp)
            self.assertIn("unknown room 'shared_stair'", out)

    def test_unstacked_wet_room_warns(self):
        with tempfile.TemporaryDirectory() as tmp:
            make_design(tmp, {
                "00-ground.md": floor(0, [("bath", 0.2, 0.2, 2, 2, "settled")]),
                "01-first.md": floor(1, [("bath_up", 8.0, 0.2, 2, 2, "settled")]),
            })
            code, out = run_validate(tmp)
            self.assertEqual(code, 0)
            self.assertIn("WARNING 01-first.md: wet room 'bath_up'", out)

    def test_room_with_only_outside_door_warns(self):
        doors = "doors:\n  list:\n    - { room: foyer, wall: south, offset: 0.1, width: 1.0, to: front_steps, status: settled }\n"
        with tempfile.TemporaryDirectory() as tmp:
            make_design(tmp, {"00-ground.md": floor(0, [("foyer", 0.2, 0.2, 1.3, 3.8, "settled")], doors)})
            code, out = run_validate(tmp)
            self.assertEqual(code, 0)
            self.assertIn("'foyer' has no door into the rest of the building", out)

    def test_open_air_room_needs_no_door(self):
        # a courtyard or roof terrace marked `outdoor: true` is reached from outside, not by a door
        text = (
            "# Floor\n\n```yaml\nlevel: 0\nrooms:\n"
            "  - { id: courtyard, outdoor: true, origin: { value: [0.2, 0.2], status: proposed }, size: { value: [4, 4], status: proposed } }\n"
            "```\n"
        )
        with tempfile.TemporaryDirectory() as tmp:
            make_design(tmp, {"00-ground.md": text})
            code, out = run_validate(tmp)
            self.assertEqual(code, 0, out)
            self.assertNotIn("'courtyard' has no door", out)

    def test_staging_item_blocking_a_door_warns(self):
        doors = "doors:\n  list:\n    - { room: bed, wall: north, offset: 1.0, width: 0.90, type: hinged, swing: in, to: hall, status: settled }\n"
        staging = (
            "```yaml\nstaging:\n  \"0\":\n"
            "    - { room: bed, type: wardrobe, box: [1.0, 3.40, 2.0, 4.00], facing: south }\n"
            "    - { room: bed, type: rug, box: [1.0, 3.40, 2.0, 4.00], facing: south }\n```\n"
        )
        with tempfile.TemporaryDirectory() as tmp:
            make_design(tmp, {"00-ground.md": floor(0, [("bed", 0.2, 0.2, 4, 3.8, "settled"), ("hall", 0.2, 4.12, 4, 1, "settled")], doors)}, staging=staging)
            code, out = run_validate(tmp)
            self.assertEqual(code, 0)
            self.assertIn("staging 0 bed/wardrobe: blocks door bed->hall", out)
            self.assertNotIn("bed/rug: blocks door", out)

    def test_broken_yaml_fails(self):
        with tempfile.TemporaryDirectory() as tmp:
            make_design(tmp, {"00-ground.md": "```yaml\nlevel: 0\n  bad: [\n```\n"})
            code, out = run_validate(tmp)
            self.assertEqual(code, 1)
            self.assertIn("does not parse", out)

    def test_no_designs_fails(self):
        with tempfile.TemporaryDirectory() as tmp:
            code, out = run_validate(tmp)
            self.assertEqual(code, 1)
            self.assertIn("no designs found", out)


class MultiDesignValidateTests(unittest.TestCase):
    def test_each_design_reported_and_errors_do_not_hide_others(self):
        with tempfile.TemporaryDirectory() as tmp:
            make_design(tmp, OVERLAP, "design-1")
            make_design(tmp, CLEAN, "design-2")
            code, out = run_validate(tmp)
            self.assertEqual(code, 1)
            first, second = out.split("== design-2")
            self.assertIn("'bed' and 'bath' overlap", first)
            self.assertIn("OK", second)
            self.assertNotIn("overlap", second)

    def test_design_flag_validates_only_that_design(self):
        with tempfile.TemporaryDirectory() as tmp:
            make_design(tmp, OVERLAP, "design-1")
            make_design(tmp, CLEAN, "design-2")
            code, out = run_validate(tmp, "design-2")
            self.assertEqual(code, 0, out)
            self.assertNotIn("design-1", out)
            code, _ = run(validate_spec.cli, [tmp, "--design", "design-1"])
            self.assertEqual(code, 1)

    def test_unknown_design_flag_fails(self):
        with tempfile.TemporaryDirectory() as tmp:
            make_design(tmp, CLEAN)
            code, out = run_validate(tmp, "design-9")
            self.assertEqual(code, 1)
            self.assertIn("unknown design 'design-9'; known designs: design-1", out)

    def test_draft_errors_are_reported_but_do_not_fail_the_run(self):
        with tempfile.TemporaryDirectory() as tmp:
            make_design(tmp, CLEAN, "design-1")
            make_design(tmp, {**OVERLAP, "01-first.md": "```yaml\nlevel: 1\n  bad: [\n```\n"}, "design-2", stage="draft")
            code, out = run_validate(tmp)
            self.assertEqual(code, 0, out)
            self.assertIn("== design-2: Design 1 (draft)", out)
            self.assertIn("'bed' and 'bath' overlap", out)
            self.assertIn("not blocking: design-2 is a draft", out)
            code, _ = run_validate(tmp, "design-2")
            self.assertEqual(code, 1)  # picked explicitly: its errors count

    def test_missing_design_block_is_a_draft_with_an_error(self):
        with tempfile.TemporaryDirectory() as tmp:
            make_design(tmp, CLEAN, stage=None)
            code, out = run_validate(tmp)
            self.assertEqual(code, 0)
            self.assertIn("no `design` block", out)
            self.assertIn("(draft)", out)

    def test_design_id_must_match_folder(self):
        with tempfile.TemporaryDirectory() as tmp:
            make_design(tmp, CLEAN, "design-3", overview_text=overview("design-1"))
            code, out = run_validate(tmp)
            self.assertEqual(code, 1)
            self.assertIn("design.id 'design-1' does not match the folder name 'design-3'", out)

    def test_plan_stage_errors_fail_the_run(self):
        with tempfile.TemporaryDirectory() as tmp:
            make_design(tmp, OVERLAP, "design-2", stage="plan")
            code, out = run_validate(tmp)
            self.assertEqual(code, 1)
            self.assertIn("== design-2: Design 1 (plan)", out)
            self.assertNotIn("not blocking", out)

    def test_unknown_stage_is_an_error_and_a_draft(self):
        with tempfile.TemporaryDirectory() as tmp:
            make_design(tmp, CLEAN, stage="built")
            code, out = run_validate(tmp)
            self.assertEqual(code, 0)
            self.assertIn("design.stage must be one of draft, plan, ready", out)
            self.assertIn("(draft)", out)

    def test_partial_draft_without_floors_does_not_crash(self):
        with tempfile.TemporaryDirectory() as tmp:
            make_design(tmp, {}, "design-2", stage="draft")
            code, out = run_validate(tmp)
            self.assertEqual(code, 0)
            self.assertIn("floors/: no floor files yet", out)


def load(path):
    return json.loads(Path(path).read_text())


class ExportTests(unittest.TestCase):
    def test_levels_sorted_and_status_kept(self):
        with tempfile.TemporaryDirectory() as tmp:
            make_design(tmp, {
                "01-first.md": floor(1, [("a", 0.2, 0.2, 2, 2, "settled")]),
                "-1-basement.md": floor(-1, [("b", 0.2, 0.2, 2, 2, "proposed")]),
                "03-roof.md": "```yaml\nlevel: roof\n```\n",
            })
            out, _ = export_spec.export(tmp)
            data = load(out / "design-1.json")
            self.assertEqual([lvl["level"] for lvl in data["levels"]], [-1, 1, "roof"])
            self.assertEqual(data["levels"][0]["rooms"][0]["size"]["status"], "proposed")
            self.assertEqual(data["levels"][0]["source"], "docs/designs/design-1/floors/-1-basement.md")
            self.assertEqual(data["design"], {"id": "design-1", "name": "Design 1", "summary": "A test house", "stage": "ready", "group": "family"})

    def test_export_is_deterministic(self):
        with tempfile.TemporaryDirectory() as tmp:
            make_design(tmp, CLEAN, "design-1")
            make_design(tmp, CLEAN, "design-2", stage="draft")
            out, _ = export_spec.export(tmp)
            first = {p.name: p.read_text() for p in out.glob("*.json")}
            export_spec.export(tmp)
            second = {p.name: p.read_text() for p in out.glob("*.json")}
            self.assertEqual(first, second)

    def test_one_file_per_ready_design_and_an_index_of_all(self):
        bedrooms = floor(0, [
            ("main_bedroom", 0.2, 0.2, 4, 3.8, "settled"), ("bedroom_2", 4.32, 0.2, 3, 3.8, "settled"),
            ("bedroom_2_bath", 7.44, 0.2, 2, 2, "settled"), ("main_bath", 0.2, 4.12, 2, 2, "settled"),
            ("guest_wc", 2.32, 4.12, 1.2, 1.5, "settled"), ("bedroom_2_closet", 7.44, 2.32, 1, 1, "settled"),
        ])
        with tempfile.TemporaryDirectory() as tmp:
            make_design(tmp, {"00-ground.md": bedrooms, "01-first.md": floor(1, [("suite_bedroom", 0.2, 0.2, 4, 3.8, "settled")]), "02-roof.md": "```yaml\nlevel: roof\n```\n"}, "design-1")
            make_design(tmp, CLEAN, "design-10")
            make_design(tmp, CLEAN, "design-2")
            out, entries = export_spec.export(tmp)
            self.assertEqual(sorted(p.name for p in out.glob("*.json")), ["design-1.json", "design-10.json", "design-2.json", "index.json"])
            index = load(out / "index.json")
            self.assertEqual([d["id"] for d in index["designs"]], ["design-1", "design-2", "design-10"])
            counts = index["designs"][0]["counts"]
            self.assertEqual({k: counts[k] for k in ("levels", "bedrooms", "bathrooms", "toilets")}, {"levels": 2, "bedrooms": 3, "bathrooms": 2, "toilets": 1})
            self.assertEqual(counts["floors"], [
                {"level": "0", "bedrooms": 2, "bathrooms": 2, "toilets": 1, "parking": 0, "other_rooms": [],
                 "tour": ["main_bedroom", "bedroom_2", "bedroom_2_bath", "main_bath"]},
                {"level": "1", "bedrooms": 1, "bathrooms": 0, "toilets": 0, "parking": 0, "other_rooms": [], "tour": ["suite_bedroom"]},
                {"level": "roof", "bedrooms": 0, "bathrooms": 0, "toilets": 0, "parking": 0, "other_rooms": [], "tour": []},
            ])
            self.assertEqual(index["designs"][0]["summary"], "A test house")
            self.assertTrue(all(d["exported"] for d in index["designs"]))
            self.assertFalse((Path(tmp) / "src" / "data" / "house.json").exists())

    def test_draft_is_listed_in_the_index_without_geometry(self):
        with tempfile.TemporaryDirectory() as tmp:
            make_design(tmp, CLEAN, "design-1")
            make_design(tmp, CLEAN, "design-2", stage="draft")
            out, _ = export_spec.export(tmp)
            self.assertFalse((out / "design-2.json").exists())
            draft = load(out / "index.json")["designs"][1]
            self.assertEqual((draft["id"], draft["stage"], draft["exported"]), ("design-2", "draft", False))
            self.assertEqual(draft["counts"]["levels"], 1)

    def test_plan_stage_exports_geometry_and_says_so_in_the_index(self):
        with tempfile.TemporaryDirectory() as tmp:
            make_design(tmp, CLEAN, "design-1")
            make_design(tmp, CLEAN, "design-2", stage="plan")
            out, _ = export_spec.export(tmp)
            self.assertEqual(load(out / "design-2.json")["design"]["stage"], "plan")
            entry = load(out / "index.json")["designs"][1]
            self.assertEqual((entry["stage"], entry["exported"]), ("plan", True))

    def test_plan_stage_with_errors_is_index_only_and_fails_the_run(self):
        with tempfile.TemporaryDirectory() as tmp:
            make_design(tmp, CLEAN, "design-1")
            make_design(tmp, OVERLAP, "design-2", stage="plan")
            code, out = run(export_spec.main, tmp)
            self.assertEqual(code, 1)
            self.assertIn("SKIPPED design-2: plan but has 1 error(s)", out)
            self.assertFalse((Path(tmp) / "src" / "data" / "designs" / "design-2.json").exists())

    def test_roof_is_not_counted_as_a_level(self):
        floors_list = (
            "floors:\n  - { level: 0, name: main }\n  - { level: 1, name: upper }\n  - { level: 2, name: roof }\n"
        )
        with tempfile.TemporaryDirectory() as tmp:
            make_design(tmp, {
                "00-main.md": floor(0, [("living", 0.2, 0.2, 4, 3.8, "settled")]),
                "01-upper.md": floor(1, [("bedroom_1", 0.2, 0.2, 4, 3.8, "settled")]),
                "02-roof.md": "```yaml\nlevel: 2\n```\n",
            }, overview_text=overview(extra=floors_list))
            _, entries = export_spec.export(tmp)
            counts = entries[0]["counts"]
            self.assertEqual({k: counts[k] for k in ("levels", "bedrooms", "bathrooms", "toilets")}, {"levels": 2, "bedrooms": 1, "bathrooms": 0, "toilets": 0})
            self.assertEqual([f["level"] for f in counts["floors"]], ["0", "1", "2"])

    def test_floor_counts_run_bottom_to_top_and_add_up(self):
        with tempfile.TemporaryDirectory() as tmp:
            make_design(tmp, {
                "-1-basement.md": floor(-1, [("basement_wc", 0.2, 0.2, 2, 2, "settled")]),
                "00-ground.md": floor(0, [("main_bedroom", 0.2, 0.2, 4, 3.8, "settled"), ("main_bath", 4.32, 0.2, 2, 2, "settled")]),
                "01-first.md": floor(1, [("kids_bedroom", 0.2, 0.2, 4, 3.8, "settled"), ("shared_bath", 4.32, 0.2, 2, 2, "settled")]),
            })
            _, entries = export_spec.export(tmp)
            counts = entries[0]["counts"]
            self.assertEqual(counts["floors"], [
                {"level": "-1", "bedrooms": 0, "bathrooms": 0, "toilets": 1, "parking": 0, "other_rooms": [], "tour": []},
                {"level": "0", "bedrooms": 1, "bathrooms": 1, "toilets": 0, "parking": 0, "other_rooms": [], "tour": ["main_bedroom", "main_bath"]},
                {"level": "1", "bedrooms": 1, "bathrooms": 1, "toilets": 0, "parking": 0, "other_rooms": [], "tour": ["kids_bedroom", "shared_bath"]},
            ])
            for kind in ("bedrooms", "bathrooms", "toilets"):
                self.assertEqual(sum(f[kind] for f in counts["floors"]), counts[kind], kind)

    def test_floor_names_its_other_rooms_living_spaces_first(self):
        rooms = [
            ("office", 0.2, 0.2, 3, 3, "settled"), ("hall", 3.32, 0.2, 1, 3, "settled"),
            ("living_kitchen", 4.44, 0.2, 5, 3, "settled"), ("main_closet", 9.56, 0.2, 1, 1, "settled"),
            ("pump_room", 0.2, 3.32, 2, 2, "settled"), ("parking_1", 2.32, 3.32, 2, 2, "settled"),
            ("bbq_storage_a", 4.44, 3.32, 1, 1, "settled"), ("laundry", 5.56, 3.32, 2, 2, "settled"),
            ("guest_wc", 7.68, 3.32, 1, 1, "settled"), ("main_bedroom", 8.8, 3.32, 3, 3, "settled"),
        ]
        with tempfile.TemporaryDirectory() as tmp:
            make_design(tmp, {"00-ground.md": floor(0, rooms)})
            _, entries = export_spec.export(tmp)
            self.assertEqual(entries[0]["counts"]["floors"][0]["other_rooms"], ["living_kitchen", "office", "laundry", "bbq_storage_a"])
            # the tour skips half baths, storage, passages, closets and technical rooms
            self.assertEqual(entries[0]["counts"]["floors"][0]["tour"], ["living_kitchen", "office", "laundry", "main_bedroom"])

    def test_parking_bays_and_the_overviews_cars_are_counted_where_they_park(self):
        floors_list = "floors:\n  - { level: -1, name: basement }\n  - { level: 0, name: ground }\n"
        carport = "parking:\n  level: { value: ground, status: settled }\n  cars: { value: 2, status: settled }\n  street_parking: { value: third car, status: settled }\n"
        bays = floor(-1, [("parking_1", 0.2, 0.2, 2.5, 5, "settled"), ("parking_2", 2.82, 0.2, 2.5, 5, "settled"), ("storage", 5.44, 0.2, 2, 2, "settled")])
        ground = floor(0, [("living_kitchen", 0.2, 0.2, 5, 4, "settled")])
        with tempfile.TemporaryDirectory() as tmp:
            make_design(tmp, {"-1-basement.md": bays, "00-ground.md": ground}, overview_text=overview(extra=floors_list + carport))
            _, entries = export_spec.export(tmp)
            counts = entries[0]["counts"]
            self.assertEqual(counts["parking"], 4)
            self.assertEqual([(f["level"], f["parking"], f["other_rooms"]) for f in counts["floors"]], [("-1", 2, ["storage"]), ("0", 2, ["living_kitchen"])])
        open_cars = "parking:\n  cars: { value: 2, status: open }\n"
        with tempfile.TemporaryDirectory() as tmp:
            make_design(tmp, {"00-ground.md": ground}, overview_text=overview(extra=open_cars))
            _, entries = export_spec.export(tmp)
            self.assertEqual(entries[0]["counts"]["parking"], 0)

    def test_partial_and_broken_draft_never_blocks_the_export(self):
        with tempfile.TemporaryDirectory() as tmp:
            make_design(tmp, CLEAN, "design-1")
            make_design(tmp, {"00-ground.md": "```yaml\nlevel: 0\n  bad: [\n```\n"}, "design-2", stage="draft")
            make_design(tmp, {}, "design-3", overview_text="# Overview\n\nStill talking.\n")
            code, out = run(export_spec.main, tmp)
            self.assertEqual(code, 0, out)
            designs = load(Path(tmp) / "src" / "data" / "designs" / "index.json")["designs"]
            self.assertEqual([(d["id"], d["exported"]) for d in designs], [("design-1", True), ("design-2", False), ("design-3", False)])
            self.assertEqual(designs[2]["name"], None)
            self.assertEqual(designs[2]["stage"], "draft")
            self.assertIsNone(designs[2]["counts"])
            self.assertIn("index   design-2: draft", out)

    def test_ready_design_with_errors_is_index_only_and_fails_the_run(self):
        with tempfile.TemporaryDirectory() as tmp:
            make_design(tmp, CLEAN, "design-1")
            make_design(tmp, OVERLAP, "design-2")
            code, out = run(export_spec.main, tmp)
            self.assertEqual(code, 1)
            self.assertIn("SKIPPED design-2", out)
            data_dir = Path(tmp) / "src" / "data" / "designs"
            self.assertTrue((data_dir / "design-1.json").exists())
            self.assertFalse((data_dir / "design-2.json").exists())
            self.assertEqual(load(data_dir / "index.json")["designs"][1]["errors"], 1)

    def test_stale_files_are_removed(self):
        with tempfile.TemporaryDirectory() as tmp:
            make_design(tmp, CLEAN, "design-1")
            out, _ = export_spec.export(tmp)
            (out / "design-9.json").write_text("{}")
            overview_path = Path(tmp) / "docs" / "designs" / "design-1" / "00-overview.md"
            overview_path.write_text(overview("design-1", stage="draft"))
            export_spec.export(tmp)
            self.assertEqual(sorted(p.name for p in out.glob("*.json")), ["index.json"])


if __name__ == "__main__":
    unittest.main()
