# Floor 01 — First (Brother)

_Grilled 2026-11-23 via `/grill-house first floor`. Settled._

## Description

The brother's apartment. He lives here full-time, single now, possibly with a family later. Floor level is **+4.10 m** (0.90 + 3.20). It uses the **same zoning as the parents' floor**: open living/dining/kitchen on the garden side, bedrooms on the street side, wet rooms in the dark middle. Wet rooms are **stacked over the parents'** wherever possible to keep plumbing simple.

The floor also holds a **shared open area for family BBQs**. It is reached straight from the **shared stairwell**, and the brother's front door is off that same landing. The owner also asked us to consider using the space **above the front strip**, e.g. a **wrap-around balcony**.

Available area: interior 16.92 × 10.92 m (x 0.20 → 17.12, y 0.20 → 11.12) ≈ 185 m², including the strip over the car ramp. The stairwell takes about 13.5 m².

## Rooms

The brother's apartment takes everything left of the stair: about 10.80 × 10.92 m, ≈ 118 m². Every wet room sits **directly above its match on the ground floor**.

- **Main bedroom** (4.00 × 3.80, street side, onto the front balcony), with a **walk-in closet** and **en-suite** above the parents' main suite.
- **Second bedroom** (3.00 × 3.80, street side, onto the front balcony).
- **Office** at the **rear left** (3.20 × 2.70), with a garden view, away from the living noise.
- **Shared bathroom** (2.14 × 2.20) above the parents' bath 2, with **two doors**: a pocket door straight from **bedroom 2**, and one from the linen passage for everyone else. **Laundry** (2.14 × 1.48) is above the parents'.
- **Linen passage** (1.30 × 3.80) above the parents' foyer. It runs from the hall to the front, holds a built-in linen cupboard, has the **shared bathroom door** off it, and ends in a **glass door onto the front balcony**.
- **Guest WC** above the parents' guest WC.
- **Open living / dining / kitchen** (≈ 42 m²) on the garden side. The **kitchen is the same as the parents'**: an L against the rear and office-side walls, a sink window, a hood vented straight out the back, and an island seating 3. It sits directly above theirs. **Dining for 6**. A **lockable glass door** leads from the dining area to the BBQ area.
- **Main door** from the stair landing into the hall.
- **Finishes, doors, glass, cooling**: the **same as the parents' floor**, without the accessibility extras (grab-bar blocking). Doors stay 0.90 m wide.

## Shared BBQ area

An open, shared area for BBQs and relaxing. You reach it by **walking straight on from the shared stair landing**. The **brother's front door is to the left** of that landing. The stair box itself is the same 2.50 × 5.00 m section as on the ground floor. The **second floor does not cover the BBQ area**. Instead it gets **its own outdoor covering**. The **grill is optional and not built in** (portable).

- **Extent**: the area **behind the stair plus over the ramp**, at the back. About 6.00 × 5.80 m (35 m²), x 11.12 → 17.12, y 5.32 → 11.12, open to the garden.
- **Shared support** in the piece beside the stair at the front (x 13.74 → 17.12, y 0.20 → 5.20): a **WC for BBQ guests** (1.50 × 1.68, extract fan). An **outer storage room** (1.76 × 5.00, for chairs, grill, gas and cushions) opens onto the BBQ area. Through it is an **inner BBQ pantry** (1.50 × 3.20) with a fridge, prep counter and outlets.
- **Covering**: a **bioclimatic pergola** with aluminium louvres that tilt open for sun, air and smoke and close tight against rain. Dark bronze.
- **Fittings**: a spot for the portable grill at the back end, an optional gas bottle cage, an outdoor sink with tap and floor drain, a long table for 10–12, planters along the neighbour wall (greywater drip), warm wall lights, and outdoor power outlets.
- **Safety (children)**: the garden-side guard is **not glass**. It is **tall, about 1.30 m**, with **vertical** members only (nothing a child can climb), gaps of **0.09 m or less**, and planters kept away from it. A **1.80 m privacy screen** runs on the neighbour's side.
- **Walls integrated with the pergola** (owner's idea, confirmed): the neighbour-side screen is **vertical bronze aluminium louvre panels** carried on the pergola posts, and the garden-side guard uses the **same vertical profile**, so the whole BBQ enclosure reads as one structure.

## Balconies and guards

- **Front balcony**: the brother's own, 1.50 m deep over the front strip, **not connected** to the BBQ area. It has a **1.30 m vertical bronze guard** and **planter boxes on the inside** (kept off the guard), on greywater drip. It also shelters the parents' front steps below.
- **No rear balcony** on this floor. The rear floor-to-ceiling sliders get **French-balcony guards**, 1.30 m, in the same vertical bronze profile.
- The **stair landing opens into the BBQ area** through a 1.20 m opening with a **child gate**.

```yaml
level: 1
ffl_above_street: { value: 4.10, status: settled }
floor_to_floor: { value: 3.20, status: settled }
ceiling_height: { value: 2.70, status: settled }
usable_interior: { value: { x: [0.20, 17.12], y: [0.20, 11.12] }, status: proposed }
zoning:
  garden_side: { value: [living_kitchen], status: settled }
  street_side: { value: [bedrooms], status: settled }
  middle: { value: "baths, laundry, circulation", status: settled }
  stack_wet_rooms_over_ground: { value: true, status: settled }
program:
  bedrooms: { value: 2, status: settled }
  office: { value: true, status: settled }
  bathrooms: { value: [main_ensuite, shared_family_bath, guest_wc], status: settled }
  laundry: { value: true, status: settled }
kitchen: { value: "same as floors/00-ground.md kitchen (L + island seats 3, sink window, direct rear hood vent), stacked", dining_seats: 6, status: settled }
finishes: { value: "same as floors/00-ground.md (doors, glazing, floors, walls, ceilings, cooling) minus grab-bar blocking", status: settled }
shared_bbq_area:
  access: { value: "from the shared stair landing, not through the apartment", status: settled }
  grill: { value: "optional, portable, not built in", status: settled }
  extent: { value: { x: [11.12, 17.12], y: [5.32, 11.12] }, status: settled }   # ~35 m2
  support: { value: "guest WC + storage in the piece beside the stair (x 13.74-17.12, y 0.20-5.20)", status: settled }
  covered_by_second_floor: { value: false, status: settled }
  covering: { value: "bioclimatic louvred aluminium pergola, dark bronze", status: settled }
  fittings: { value: ["portable grill spot (rear end)", "optional gas bottle cage", "outdoor sink + floor drain", "table for 10-12", "planters on greywater drip", "warm wall lights", "outdoor power outlets"], status: settled }
  guard_garden_edge: { value: "not glass; vertical members only; gaps <= 0.09 m; no climbable elements", status: settled }
  guard_height: { value: 1.30, status: settled }    # "taller" for children
  neighbour_wall: { value: 1.80, status: settled }
  enclosure_style: { value: "neighbour screen + garden guard integrated with the pergola: vertical bronze aluminium louvres on the pergola posts", status: settled }
front_balcony:
  depth: { value: 1.50, status: settled }
  private_to: { value: brother, status: settled }
  connected_to_bbq: { value: false, status: settled }
rear_balcony: { value: false, status: settled }
entry:
  brother_main_door: { value: "off the shared stair landing, to the left", status: settled }
  landing_to_bbq: { value: "walk straight on from the landing into the shared area", status: settled }
rooms:   # origin = interior SW corner, size = [width_x, depth_y]; wet rooms stacked over ground floor
  - { id: main_bedroom, name: Main bedroom, faces: street, origin: { value: [0.20, 0.20], status: settled }, size: { value: [4.00, 3.80], status: settled } }
  - { id: main_closet, name: Main walk-in closet, origin: { value: [0.20, 4.12], status: settled }, size: { value: [2.70, 1.50], status: settled } }
  - { id: main_bath, name: Main en-suite, origin: { value: [0.20, 5.74], status: settled }, size: { value: [3.20, 2.56], status: settled } }
  - { id: bedroom_2, name: Second bedroom, faces: street, origin: { value: [4.32, 0.20], status: settled }, size: { value: [3.00, 3.80], status: settled } }
  - { id: shared_bath, name: Shared bathroom, origin: { value: [7.44, 0.20], status: settled }, size: { value: [2.14, 2.20], status: settled } }
  - { id: laundry, name: Laundry, origin: { value: [7.44, 2.52], status: settled }, size: { value: [2.14, 1.48], status: settled } }
  - { id: linen, name: Linen passage (hall -> front balcony; shared bath door; linen cupboard), origin: { value: [9.70, 0.20], status: settled }, size: { value: [1.30, 3.80], status: settled } }
  - { id: guest_wc, name: Guest WC, origin: { value: [3.52, 5.74], status: settled }, size: { value: [1.44, 1.60], status: settled } }
  - { id: hall, name: Hall (open to living; main door from stair landing), origin: { value: [3.02, 4.12], status: settled }, size: { value: [7.98, 1.10], status: settled } }
  - { id: office, name: Office, faces: garden, origin: { value: [0.20, 8.42], status: settled }, size: { value: [3.20, 2.70], status: settled } }
  - { id: living_kitchen, name: Open living / dining / kitchen, faces: garden, polygon: { value: "remainder of x 3.02-11.00, y 5.22-11.12 (~42 m2 + hall)", status: settled } }
  - { id: bbq_area, name: Shared BBQ area (open, pergola), shared: true, origin: { value: [11.12, 5.32], status: settled }, size: { value: [6.00, 5.80], status: settled } }
  - { id: bbq_wc, name: BBQ guest WC, shared: true, origin: { value: [13.74, 3.52], status: settled }, size: { value: [1.50, 1.68], status: settled } }
  - { id: bbq_storage_a, name: BBQ storage, shared: true, origin: { value: [15.36, 0.20], status: settled }, size: { value: [1.76, 5.00], status: settled } }
  - { id: bbq_storage_b, name: BBQ pantry (fridge, prep counter, outlets; via storage), shared: true, origin: { value: [13.74, 0.20], status: settled }, size: { value: [1.50, 3.20], status: settled } }
doors:   # wall = side of the named room; offset from that wall's west/south end (README)
  defaults: { height: 2.40, width: 0.90, style: "flush, hidden frame, wall colour", status: settled }
  list:
    - { room: hall, wall: east, offset: 0.05, width: 1.00, type: apartment_entry, to: shared_stair, status: settled }
    - { room: main_bedroom, wall: north, offset: 2.90, type: hinged, swing: in, to: hall, status: settled }
    - { room: main_bedroom, wall: north, offset: 1.00, type: pocket, to: main_closet, status: settled }
    - { room: main_closet, wall: north, offset: 0.90, type: pocket, to: main_bath, status: settled }
    - { room: bedroom_2, wall: north, offset: 1.90, type: hinged, swing: in, to: hall, status: settled }
    - { room: bedroom_2, wall: east, offset: 0.50, type: pocket, to: shared_bath, note: "same position as the parents' bedroom 2 -> bath 2 below", status: settled }
    - { room: linen, wall: north, offset: 0.00, width: 1.30, type: opening, to: hall, status: settled }
    - { room: linen, wall: west, offset: 0.60, type: pocket, to: shared_bath, status: settled }
    - { room: linen, wall: south, offset: 0.20, type: glass_door, to: front_balcony, status: settled }
    - { room: laundry, wall: north, offset: 0.55, type: hinged, swing: in, to: hall, status: settled }
    - { room: guest_wc, wall: south, offset: 0.27, type: hinged, swing: out, to: living, status: settled }
    - { room: office, wall: east, offset: 0.30, type: hinged, swing: in, to: living, status: settled }
    - { room: bbq_area, wall: west, offset: 0.88, type: glass_door, lockable: true, to: living_kitchen, status: settled }
    - { room: bbq_area, wall: south, offset: 0.50, width: 1.20, type: opening, child_gate: true, to: shared_stair, status: settled }
    - { room: bbq_wc, wall: north, offset: 0.30, width: 0.80, type: hinged, swing: out, to: bbq_area, status: settled }
    - { room: bbq_storage_a, wall: north, offset: 0.40, type: hinged, swing: out, to: bbq_area, status: settled }
    - { room: bbq_storage_a, wall: west, offset: 1.00, width: 0.80, type: opening, to: bbq_storage_b, status: settled }
windows:
  glass: { value: "laminated, solar-control coating, dark bronze frames", status: settled }
  list:
    - { room: office, wall: north, offset: 0.40, width: 2.40, height: 2.50, sill: 0.00, type: slider, guard: french_1.30, status: settled }
    - { room: living_kitchen, wall: north, at_x: 3.66, width: 4.00, height: 2.50, sill: 0.00, type: slider, guard: french_1.30, status: settled }
    - { room: living_kitchen, wall: north, at_x: 8.40, width: 1.60, height: 1.20, sill: 1.05, type: kitchen_window, status: settled }
    - { room: main_bedroom, wall: south, offset: 0.80, width: 2.40, height: 2.50, sill: 0.00, type: slider, to: front_balcony, screen: composite_slats, status: settled }
    - { room: bedroom_2, wall: south, offset: 0.60, width: 1.80, height: 2.50, sill: 0.00, type: slider, to: front_balcony, screen: composite_slats, status: settled }
    - { room: shared_bath, wall: south, offset: 0.27, width: 1.60, height: 0.60, sill: 1.60, type: frosted_strip, status: settled }
  mechanical_extract: { value: [guest_wc, laundry, bbq_wc], status: settled }
stairs:
  - { id: shared_stair, ref: "floors/00-ground.md#shared_stair", landing_level: 4.10, status: settled }
outdoor:
  - { id: front_balcony, from: [0.20, -1.50], to: [11.00, 0.00], guard: "1.30 m vertical bronze", planters: "inside, off the guard, greywater drip", status: settled }
```
