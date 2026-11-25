# Floor 0 — Main floor (the parents' home and the family rooms)

_Proposed 2026-11-24 (Design 3). Every value is `proposed`._

## Description

The family floor and the parents' home, **step-free from the car to the bed**. It sits 0.15 m above the street; the carport floor rises gently (about 2.6 %) to meet it, so there is no step and no visible ramp.

- **Arrival:** two cars park side by side in the carport under the front left of the house (6.80 m wide, no column between them). The **front door**, solid wood-look in a dark **basalt wall**, is at the back of the carport, under cover. A walk-in door in the carport gate, over the aisle between the cars, leads the same way (see "Walls and gates" in the overview).
- **The street front of the main floor** is clad in **dark basalt**, with a row of high slot windows (pantry, utility, guest WC) and the parents' office slider behind slats: a stone base under the white upper floor.
- **Entry and living room:** you step in under the upper gallery (2.70 m), and the room opens up to **double height** under a ceiling that slopes up toward the house. Tall glass on two sides: the **garden** to the north and the **kintal** (courtyard) to the east. The open stair climbs along the blind west party wall. The dining table sits by the kitchen opening.
- **Kintal (courtyard):** 4.20 × 4.32 m, open to the sky and to the garden, paved in light stone with a long basalt planter of **bananas** (sheltered from the trade wind), a bench and a slat-screened view to the deck. The living room, the kitchen and the parents' bedroom each have a sliding glass door onto it.
- **Kitchen:** 4.20 × 4.28 m, open to the dining area, with a window and a glass door onto the kintal. An L of counters (sink under the window, cooktop with a hood ducted up to the roof), an **island seating 3**, the **walk-in pantry** and the **utility room** (laundry, pump) behind it.
- **The parents' wing (east):** a short private hall from the kitchen leads to:
  - the **guest WC**;
  - the parents' **office / hobby room** on the street (slat-screened window);
  - their **bedroom**, on the garden and the kintal;
  - the **walk-in closet** and the **accessible bath** (curbless shower, two basins, WC, grab-bar blocking), entered from the bedroom.
- **Deck and garden:** a 2.00 m deck across the whole back, level with the floor (the parents walk straight out of their bedroom onto it), under a teak-tone pergola. A long deep basalt planter along the back wall holds **mango and banana** trees, on greywater drip.
- **Guest stair:** outdoor, along the east boundary, starting at its own gate on the street. It runs past the house to the upper landing and on up to the roof terrace.
- **Water:** the 20 m³ cistern is buried under the utility room and the front strip. A water truck fills it from the street; the pump sits right above it.

## Rooms

- **Living · dining** 6.60 × 6.62 m (double height except the 1.20 m entry strip under the gallery).
- **Kitchen** 4.20 × 4.28 m; **pantry** 1.80 × 2.20 m; **utility** 2.28 × 2.20 m.
- **Kintal** 4.20 × 4.32 m (outdoor).
- **Parents' bedroom** 5.72 × 3.60 m; **walk-in closet** 1.76 × 3.98 m; **bath** 2.52 × 3.74 m.
- **Parents' office** 3.20 × 3.10 m; **guest WC** 1.20 × 1.50 m; **hall** 1.20 × 5.58 m.

## Sketch

Facing the house from the street; distances on the right are from the house front.

```
┌────────────────────┐ ┌────────────┐ ┌────────────────────────┐  11.32
│ ↓ stair foot       │ │  KINTAL    │ │   PARENTS' BEDROOM     │
│S                   │ │ courtyard  │ │   5.72 x 3.60          │
│T   LIVING ·        ║ │ ▓bananas▓  ║ │   (garden + kintal)    │
│A   DINING          ║ │ open to sky│ ├──┬─────────┬───────────┤   7.40
│I   6.60 x 6.62     ║ │ & garden   │ │H │ WALK-IN │ PARENTS'  │
│R   double height   │ └────────────┘ │A │ CLOSET  │ BATH      │
│ ↑                  ├────────────────┤L │1.76x3.98│ 2.52x3.74 │
│      dining        │   KITCHEN      │L │         │ curbless  │
│ ─ ─ ─ ─ ─ ─ ─ ─ ─  ◄  4.20 x 4.28   ►  │         ├───────────┤   3.66
│ entry (under the   │   island       │  ├─────────┴─┐ ░guest░ │
│ gallery)  ▲door    ├────────┬───────┤  │  OFFICE   │ ░stair░ │
├────────────────────┤ PANTRY │UTILITY│──┤ 3.20x3.10 │ ░ ↑   ░ │
│  CARPORT (open)    │1.8x2.2 │laundry│WC│ (parents) │ ░     ░ │
│  car A     car B   │        │ pump  │  │           │ ░     ░ │
└────────────────────┴────────┴───────┴──┴───────────┴─────────┘   0.00
  ░░░ carport gate ░░░  ▒▒▒▒▒▒ front planter ▒▒▒▒▒▒   ░gate░       −1.50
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
  zone: { value: { x: [0.20, 6.80], y: [5.70, 11.12] }, status: proposed }   # the living room; the 1.20 m strip by the front door stays under the gallery
  ceiling: { value: "slopes up from ~6.2 m at the garden glass to ~7.8 m at the gallery", status: proposed }
  stack_ventilation: { value: "the top panes of both tall glass walls open (top-hung, motorised) to let warm air out on still nights", status: proposed }
rooms:   # origin = interior SW corner, size = [width_x, depth_y]
  - { id: living, name: "Living · dining (double height)", faces: [garden, courtyard], origin: { value: [0.20, 4.50], status: proposed }, size: { value: [6.60, 6.62], status: proposed } }
  - { id: kitchen, name: Kitchen (open to the dining area), faces: courtyard, origin: { value: [7.00, 2.52], status: proposed }, size: { value: [4.20, 4.28], status: proposed } }
  - { id: pantry, name: Walk-in pantry, origin: { value: [7.00, 0.20], status: proposed }, size: { value: [1.80, 2.20], status: proposed } }
  - { id: utility, name: "Utility (laundry, pump, greywater filter, cistern hatch)", origin: { value: [8.92, 0.20], status: proposed }, size: { value: [2.28, 2.20], status: proposed } }
  - { id: courtyard, name: "Kintal (courtyard, open to the sky and the garden)", outdoor: true, origin: { value: [7.00, 7.00], status: proposed }, size: { value: [4.20, 4.32], status: proposed } }
  - { id: hall, name: Parents' hall, origin: { value: [11.40, 1.82], status: proposed }, size: { value: [1.20, 5.58], status: proposed } }
  - { id: guest_wc, name: Guest WC, origin: { value: [11.40, 0.20], status: proposed }, size: { value: [1.20, 1.50], status: proposed } }
  - { id: office, name: Parents' office / hobby room, faces: street, origin: { value: [12.72, 0.20], status: proposed }, size: { value: [3.20, 3.10], status: proposed } }
  - { id: main_closet, name: Parents' walk-in closet, origin: { value: [12.72, 3.42], status: proposed }, size: { value: [1.76, 3.98], status: proposed } }
  - { id: main_bath, name: "Parents' bath (accessible: curbless shower, 2 basins, WC)", origin: { value: [14.60, 3.66], status: proposed }, size: { value: [2.52, 3.74], status: proposed } }
  - { id: main_bedroom, name: Parents' bedroom, faces: [garden, courtyard], origin: { value: [11.40, 7.52], status: proposed }, size: { value: [5.72, 3.60], status: proposed } }
kitchen:
  layout: { value: "L: a tall run on the east wall (fridge, oven tower, prep) and a run under the courtyard window (sink, cooktop); island seating 3", status: proposed }
  sink: { value: "under the window to the kintal", status: proposed }
  hood_vent: { value: "ducted up through the upper floor to the roof terrace", status: proposed }
  dining_seats: { value: 8, status: proposed }
fixtures:
  - { type: kitchen_counter, from: [10.60, 2.52], to: [11.20, 4.80], facing: west, note: "tall run: fridge, oven tower, prep", status: proposed }
  - { type: kitchen_counter, from: [8.90, 6.20], to: [11.20, 6.80], facing: south, note: "under the kintal window: sink and cooktop", status: proposed }
  - { type: kitchen_island, from: [7.80, 4.00], to: [9.60, 4.90], facing: south, seats: 3, status: proposed }
  - { type: dining_table, center: [4.30, 6.40], size: [2.40, 1.00], seats: 8, status: proposed }
doors:   # wall = side of the named room; offset from that wall's west/south end (README)
  defaults: { height: 2.40, width: 0.90, style: "flush, hidden frame, wall colour", status: proposed }
  list:
    - { room: living, wall: south, offset: 4.40, width: 1.00, type: front_entry, to: carport, note: "front door at the back of the carport, under cover", status: proposed }
    - { room: kitchen, wall: west, offset: 1.98, width: 2.30, height: 3.00, type: opening, to: living, note: "kitchen open to the dining area", status: proposed }
    - { room: pantry, wall: north, offset: 0.45, type: pocket, to: kitchen, status: proposed }
    - { room: utility, wall: north, offset: 0.70, type: pocket, to: kitchen, status: proposed }
    - { room: kitchen, wall: east, offset: 2.43, type: pocket, to: hall, note: "into the parents' wing", status: proposed }
    - { room: guest_wc, wall: north, offset: 0.15, type: pocket, to: hall, status: proposed }
    - { room: office, wall: west, offset: 2.00, type: hinged, swing: in, to: hall, status: proposed }
    - { room: main_bedroom, wall: south, offset: 0.15, width: 1.00, type: pocket, to: hall, status: proposed }
    - { room: main_closet, wall: north, offset: 0.40, type: pocket, to: main_bedroom, status: proposed }
    - { room: main_closet, wall: east, offset: 2.80, type: pocket, to: main_bath, status: proposed }
    - { room: main_bath, wall: north, offset: 0.80, width: 1.00, type: pocket, to: main_bedroom, note: "straight from the bed to the bath at night", status: proposed }
windows:
  glass: { value: "laminated solar-control glass, dark bronze marine-grade aluminium frames, insect and dust screens", status: proposed }
  list:
    - { room: living, wall: north, at_x: 1.60, width: 5.00, height: 5.90, sill: 0.00, type: slider_wall, to: rear_deck, note: "double height: sliding below, top panes open for stack ventilation", status: proposed }
    - { room: living, wall: east, at_y: 7.20, width: 3.70, height: 5.90, sill: 0.00, type: slider_wall, to: courtyard, note: "double height onto the kintal", status: proposed }
    - { room: kitchen, wall: north, offset: 0.30, width: 1.40, height: 2.40, sill: 0.00, type: slider, to: courtyard, status: proposed }
    - { room: kitchen, wall: north, offset: 2.00, width: 1.80, height: 1.20, sill: 1.05, type: kitchen_window, status: proposed }
    - { room: pantry, wall: south, offset: 0.40, width: 1.00, height: 0.50, sill: 1.70, type: frosted_strip, status: proposed }
    - { room: utility, wall: south, offset: 0.50, width: 1.20, height: 0.50, sill: 1.70, type: frosted_strip, status: proposed }
    - { room: guest_wc, wall: south, offset: 0.20, width: 0.80, height: 0.50, sill: 1.70, type: frosted_strip, status: proposed }
    - { room: office, wall: south, offset: 0.40, width: 2.40, height: 2.50, sill: 0.00, type: slider, screen: composite_slats, status: proposed }
    - { room: main_bedroom, wall: north, offset: 1.70, width: 2.80, height: 2.50, sill: 0.00, type: slider, to: rear_deck, status: proposed }
    - { room: main_bedroom, wall: west, offset: 0.50, width: 2.40, height: 2.50, sill: 0.00, type: slider, to: courtyard, status: proposed }
  mechanical_extract: { value: [main_bath, guest_wc, pantry, utility], status: proposed }
finishes:
  value: { value: "light stone-look porcelain in the living areas, kitchen, baths and kintal; wood-look porcelain in the parents' bedroom, closet and office; smooth warm-white lime plaster", status: proposed }
  floor_private: { value: "wood-look porcelain", rooms: [main_bedroom, main_closet, office, owner_bedroom, owner_office, brother_entry, brother_bedroom, brother_closet, brother_office, flex_room, entertainment], status: proposed }
cooling:
  ceiling_fans: { value: [living, kitchen, main_bedroom, office], status: proposed }
  split_ac: { value: [main_bedroom, office], outdoor_units: roof, status: proposed }
stairs:
  - id: main_stair
    type: { value: "straight, open, along the west party wall inside the living room", status: proposed }
    flight_width: { value: 1.20, status: proposed }
    tread: { value: 0.28, status: proposed }
    rises: { value: south, status: proposed }   # foot by the garden glass, top at the upper gallery
    flight: { value: "18 risers of 0.178, 17 treads of 0.28 (4.76 m)", status: proposed }
    box_interior: { value: { x: [0.20, 1.40], y: [5.70, 10.46] }, status: proposed }
    in_room: { value: living, status: proposed }
    open_side_guard: { value: { height: 1.00, style: "solid, kid-safe" }, status: proposed }
  - id: guest_stair
    type: { value: "outdoor, straight, along the east boundary, from its own street gate to the upper landing", status: proposed }
    box: { value: { x: [16.12, 17.32], y: [-1.30, 3.46] }, status: proposed }   # 18 risers of 0.178, 17 treads of 0.28
    rises: { value: north, status: proposed }
    tread: { value: 0.28, status: proposed }
    goes_to_level: { value: 1, status: proposed }
    purpose: { value: "guests reach the roof lounge without entering the house", status: settled }
cistern:
  volume_m3: { value: 20, status: settled }
  tank: { value: { box: [7.20, -1.20, 11.00, 2.30], depth: 1.52 }, status: proposed }   # 3.80 x 3.50 x 1.52 = ~20.2 m³; under the utility, pantry and front strip
  access: { value: "hatch in the utility floor + ladder; fill point at the street for the water truck", status: proposed }
screens:   # teak-tone slat screens and gates (vertical slats), and basalt cladding panels (kind: basalt); z above this floor (the street is at -0.15)
  # the street front (2026-11-25): the gates, the basalt plinth and the neighbour walls are in the overview's site_walls;
  # the slat veil on the plinth (0.60 to 1.85 m above the street) and the three basalt piers are drawn here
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
  - { id: rear_garden, from: [0.00, 11.32], to: [17.32, 15.82], note: "lawn", status: proposed }
  - { id: rear_deck, from: [0.00, 11.32], to: [17.32, 13.32], depth: { value: 2.00, status: proposed }, level: 0.15, step_free: true, pergola: { post_spacing: 3.50 }, note: "full width, level with the floor; teak-tone pergola", status: proposed }
  - { id: tree_planters, size: "1.20 x 1.20", raised_above_deck: 0.60, where: "one long deep basalt planter along the back boundary wall", trees: [mango, banana], irrigation: greywater_drip, status: proposed }
  - { id: courtyard_planter, type: planter, box: [9.40, 7.40, 10.90, 10.90], height: 0.50, trees: [banana, banana], note: "bananas sheltered from the trade wind; greywater drip", status: proposed }
  - { id: front_planter, type: planter, box: [7.20, -1.20, 15.80, -0.60], height: 0.40, note: "low shrubs along the street", status: proposed }
```
