# Nôs Kaza — House Designs

This folder is the single source of truth for the house designs. The website's 3D and 2D views are generated from it, so the spec changes first and the code follows.

## Several designs

The family can compare more than one design for the same house. Each design lives in its own folder, and the website's landing page shows one card per design.

```
docs/designs/
  README.md          this file: conventions shared by every design
  _template.md       template for a new floor file
  design-1/          one folder per design; the folder name is the design id
  design-2/
docs/research/       background research shared by every design
```

- **Design id**: the folder name (`design-1`, `design-2`, ...). Lowercase letters, digits and dashes. It is also the website's `?design=<id>` URL parameter and the name of the exported `src/data/designs/<id>.json`.
- **A new design** starts as a new folder with its own `00-overview.md` (holding a `design` block, below), then its floor files. `/grill-house <design id> [scope]` writes into that folder.
- **Designs are independent.** Each has its own lot, floors, staging, decisions and open questions. Nothing in one design refers to another. When a decision applies to every design, record it in each design's `decisions.md`.
- **The `design` block** at the top of the overview's yaml names the design for the landing page:

  ```yaml
  design:
    id: design-2                                   # must match the folder name
    name: { value: "Design 2", status: proposed }
    summary: { value: "One plain line that says what makes this design different", status: proposed }
    stage: { value: draft, status: settled }       # draft = still being described; plan = 2D only; ready = 2D + 3D
    group: { value: family, status: settled }      # family = the whole family on the parents' lot; brothers = the two brothers on their own plot
  ```

- **Group** says which tab of the landing page lists the design: `family` (the house for the whole family on the parents' lot in Cidadela, the default) or `brothers` (the scenario where the two brothers build on a plot of their own: the brother living there all year, the owner's family on vacation).

- **Stage** says how far the website takes the design:

  | Stage | Landing page | Viewer |
  |---|---|---|
  | `draft` | "Being designed"; cannot be opened | none: nothing is exported |
  | `plan` | "Floor plans ready, 3D coming later" | 2D floor plans only |
  | `ready` | Opens | 3D model and 2D plans |

  Move a design to `plan` once its floors have rooms, so the family can review it as a document plus 2D plans, and to `ready` when the 3D model should be built. `export_spec.py` exports only `plan` and `ready` designs that pass `validate_spec.py`. A draft's errors are reported but never block the other designs.

## Files in a design folder

| File | Contents |
|---|---|
| `00-overview.md` | The `design` block, site, orientation, massing, style, floor list |
| `floors/NN-slug.md` | One file per floor, holding its rooms, openings, and stairs (start from `../_template.md`) |
| `staging.md` | Illustrative furniture, not decisions (optional) |
| `decisions.md` | Dated log of every settled decision and who made it |
| `open-questions.md` | Undecided items to discuss with the family |

## Conventions (the renderer relies on these)

- **Units**: meters with 2 decimals. Angles in degrees.
- **Origin**: the south-west (bottom-left) outer corner of the house footprint, at finished ground-floor level.
- **Axes**: `x` runs east, `y` runs north (in plan), and `z` runs up. The 2D plan is drawn with north up.
- **True north and the sun**: `site.north_angle` is the direction of true north in degrees, clockwise from plan north (+y); 0 means the garden side faces true north. Every design is in Praia: the 3D sun is computed for Cidadela (14.93° N, 23.53° W) on Cape Verde time (UTC−1, no daylight saving), turned by `north_angle`. While `north_angle` is only `proposed`, the sun panel says the directions may still change.
- **Lot**: `site.lot_size` is `[width_x, depth_y]` and `site.lot_origin` is the lot's south-west corner (street line) relative to the house origin. The validator checks every room against this lot.
- **Room rectangles**: `origin` is the room's interior south-west corner and `size` is its interior `[width_x, depth_y]`. Non-rectangular rooms use `polygon` (a list of interior `[x, y]` points, counter-clockwise).
- **Walls**: exterior walls are `structure.exterior_wall` thick and interior walls are `structure.interior_wall` thick (see overview).
- **Openings** are placed on a named wall of a room (`north`, `south`, `east`, `west`), and `offset` is measured from that wall's west or south end to the opening's near edge.
- **Floor names**: the overview's `floors` list names each level (`ground`, `main`, `upper`, `roof`, ...). The site's level buttons use that name's translation (`levelNames.<name>`), unless the locale file has a label for that exact design and level (`designs.<id>.levels.<level>`). A floor named `roof` is not counted as a level on the landing page.
- **Room ids** follow a few patterns that the site counts, for the whole house (landing cards, the viewer's "Whole house") and floor by floor (the viewer, on each floor): bedrooms are `bedroom`, `bedroom_<n>` or `<something>_bedroom`; full bathrooms contain `bath` as a word (`main_bath`, `bedroom_2_bath`, a shower room too); half baths (a toilet without a shower) contain `wc` (`guest_wc`); parking spaces are rooms named `parking` or `parking_<n>` (one bay each), plus the overview's `parking.cars` on the floor `parking.level` names (cars on the street are not counted). Beside the counts, the viewer names each floor's other rooms (living spaces first, storage such as `storage`, `store` and `bikes` last), leaving out passages (`hall`, `foyer`, `entry`, `stair`, `aisle`, `walkway`, `landing`), closets and `linen`, technical rooms (`pump_room`, `battery_room`, `cistern`), the parking bays (counted instead) and plan markers (`open_to_below`, `vault`, `sloped_roof`). The guided tour stops at a floor's bedrooms, full bathrooms and other named rooms, but not its half baths or storage. Every room id needs an English name in `src/i18n/locales/en.json` (`rooms.<id>`) once the design is exported.
- **Status** on any value: `settled` | `proposed` | `open`. The renderer treats `proposed` as provisional (shown, flagged) and skips `open`.
