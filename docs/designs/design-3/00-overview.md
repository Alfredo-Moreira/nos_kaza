# Overview: Design 3 (Kintal)

_Proposed 2026-11-24 by Claude, from everything the family settled while describing Designs 1 and 2, and from new research ([design-3-research.md](../../research/design-3-research.md)). **Every choice here is `proposed`** for the family to accept, change or reject. Only the facts shared with the other designs (lot, people, needs) are `settled`. Items to decide are in `open-questions.md`._

## Idea

**A family house built around a *kintal***, the Kriolu word for the family yard: a planted courtyard in the middle of the house, open to the sky and to the back garden. The living room, the kitchen and the parents' bedroom all look into it, so every main room has two sides open to the air, and the trade wind can pass through whichever way the lot turns out to face.

Three ideas carry it:

1. **The kintal.** A 4.20 × 4.32 m courtyard with bananas in a basalt planter (they like the shelter from the wind). Glass on three sides; the fourth side opens onto the deck and the garden.
2. **One floor per generation, and a roof for everyone.**
   - **Main floor:** the parents' step-free home: their suite, their office, and the shared living, dining and kitchen.
   - **Upper floor:** the brother's wing (suite, office, flex room for a future child) and the **owner's lockable wing** (bedroom, bath, office behind one keypad door).
   - **Roof terrace:** a shaded **BBQ lounge**, a sun terrace, a small **entertainment room** and a **guest WC**. Guests climb straight up the outdoor stair from the gate and never enter the house; the family joins the same stair from the upper landing.
3. **A solar canopy as a second roof.** 30 panels on a floating canopy shade the lounge and the roof slab under it, the hottest surface of any house in Praia (the idea behind Kéré's double roofs). It is also what makes the house recognisable from the street.

**Look:** "warm modern", as the brand says: *Stone, lime and sun*.
- **Base:** a dark basalt base.
- **Body:** a calm lime-white body, with a **deep full-width loggia** on the upper floor behind a teak-tone slat veil.
- **Carport:** the carport tucked under it, with no column between the cars.
- **Top:** the canopy and a small rendered sky room.

## What is different from Designs 1 and 2

| | Kada Un | Morabeza | **Kintal** |
|---|---|---|---|
| Shape | three stacked apartments | one shared house, side parking | **one family house around a courtyard** |
| Cars | basement garage + ramp | carport front right | **carport front left, under the house, no column between the cars** |
| Basement | yes (garage) | yes (offices, cinema) | **none: only the buried cistern** |
| BBQ | first-floor terrace | lounge over the back rooms | **rooftop lounge under a solar canopy, with its own WC and entertainment room** |
| Owner | own apartment | front suite | **lockable wing with bath and office** |
| Gross area | ~640 m² | ~470 m² | **~330 m²: under the 600 m² allowed by right** |

## Who lives where

- **Parents (65–70):** main floor, step-free from the car: bedroom on the garden and the courtyard, walk-in closet, accessible bath (curbless shower, two basins), office or hobby room on the street.
- **Brother (full-time):** upper floor, back right: bedroom over the garden and the courtyard, walk-in closet, bath; his office at the front; the flex room next to it can become a child's room.
- **Owner (visits on vacations):** upper floor, over the carport: one lockable door off the gallery leads to his bedroom, bath and office. Keypad lock, his own AC, remote water shut-off: see `floors/01-upper.md`.
- **Guests:** the outdoor stair from the street gate to the roof lounge.

## Site and main floor

Facing the house from the street; distances on the right are from the house front (the street line is at −1.50).

```
┌────────────────────┬──────────────┬─────────────────────┬────┐  15.82  back boundary
│ ▒▒ fruit-tree planter: mango · banana · mango · banana ▒▒▒▒▒│
│                         GARDEN  (lawn)                     │
│ ══════════ deck 2.00 (step-free) ═════════════════════════ │  13.32
├────────────────────┐              ┌─────────────────────────┤  11.32  back wall
│ S                  │   KINTAL     │  PARENTS' BEDROOM       │
│ T   LIVING ·       │  courtyard   │                         │
│ A   DINING         │  open to sky │ ┌────────┬──────────────┤   7.40
│ I   double height  │  and garden  │H│ WALK-IN│  PARENTS'    │
│ R   sloping ceiling│ ▓ bananas ▓  │A│ CLOSET │  BATH        │
│                    ├──────────────┤L│        │              │
│                    │  KITCHEN     │L│        ├──────────────┤   3.66
│   ▲ front door     │  island      │ ├────────┴───┐ guest    │
├────────────────────┤              │ │  OFFICE    │ stair    │
│   CARPORT          ├──────┬───────┤ │ (parents)  │ ↑ (out-  │
│   2 cars, no column│PANTRY│UTILITY│W│            │  door)   │
│   6.80 wide        │      │laundry│C│            │          │
└────────────────────┴──────┴───────┴─┴────────────┴──────────┘   0.00  house front
░░ carport gate ░░░░░░  ▒▒ front planter ▒▒▒▒▒▒▒▒▒▒   ░ gate ░     −1.50  street line
                  buried 20 m³ cistern under the utility room
```

```yaml
design:
  id: design-3
  name: { value: "Kintal", status: proposed }   # Kriolu for the family yard; spelling for the parents to confirm (open question 1)
  summary: { value: "A family house around a garden courtyard: a step-free main floor, a lockable owner's wing and a rooftop lounge under a solar canopy", status: proposed }
  stage: { value: ready, status: settled }   # draft = still being described; plan = 2D only; ready = 2D + 3D
site:
  location: { value: "Cidadela, Praia, Santiago, Cape Verde", status: settled }
  lot_size: { value: [17.32, 17.32], status: settled }
  lot_origin: { value: [0.00, -1.50], status: proposed }   # lot SW corner (street line) relative to the house origin
  front_strip: { value: 1.50, status: proposed }           # as Designs 1 and 2; confirm with the Câmara
  north_angle: { value: 0, status: proposed }              # unknown; the design works with the street facing any way
  slope: { value: flat, status: settled }
  street_side: { value: south, status: settled }
  neighbours: { value: [east, west, north], status: settled }
  street_traffic: { value: quiet, status: settled }
footprint:
  rule: { value: "full width between the side boundaries; carport under the front left; a courtyard cut into the middle, open to the garden; 4.50 m rear garden", status: proposed }
  polygon: { value: [[0.00, 0.00], [17.32, 0.00], [17.32, 11.32], [0.00, 11.32]], status: proposed }   # the courtyard and carport are cut out of this rectangle
  building_depth: { value: 11.32, status: proposed }
  rear_garden_depth: { value: 4.50, status: settled }      # as both other designs (owner's call)
  coverage_m2: { value: 178, status: proposed }            # ~59 % of the 300 m² lot (PDM cap 80 %)
  gross_area_m2: { value: 330, status: proposed }          # main ~150 + upper ~145 + sky room ~35; under the 600 m² allowed by right
structure:
  system: { value: "reinforced concrete frame, block infill; three bays across the lot (6.80, 4.40, 6.12 m)", status: proposed }
  exterior_wall: { value: 0.20, status: proposed }
  interior_wall: { value: 0.12, status: proposed }
  slab: { value: 0.20, status: proposed }
  floor_to_floor: { value: 3.20, status: proposed }        # main and upper; the roof terrace pavilion is 3.00
  ceiling_clear: { value: 2.70, status: proposed }
  main_floor_raise: { value: 0.15, status: proposed }      # the carport floor rises gently to it: step-free
  carport_span: { value: "6.80 m deep beam in the upper floor's front and back walls; one corner column; no column between the cars", status: proposed }
  basement: { value: false, status: proposed }             # only the buried cistern is dug
roof:
  type: { value: "flat roof terrace over the upper floor; a single slope over the double-height living room; a solar canopy over the BBQ lounge; a flat service roof over the sky room", status: proposed }
  use: { value: "social (BBQ lounge, sun terrace, sky room) and service (tanks, solar water heating, AC, Starlink)", status: proposed }
  access: { value: "the outdoor guest stair from the street gate; the family joins it from the upper-floor landing through a lockable glass door", status: proposed }
floors:
  - { level: 0, name: main, occupant: parents, file: floors/00-main.md, status: proposed }
  - { level: 1, name: upper, occupant: "brother and owner", file: floors/01-upper.md, status: proposed }
  - { level: 2, name: terrace, occupant: shared, file: floors/02-terrace.md, status: proposed }
  - { level: roof, name: roof, occupant: shared, file: floors/03-roof.md, status: proposed }
program:
  units: { value: "one family house; the owner's wing locks", status: proposed }
  courtyard: { value: "kintal: 4.20 x 4.32 m, open to the sky and the garden; bananas in a basalt planter; glass from the living room, kitchen and parents' bedroom", status: proposed }
  main_floor_rooms: { value: [living_dining_double_height, kitchen, pantry, utility_laundry, guest_wc, parents_suite_with_walk_in_closet, parents_office], status: proposed }
  upper_floor_rooms: { value: [owner_wing, brother_suite, brother_office, flex_room, shared_bath, storage, linen], status: proposed }
  roof_terrace: { value: [bbq_lounge_under_solar_canopy, sun_terrace, entertainment_room, lounge_wc, battery_room], status: proposed }
  offices_with_daylight: { value: "owner's and brother's, both on the street; the parents' office too", status: proposed }
  internal_stair: { value: "one open straight stair along the west party wall inside the double-height living room, main to upper floor", status: proposed }
  guest_stair: { value: "outdoor, along the east boundary: gate -> landing on the upper floor -> BBQ lounge; the family joins at the landing", status: proposed }
  lift: { value: false, status: settled }
  laundry: { value: "main floor, in the utility room with the pump", status: proposed }
  garden: { value: "lawn, a 2.00 m step-free deck across the back, fruit trees in a long deep planter along the back wall", status: proposed }
parking:
  level: { value: ground, status: proposed }
  arrangement: { value: "two cars side by side in a carport under the front left of the house; a third car on the street", status: proposed }
  cars: { value: 2, status: settled }
  street_parking: { value: "third car", status: settled }
  bay: { value: { x: [0.00, 6.80], y: [-1.50, 4.30] }, status: proposed }   # 6.80 wide x 5.80 deep; the upper floor and its loggia cover all of it
  cover: { value: "fully covered by the upper floor and its loggia", status: proposed }
  columns: { value: [[0.00, 0.00, 0.30, 0.30]], status: proposed }   # one corner column at the boundary; none between the cars
  door_clearance: { value: "0.95 m beside car A, 1.15 m between the cars, 0.70 m beside car B", status: proposed }
  gate: { value: "sliding teak-tone slat gate at the street line", status: proposed }
water:
  cistern_volume_m3: { value: 20, status: settled }        # 5-6 people x 30 days
  cistern: { value: "buried tank under the utility room and the front strip; a water truck fills it from the street; pump right above it", status: proposed }
  rooftop_tanks_l: { value: [2000, 2000], status: proposed }   # on the sky room roof, ~3 m above a normal roof: better gravity pressure
  booster_pump: { value: "small booster on the roof for the upper floor showers", status: proposed }
  greywater: { value: "showers, basins, washing machine -> surge tank in the utility room -> daily drip in the planters; kitchen to the sewer", status: proposed }
  rainwater: { value: "canopy, terraces and courtyard -> first-flush filter -> greywater tank and planters; overflow to the street network", status: proposed }
energy:
  solar_panels: { value: "30 on the solar canopy over the BBQ lounge (~13.5 kWp at 450 W); target 27 met whichever way north is", status: proposed }
  batteries: { value: "24 h backup in the battery room on the roof terrace: dry, only the roof slab above, no tanks over it", status: proposed }
  hot_water: { value: "solar water heating on the sky room roof: 2 collectors + 300 L, electric backup", status: proposed }
  starlink: { value: "one dish on the sky room roof; room for a second", status: proposed }
  cooling: { value: "cross-ventilation through the courtyard in every main room; ceiling fans; split AC in bedrooms, offices and the entertainment room", status: proposed }
climate:
  strategy: { value: "two-sided rooms around the courtyard (cross-ventilation); opening top panes in the double-height glass (stack backup on still nights); solar canopy shading the roof; deep slatted loggia on the street; cool white roof membrane", status: proposed }
style:
  concept: { value: "warm modern: lime-white body on a dark basalt base, a deep loggia behind teak-tone slats, a floating solar canopy, planted courtyard", status: proposed }
  exterior_materials: { value: ["lime / mineral render, warm off-white", "dark basalt base and planters", "teak-tone composite slats (aluminium core)", "dark bronze aluminium frames", "solid rendered 1.30 m guards"], status: settled }
  palette: { value: ["warm off-white render", "dark charcoal basalt", "teak-tone composite", "dark bronze frames", "planter green"], status: settled }
```
