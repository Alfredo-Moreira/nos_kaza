"""Tests for the build-house scripts. Run: python3 -m unittest discover .claude/skills/build-house/tests"""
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

OVERVIEW = "# Overview\n\n```yaml\nsite:\n  lot_size: { value: [17.32, 17.32], status: settled }\n```\n"


def floor(level, rooms, doors=""):
    body = "\n".join(
        f"  - {{ id: {rid}, origin: {{ value: [{x}, {y}], status: settled }}, size: {{ value: [{w}, {h}], status: {st} }} }}"
        for rid, x, y, w, h, st in rooms
    )
    return f"# Floor\n\n```yaml\nlevel: {level}\nrooms:\n{body}\n{doors}```\n"


def make_spec(tmp, floors):
    house = Path(tmp) / "docs" / "house"
    (house / "floors").mkdir(parents=True)
    (house / "00-overview.md").write_text(OVERVIEW)
    (house / "floors" / "_template.md").write_text("not parsed")
    for name, text in floors.items():
        (house / "floors" / name).write_text(text)
    return tmp


def run_validate(root):
    buf = io.StringIO()
    with redirect_stdout(buf):
        code = validate_spec.main(root)
    return code, buf.getvalue()


class ValidateTests(unittest.TestCase):
    def test_clean_spec_passes(self):
        with tempfile.TemporaryDirectory() as tmp:
            make_spec(tmp, {"00-ground.md": floor(0, [("bed", 0.2, 0.2, 4, 3.8, "settled"), ("bath", 4.32, 0.2, 2, 2, "proposed")])})
            code, out = run_validate(tmp)
            self.assertEqual(code, 0, out)
            self.assertIn("1 proposed", out)

    def test_overlapping_rooms_fail(self):
        with tempfile.TemporaryDirectory() as tmp:
            make_spec(tmp, {"00-ground.md": floor(0, [("bed", 0.2, 0.2, 4, 3.8, "settled"), ("bath", 3.0, 0.2, 2, 2, "settled")])})
            code, out = run_validate(tmp)
            self.assertEqual(code, 1)
            self.assertIn("'bed' and 'bath' overlap", out)

    def test_room_outside_lot_fails(self):
        with tempfile.TemporaryDirectory() as tmp:
            make_spec(tmp, {"00-ground.md": floor(0, [("bed", 16.0, 0.2, 4, 3.8, "settled")])})
            code, out = run_validate(tmp)
            self.assertEqual(code, 1)
            self.assertIn("outside the lot", out)

    def test_door_past_wall_end_fails(self):
        doors = "doors:\n  list:\n    - { room: bed, wall: north, offset: 3.5, width: 0.90, status: settled }\n"
        with tempfile.TemporaryDirectory() as tmp:
            make_spec(tmp, {"00-ground.md": floor(0, [("bed", 0.2, 0.2, 4, 3.8, "settled")], doors)})
            code, out = run_validate(tmp)
            self.assertEqual(code, 1)
            self.assertIn("runs past the wall end", out)

    def test_unstacked_wet_room_warns(self):
        with tempfile.TemporaryDirectory() as tmp:
            make_spec(tmp, {
                "00-ground.md": floor(0, [("bath", 0.2, 0.2, 2, 2, "settled")]),
                "01-first.md": floor(1, [("bath_up", 8.0, 0.2, 2, 2, "settled")]),
            })
            code, out = run_validate(tmp)
            self.assertEqual(code, 0)
            self.assertIn("WARNING 01-first.md: wet room 'bath_up'", out)

    def test_room_with_only_outside_door_warns(self):
        doors = "doors:\n  list:\n    - { room: foyer, wall: south, offset: 0.1, width: 1.0, to: front_steps, status: settled }\n"
        with tempfile.TemporaryDirectory() as tmp:
            make_spec(tmp, {"00-ground.md": floor(0, [("foyer", 0.2, 0.2, 1.3, 3.8, "settled")], doors)})
            code, out = run_validate(tmp)
            self.assertEqual(code, 0)
            self.assertIn("'foyer' has no door into the rest of the building", out)

    def test_staging_item_blocking_a_door_warns(self):
        doors = "doors:\n  list:\n    - { room: bed, wall: north, offset: 1.0, width: 0.90, type: hinged, swing: in, to: hall, status: settled }\n"
        with tempfile.TemporaryDirectory() as tmp:
            make_spec(tmp, {"00-ground.md": floor(0, [("bed", 0.2, 0.2, 4, 3.8, "settled"), ("hall", 0.2, 4.12, 4, 1, "settled")], doors)})
            (Path(tmp) / "docs" / "house" / "staging.md").write_text(
                "```yaml\nstaging:\n  \"0\":\n"
                "    - { room: bed, type: wardrobe, box: [1.0, 3.40, 2.0, 4.00], facing: south }\n"
                "    - { room: bed, type: rug, box: [1.0, 3.40, 2.0, 4.00], facing: south }\n```\n")
            code, out = run_validate(tmp)
            self.assertEqual(code, 0)
            self.assertIn("staging 0 bed/wardrobe: blocks door bed->hall", out)
            self.assertNotIn("bed/rug: blocks door", out)

    def test_broken_yaml_fails(self):
        with tempfile.TemporaryDirectory() as tmp:
            make_spec(tmp, {"00-ground.md": "```yaml\nlevel: 0\n  bad: [\n```\n"})
            code, out = run_validate(tmp)
            self.assertEqual(code, 1)
            self.assertIn("does not parse", out)


class ExportTests(unittest.TestCase):
    def test_levels_sorted_and_status_kept(self):
        with tempfile.TemporaryDirectory() as tmp:
            make_spec(tmp, {
                "01-first.md": floor(1, [("a", 0.2, 0.2, 2, 2, "settled")]),
                "-1-basement.md": floor(-1, [("b", 0.2, 0.2, 2, 2, "proposed")]),
                "03-roof.md": "```yaml\nlevel: roof\n```\n",
            })
            out, order = export_spec.export(tmp)
            self.assertEqual(order, [-1, 1, "roof"])
            data = json.loads(out.read_text())
            self.assertEqual(data["levels"][0]["rooms"][0]["size"]["status"], "proposed")

    def test_export_is_deterministic(self):
        with tempfile.TemporaryDirectory() as tmp:
            make_spec(tmp, {"00-ground.md": floor(0, [("a", 0.2, 0.2, 2, 2, "settled")])})
            first = export_spec.export(tmp)[0].read_text()
            second = export_spec.export(tmp)[0].read_text()
            self.assertEqual(first, second)


if __name__ == "__main__":
    unittest.main()
