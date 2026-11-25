# Floor 0 — Main floor (the parents' home and the family rooms)

_Proposed 2026-11-25 (Design 4). Revised the same day at the owner's request:
- no sunken garden: the whole back is garden at this floor's level;
- no kintal: the living room's side runs straight across to the parents' bedroom wall;
- the kitchen lines that wall, and the dining table runs north–south where the kitchen used to be.

The owner decided those changes; every measurement stays `proposed`._

## Description

The family floor and the parents' home, **step-free from the car to the bed**. It sits 0.15 m above the street; the carport floor rises gently (about 2.6 %) to meet it, so there is no step and no visible ramp.

- **Arrival:** two cars park side by side in the carport under the front left of the house (6.80 m wide, no column between them). The **front door**, solid wood-look in a dark **basalt wall**, is at the back of the carport, under cover.
- **One big open room** runs from the west party wall to the parents' bedroom wall. The living room, the kitchen and the dining room flow into each other, with only a column where the living room's corner was.
  - **Living room (west):** you step in under the upper gallery (2.70 m), then the room opens up to **double height** under a ceiling that slopes up toward the house.
    - **Glass:** tall glass to the garden, and high glass on its east side, above the kitchen's flat roof, for morning light. The top panes of both open on still nights.
    - **Stair:** the open stair runs along the blind west party wall, up to the bedrooms and down to the basement, with a solid kid-safe guard and a gate at the top of the basement flight.
  - **Kitchen (east, on the garden side):** single height, 4.20 × 4.12 m.
    - **The run:** the whole wall shared with the parents' bedroom is a 4.12 m run. Tall units (fridge-freezer, oven tower, pantry cupboard) at the dining end, then the cooktop under a hood, the dishwasher and deep drawers.
    - **The island:** 1.00 × 2.40 m, running north–south, with the sink facing the living room and three stools on its west side.
    - **Outside:** wide glass doors open onto the deck.
  - **Dining room (east, toward the street):** a table for 8 running **north–south**, in line with the island. There is a full-height sideboard and coffee station on the east wall, with the **walk-in pantry** and the **laundry** behind. It has no window of its own: its light comes from the kitchen's garden doors and the living room (open question 6).
- **The parents' wing (east):** a short private hall from the dining room leads to:
  - the **guest WC**;
  - the parents' **office / hobby room** on the street;
  - their **bedroom** on the garden, with a sliding door straight onto the deck;
  - the **walk-in closet** and the **accessible bath** (curbless shower, two basins, WC, grab-bar blocking).

  The bedroom's west wall is the back of the kitchen run, so it is built as an insulated double wall.
- **Deck and garden:** a 2.00 m deck across the **whole back**, level with the floor, under a teak-tone pergola, then the lawn. A long deep basalt planter of **mango and banana** trees runs along the back wall, on greywater drip.
- **Guest stair:** outdoor, along the east boundary, from its own gate on the street, up to the upper landing and on to the roof terrace.

## Rooms

- **Living room** 6.60 × 6.62 m (double height except the 1.20 m entry strip under the gallery).
- **Kitchen** 4.20 × 4.12 m; **dining** 4.20 × 4.28 m (open to each other and to the living room); **pantry** 1.80 × 2.20 m; **laundry** 2.28 × 2.20 m.
- **Parents' bedroom** 5.72 × 3.60 m; **walk-in closet** 1.76 × 3.98 m; **bath** 2.52 × 3.74 m.
- **Parents' office** 3.20 × 3.10 m; **guest WC** 1.20 × 1.50 m; **hall** 1.20 × 5.58 m.

## Sketch

Facing the house from the street; distances on the right are from the house front.

```
┌──────────────────────────────────────────────────────────────┐  15.82
│ ▒▒ mango · banana · mango · banana · mango ▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒ │
│                         LAWN                                 │
│ ═══════════════ deck 2.00 (step-free), pergola ════════════  │  11.32
├────────────────────┬─[glass doors]──────┬────────────────────┤
│ ↓ stair (up and    │    KITCHEN    ║▓▓▓▓│   PARENTS' BEDROOM │
│S  down)            │  ┌──┐ island  ║cook│                    │
│T  LIVING           :  │▓▓│ (sink)  ║top │                    │
│A  double height    :  │▓▓│         ║    │                    │
│I                   :  └──┘         ║tall├──┬───────┬─────────┤   7.40
│R                   │               ║    │H │WALK-IN│PARENTS' │
│                    :    DINING   ▐ │    │A │CLOSET │ BATH    │
│ ─ ─ ─ ─ ─ ─ ─ ─ ─  :   ┌──┐table ▐ ◄────┤L │       │         │
│ entry  ▲door       │   │  │for 8 ▐ │    │L ├───────┴─┐ guest  │   3.66
├────────────────────┤   └──┘          │  │  │ OFFICE  │ stair  │
│  CARPORT           ├────────┬────────┤WC│  │(parents)│  ↑     │
│  car A     car B   │ PANTRY │LAUNDRY │  │  │         │        │
└────────────────────┴────────┴────────┴──┴──┴─────────┴────────┘   0.00
  ░░░ carport gate ░░░  ▒▒▒▒▒▒ front planter ▒▒▒▒▒▒   ░gate░       −1.50
  ║▓ = the kitchen's run on the parents' bedroom wall; ▐ = dining sideboard
```

```yaml
level: 0
ffl_above_street: { value: 0.15, status: proposed }
floor_to_floor: { value: 3.20, status: proposed }
ceiling_height: { value: 2.70, status: proposed }
accessibility:
  step_free: { value: true, status: settled }               # parents, from the car to the bed
  carport_slope: { value: "the carport floor rises ~2.6 % from the street to the front door", status: proposed }
  door_clear_width: { value: 0.90, status: proposed }
  curbless_showers: { value: true, status: proposed }
  grab_bar_blocking: { value: true, status: proposed }
double_height:
  zone: { value: { x: [0.20, 6.80], y: [5.70, 11.12] }, status: proposed }
  ceiling: { value: "slopes up from ~6.2 m at the garden glass to ~7.8 m at the gallery", status: proposed }
  stack_ventilation: { value: "the top panes of the garden glass and of the high east glass open (top-hung, motorised) on still nights", status: proposed }
drains_through_ceiling_below: { value: [kitchen, laundry, guest_wc], status: proposed }   # over the basement flex room (the island sink and the run on the east wall), the pump room and the store, in boxed runs; the parents' bath stacks over the shower room
rooms:   # origin = interior SW corner, size = [width_x, depth_y]
  - { id: living_room, name: "Living room (double height)", faces: garden, origin: { value: [0.20, 4.50], status: proposed }, size: { value: [6.60, 6.62], status: proposed } }
  - { id: kitchen, name: "Kitchen (a run on the parents' bedroom wall, island)", faces: garden, origin: { value: [7.00, 7.00], status: proposed }, size: { value: [4.20, 4.12], status: proposed } }   # 2026-11-25: where the kintal was (owner)
  - { id: dining, name: Dining room (where the kitchen was), origin: { value: [7.00, 2.52], status: proposed }, size: { value: [4.20, 4.28], status: proposed } }
  - { id: pantry, name: Walk-in pantry, origin: { value: [7.00, 0.20], status: proposed }, size: { value: [1.80, 2.20], status: proposed } }
  - { id: laundry, name: "Laundry (washer, dryer, sink, ironing)", origin: { value: [8.92, 0.20], status: proposed }, size: { value: [2.28, 2.20], status: proposed } }
  - { id: hall, name: Parents' hall, origin: { value: [11.40, 1.82], status: proposed }, size: { value: [1.20, 5.58], status: proposed } }
  - { id: guest_wc, name: Guest WC, origin: { value: [11.40, 0.20], status: proposed }, size: { value: [1.20, 1.50], status: proposed } }
  - { id: office, name: Parents' office / hobby room, faces: street, origin: { value: [12.72, 0.20], status: proposed }, size: { value: [3.20, 3.10], status: proposed } }
  - { id: main_closet, name: Parents' walk-in closet, origin: { value: [12.72, 3.42], status: proposed }, size: { value: [1.76, 3.98], status: proposed } }
  - { id: main_bath, name: "Parents' bath (accessible: curbless shower, 2 basins, WC)", origin: { value: [14.60, 3.66], status: proposed }, size: { value: [2.52, 3.74], status: proposed } }
  - { id: main_bedroom, name: Parents' bedroom, faces: garden, origin: { value: [11.40, 7.52], status: proposed }, size: { value: [5.72, 3.60], status: proposed } }
kitchen:
  layout: { value: "a 4.12 m run on the wall shared with the parents' bedroom: tall units (fridge-freezer, oven tower, pantry cupboard), cooktop under a hood, dishwasher, deep drawers; a 1.00 x 2.40 m island running north-south with the sink and 3 stools; a full-height sideboard and coffee station in the dining room; the walk-in pantry", status: proposed }
  sink: { value: "in the island, facing the living room", status: proposed }
  hood_vent: { value: "ducted up through the kitchen's flat roof", status: proposed }
  roof: { value: "single height under a flat cool roof; the living room's high east glass looks over it", status: proposed }
  bedroom_wall: { value: "insulated double wall between the kitchen run and the parents' bedroom (sound, smells, plumbing)", status: proposed }
  dining_seats: { value: 8, status: proposed }
fixtures:
  - { type: kitchen_counter, from: [10.60, 7.00], to: [11.20, 8.80], facing: west, note: "tall units: fridge-freezer, oven tower, pantry cupboard", status: proposed }
  - { type: kitchen_counter, from: [10.60, 8.80], to: [11.20, 11.12], facing: west, note: "cooktop under a hood, dishwasher, deep drawers", status: proposed }
  - { type: kitchen_island, from: [8.40, 7.90], to: [9.40, 10.30], facing: west, seats: 3, note: "the sink, facing the living room; stools on the west side", status: proposed }
  - { type: kitchen_counter, from: [10.60, 2.52], to: [11.20, 4.80], facing: west, note: "dining sideboard and coffee station: more cabinets", status: proposed }
  - { type: dining_table, center: [8.70, 4.40], size: [1.00, 2.40], facing: east, seats: 8, note: "north-south, in line with the island", status: proposed }
doors:   # wall = side of the named room; offset from that wall's west/south end (README)
  defaults: { height: 2.40, width: 0.90, style: "flush, hidden frame, wall colour", status: proposed }
  list:
    - { room: living_room, wall: south, offset: 4.40, width: 1.00, type: front_entry, to: carport, note: "front door at the back of the carport, under cover", status: proposed }
    - { room: kitchen, wall: west, offset: 0.00, width: 4.12, height: 3.00, type: opening, to: living_room, note: "the kitchen is open to the living room", status: proposed }
    - { room: kitchen, wall: south, offset: 0.00, width: 3.40, height: 3.00, type: opening, to: dining, note: "open to the dining room; the tall units end against a short wall", status: proposed }
    - { room: dining, wall: west, offset: 1.98, width: 2.30, height: 3.00, type: opening, to: living_room, note: "dining open to the living room", status: proposed }
    - { room: pantry, wall: north, offset: 0.45, type: pocket, to: dining, status: proposed }
    - { room: laundry, wall: north, offset: 0.70, type: pocket, to: dining, status: proposed }
    - { room: dining, wall: east, offset: 2.43, type: pocket, to: hall, note: "into the parents' wing", status: proposed }
    - { room: guest_wc, wall: north, offset: 0.15, type: pocket, to: hall, status: proposed }
    - { room: office, wall: west, offset: 2.00, type: hinged, swing: in, to: hall, status: proposed }
    - { room: main_bedroom, wall: south, offset: 0.15, width: 1.00, type: pocket, to: hall, status: proposed }
    - { room: main_closet, wall: north, offset: 0.40, type: pocket, to: main_bedroom, status: proposed }
    - { room: main_closet, wall: east, offset: 2.80, type: pocket, to: main_bath, status: proposed }
    - { room: main_bath, wall: north, offset: 0.80, width: 1.00, type: pocket, to: main_bedroom, note: "straight from the bed to the bath at night", status: proposed }
windows:
  glass: { value: "laminated solar-control glass, dark bronze marine-grade aluminium frames, insect and dust screens", status: proposed }
  list:
    - { room: living_room, wall: north, at_x: 1.60, width: 5.00, height: 5.90, sill: 0.00, type: slider_wall, to: rear_deck, note: "double height: sliding below, top panes open for stack ventilation", status: proposed }
    - { room: living_room, wall: east, at_y: 7.20, width: 3.70, height: 2.50, sill: 3.40, type: window, note: "high glass in the double height, above the kitchen's roof: morning light; top panes open", status: proposed }
    - { room: kitchen, wall: north, offset: 0.30, width: 2.40, height: 2.40, sill: 0.00, type: slider, to: rear_deck, note: "wide glass doors onto the deck", status: proposed }
    - { room: pantry, wall: south, offset: 0.40, width: 1.00, height: 0.50, sill: 1.70, type: frosted_strip, status: proposed }
    - { room: laundry, wall: south, offset: 0.50, width: 1.20, height: 0.50, sill: 1.70, type: frosted_strip, status: proposed }
    - { room: guest_wc, wall: south, offset: 0.20, width: 0.80, height: 0.50, sill: 1.70, type: frosted_strip, status: proposed }
    - { room: office, wall: south, offset: 0.40, width: 2.40, height: 2.50, sill: 0.00, type: slider, screen: composite_slats, status: proposed }
    - { room: main_bedroom, wall: north, offset: 1.70, width: 2.80, height: 2.50, sill: 0.00, type: slider, to: rear_deck, status: proposed }
  mechanical_extract: { value: [main_bath, guest_wc, pantry, laundry], status: proposed }
finishes:
  value: { value: "light stone-look porcelain in the living areas, kitchen, dining and baths; wood-look porcelain in the bedrooms, closets, offices and the den; smooth warm-white lime plaster", status: proposed }
  floor_private: { value: "wood-look porcelain", rooms: [main_bedroom, main_closet, office, owner_bedroom, owner_closet, bedroom_3, bedroom_4, brother_entry, brother_bedroom, brother_closet, office_1, office_2, entertainment], status: proposed }
cooling:
  ceiling_fans: { value: [living_room, kitchen, dining, main_bedroom, office], status: proposed }
  split_ac: { value: [main_bedroom, office], outdoor_units: roof, status: proposed }
stairs:
  - id: main_stair
    type: { value: "straight, open, along the west party wall inside the living room; the basement flight runs directly below the upper one", status: proposed }
    flight_width: { value: 1.20, status: proposed }
    tread: { value: 0.28, status: proposed }
    rises: { value: south, status: proposed }   # foot by the garden glass, top at the upper gallery
    flight: { value: "up: 18 risers of 0.178, 17 treads of 0.28 (4.76 m); down: 17 risers of 0.176, from y 5.70 to the foot at y 10.18 in the basement", status: proposed }
    box_interior: { value: { x: [0.20, 1.40], y: [5.70, 10.46] }, status: proposed }
    in_room: { value: living_room, status: proposed }
    open_side_guard: { value: { height: 1.00, style: "solid, kid-safe" }, status: proposed }
    basement_flight_gate: { value: "self-closing gate at the top of the basement flight, by the entry", status: proposed }
  - id: guest_stair
    type: { value: "outdoor, straight, along the east boundary, from its own street gate to the upper landing", status: proposed }
    box: { value: { x: [16.12, 17.32], y: [-1.30, 3.46] }, status: proposed }   # 18 risers of 0.178, 17 treads of 0.28
    rises: { value: north, status: proposed }
    tread: { value: 0.28, status: proposed }
    goes_to_level: { value: 1, status: proposed }
    purpose: { value: "guests reach the roof lounge without entering the house", status: settled }
screens:   # teak-tone slats and basalt cladding (kind: basalt); z above this floor (the street is at -0.15)
  # the dark basalt base: the street wall of the main floor, cut around the high slot windows and the office slider
  - { id: base_low, kind: basalt, from: [6.80, -0.03], to: [13.12, -0.03], z0: -0.15, z1: 1.66, status: proposed }
  - { id: base_pier_1, kind: basalt, from: [6.80, -0.03], to: [7.36, -0.03], z0: 1.66, z1: 2.24, status: proposed }
  - { id: base_pier_2, kind: basalt, from: [8.44, -0.03], to: [9.38, -0.03], z0: 1.66, z1: 2.24, status: proposed }
  - { id: base_pier_3, kind: basalt, from: [10.66, -0.03], to: [11.56, -0.03], z0: 1.66, z1: 2.24, status: proposed }
  - { id: base_pier_4, kind: basalt, from: [12.44, -0.03], to: [13.12, -0.03], z0: 1.66, z1: 2.24, status: proposed }
  - { id: base_top, kind: basalt, from: [6.80, -0.03], to: [13.12, -0.03], z0: 2.24, z1: 3.00, status: proposed }
  - { id: base_office_head, kind: basalt, from: [13.12, -0.03], to: [15.56, -0.03], z0: 2.54, z1: 3.00, status: proposed }
  - { id: base_office_pier, kind: basalt, from: [15.56, -0.03], to: [16.12, -0.03], z0: -0.15, z1: 3.00, status: proposed }
  # the carport's walls: basalt around the front door and along the pantry side
  - { id: carport_back_1, kind: basalt, from: [0.00, 4.27], to: [4.56, 4.27], z0: -0.15, z1: 3.00, status: proposed }
  - { id: carport_back_2, kind: basalt, from: [5.64, 4.27], to: [6.80, 4.27], z0: -0.15, z1: 3.00, status: proposed }
  - { id: carport_door_head, kind: basalt, from: [4.56, 4.27], to: [5.64, 4.27], z0: 2.44, z1: 3.00, status: proposed }
  - { id: carport_side, kind: basalt, from: [6.77, -0.00], to: [6.77, 4.30], z0: -0.15, z1: 3.00, status: proposed }
outdoor:
  - { id: rear_garden, from: [0.00, 11.32], to: [17.32, 15.82], note: "lawn across the whole back (2026-11-25: no sunken garden)", status: proposed }
  - { id: rear_deck, from: [0.00, 11.32], to: [17.32, 13.32], depth: { value: 2.00, status: proposed }, level: 0.15, step_free: true, pergola: { post_spacing: 3.50 }, note: "full width, level with the floor; teak-tone pergola", status: proposed }
  - { id: fruit_planter, type: planter, box: [0.40, 14.40, 16.92, 15.60], height: 0.75, trees: [mango, banana, mango, banana, mango], note: "one long deep basalt planter along the back boundary wall; greywater drip", status: proposed }
  - { id: front_planter, type: planter, box: [7.20, -1.20, 15.80, -0.60], height: 0.40, note: "low shrubs along the street", status: proposed }
```
