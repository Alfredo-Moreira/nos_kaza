# Floor 2 — Roof terrace (BBQ lounge, sun terrace, roof garden)

_Proposed 2026-11-25 (Design 4). Every value is `proposed`._

## Description

Almost the whole top of the house is outdoor space. The entertainment room and the battery room are in the basement, so only a small **pavilion** remains up here. Guests come up the **outdoor stair** from the street gate and arrive at the back of the **BBQ lounge**; the family joins the same stair from the upper landing. Nobody passes through the house.

- **BBQ lounge (east):** 6.12 × 11.32 m of shaded terrace under the **solar canopy**: 30 panels on a teak-tone slatted frame 3.00 m up, carried by six slim posts that stand on the roof slab. The canopy also shades the roof slab, which keeps the brother's rooms below cool.
  - **Kit:** a built-in counter with a sink along the east guard, a weatherproof cupboard, space for a portable grill, power and lighting under the canopy, and a **roof tap with a hose** for cleaning the panels.
  - **Seating:** a long table for 10, and outdoor sofas facing the garden.
- **Sun terrace (middle):** open, over the dining room and bedroom 3. A planter bench is set back from its north edge, and you look out over the kitchen's flat roof to the garden over a solid guard.
- **Roof garden (front west):** over the owner's wing, where Kintal had its sky room.
  - **Planting:** two long planter beds of herbs, bougainvillea and low shrubs, set 1.0 m back from the guards so children can't climb onto them.
  - **Seating:** loungers.
  - **Bar:** the pavilion's serving hatch opens onto it.
- **The pavilion (west):** a small rendered room with the **lounge store** and the **lounge WC**.
  - **Lounge store:** a bar fridge, an ice maker, the cushions and the grill tools, with a serving hatch.
  - **Lounge WC:** for guests, opening onto the sun terrace.

  The water tanks, the solar water heater, the AC units and Starlink sit on its roof, behind a parapet.
- **The living room's roof:** behind the pavilion, the roof over the double-height living room slopes down toward the garden. A solid guard keeps everyone off it.
- **Edges:** a solid, rendered **1.30 m guard** all round (kid-safe, not glass), including the sun terrace's edge over the kitchen's roof. Along the street it stands 1.50 m back, behind the loggia's thin roof.

## Rooms

- **BBQ lounge** 6.12 × 11.32 m (outdoor, under the solar canopy).
- **Sun terrace** 4.20 × 6.80 m (outdoor); **roof garden** 7.00 × 2.60 m (outdoor).
- **Lounge store** 4.20 × 2.70 m; **lounge WC** 2.28 × 2.70 m.

## Sketch

Facing the house from the street; distances on the right are from the house front.

```
┌───────────────────────┐ ┌────────────┐ ┌──────────────────────┬───┐  11.32
│                       │ │            │ │    BBQ LOUNGE        │ ↑ │
│  SLOPING ROOF over    │ │   KINTAL   │ │  under the SOLAR     │ s │
│  the living room      │ │  (open)    │ │  CANOPY (30 panels)  │ t │
│  (falls to the garden)│ │            │ │                      │ a │
│                       │ └────────────┘ │   table for 10       │ i │   7.00
│                       │ ▒ planters ▒   │   sofas              │ r │
├──────────────┬────────┤                │                      │   │   5.70
│ LOUNGE STORE │LOUNGE  ◄  SUN TERRACE   │                      ├───┤
│ (bar, hatch) │  WC    │   (open)       │               counter│   │
├──── hatch ───┴────────┤                │               + sink │   │   2.60
│  ROOF GARDEN          │                │              cupboard│   │
│  ▒▒ beds ▒▒  ▒▒ beds ▒│                │                      │   │
└───────────────────────┘                │                      │   │   0.00
│ ─ ─ ─ ─ ─ ─ ─ ─ ─ loggia roof (thin slab, not walkable) ─ ─ ─ ─ ─ ─ ─│  −1.50
```

```yaml
level: 2
ffl_above_street: { value: 6.55, status: proposed }   # upper floor +3.35 plus 3.20
floor_to_floor: { value: 3.00, status: proposed }     # the pavilion: 2.80 m walls, ~2.70 m clear
ceiling_height: { value: 2.70, status: proposed }
floor_openings: { value: [{ x: [16.12, 17.32], y: [5.86, 10.62] }], status: proposed }   # the outdoor stair arrives through the lounge floor at its north end
sloped_part:   # the roof over the double-height living room, starting at this level's floor
  area: { value: { x: [0.00, 6.88], y: [5.70, 11.32] }, status: proposed }
  form: { value: "single slope falling toward the garden (~16°)", status: proposed }
  falls_to: { value: north, status: proposed }
  rise: { value: 1.60, status: proposed }    # high edge against the pavilion's back wall
  gutter: { value: "along the back edge over the deck; downpipe to the fruit-tree planter", status: proposed }
rooms:   # origin = interior SW corner, size = [width_x, depth_y]
  - { id: roof_garden, name: "Roof garden (planter beds, loungers)", outdoor: true, origin: { value: [0.00, 0.00], status: proposed }, size: { value: [7.00, 2.60], status: proposed } }
  - { id: lounge_store, name: "Lounge store (bar fridge, ice, cushions, grill tools; serving hatch)", origin: { value: [0.20, 2.80], status: proposed }, size: { value: [4.20, 2.70], status: proposed } }
  - { id: lounge_wc, name: Lounge WC (for guests), origin: { value: [4.52, 2.80], status: proposed }, size: { value: [2.28, 2.70], status: proposed } }
  - { id: roof_terrace, name: Sun terrace, outdoor: true, origin: { value: [7.00, 0.00], status: proposed }, size: { value: [4.20, 6.80], status: proposed } }
  - { id: bbq_lounge, name: BBQ lounge (under the solar canopy), origin: { value: [11.20, 0.00], status: proposed }, size: { value: [6.12, 11.32], status: proposed } }
overhangs: { value: [{ x: [0.00, 17.32], y: [-1.50, 0.00] }], status: proposed }   # the loggia's ceiling: a thin roof slab, not walkable
bbq_lounge:
  cover: { value: "solar canopy: 30 panels on a teak-tone slatted frame, 3.00 m up, on six posts standing on the roof slab", status: proposed }
  guard: { value: "solid, not glass, kid-safe", status: settled }
  guard_height: { value: 1.30, status: settled }
  pergola_height: { value: 3.00, status: proposed }
  columns: { value: [[11.20, 0.00, 11.40, 0.20], [17.12, 0.00, 17.32, 0.20], [11.20, 5.56, 11.40, 5.76], [17.12, 5.56, 17.32, 5.76], [11.20, 11.12, 11.40, 11.32], [17.12, 11.12, 17.32, 11.32]], status: proposed }
  columns_to_ground: { value: false, status: proposed }   # the posts stand on the roof slab
  access: { value: "the outdoor stair arrives at its north end; the sun terrace and the roof garden open off its west side", status: proposed }
  kit: { value: "built-in counter with a sink along the east guard; weatherproof cupboard; space for a portable grill; power and lighting under the canopy; roof tap with a hose and a telescopic brush for the panels", status: proposed }
fixtures:
  - { type: bbq_counter, from: [16.60, 0.40], to: [17.20, 3.40], sink: true, note: "along the east boundary guard", status: proposed }
  - { type: bbq_cupboard, from: [16.60, 3.50], to: [17.20, 4.40], note: "weatherproof: cushions and grill tools", status: proposed }
doors:   # wall = side of the named room; offset from that wall's west/south end (README)
  defaults: { height: 2.40, width: 0.90, style: "flush, hidden frame, wall colour", status: proposed }
  list:
    - { room: lounge_store, wall: south, offset: 0.30, type: hinged, swing: out, to: roof_garden, status: proposed }
    - { room: lounge_wc, wall: east, offset: 0.90, type: hinged, swing: out, to: roof_terrace, status: proposed }
windows:
  list:
    - { room: lounge_store, wall: south, offset: 1.60, width: 2.20, height: 1.10, sill: 0.90, type: window, to: roof_garden, note: "serving hatch onto the roof garden", status: proposed }
    - { room: lounge_wc, wall: south, offset: 0.70, width: 0.80, height: 0.50, sill: 1.70, type: frosted_strip, status: proposed }
  mechanical_extract: { value: [lounge_wc], status: proposed }
outdoor:
  - { id: garden_bed_west, type: planter, box: [1.00, 1.00, 3.20, 1.60], height: 0.60, note: "herbs and bougainvillea, 1.0 m back from the guards; greywater drip", status: proposed }
  - { id: garden_bed_east, type: planter, box: [3.80, 1.00, 6.00, 1.60], height: 0.60, note: "low shrubs; greywater drip", status: proposed }
  - { id: terrace_planter, type: planter, box: [7.40, 5.20, 10.80, 5.80], height: 0.60, note: "planter bench 1.0 m back from the north guard", status: proposed }
  - { id: lounge_planter, type: planter, box: [11.60, 9.60, 15.60, 10.20], height: 0.60, note: "1.0 m back from the garden guard; herbs and bougainvillea", status: proposed }
```
