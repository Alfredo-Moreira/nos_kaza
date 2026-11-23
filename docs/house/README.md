# Nôs Kaza — House Spec

This folder is the single source of truth for the house. The website's 3D and 2D views are generated from it, so the spec changes first and the code follows.

## Files

| File | Contents |
|---|---|
| `00-overview.md` | Site, orientation, massing, style, floor list |
| `floors/NN-slug.md` | One file per floor, holding its rooms, openings, and stairs |
| `floors/_template.md` | Template for a new floor file |
| `decisions.md` | Dated log of every settled decision and who made it |
| `open-questions.md` | Undecided items to discuss with the family |

## Conventions (the renderer relies on these)

- **Units**: meters with 2 decimals. Angles in degrees.
- **Origin**: the south-west (bottom-left) outer corner of the house footprint, at finished ground-floor level.
- **Axes**: `x` runs east, `y` runs north (in plan), and `z` runs up. The 2D plan is drawn with north up.
- **Room rectangles**: `origin` is the room's interior south-west corner and `size` is its interior `[width_x, depth_y]`. Non-rectangular rooms use `polygon` (a list of interior `[x, y]` points, counter-clockwise).
- **Walls**: exterior walls are `structure.exterior_wall` thick and interior walls are `structure.interior_wall` thick (see overview).
- **Openings** are placed on a named wall of a room (`north`, `south`, `east`, `west`), and `offset` is measured from that wall's west or south end to the opening's near edge.
- **Status** on any value: `settled` | `proposed` | `open`. The renderer treats `proposed` as provisional (shown, flagged) and skips `open`.
