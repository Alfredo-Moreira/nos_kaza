# Floor 0 — Ground floor (shared)

_Proposed 2026-11-26 (Design 6). Every value is `proposed`._

## Description

The shared floor: everyone cooks, eats and sits here. It is 0.15 m above the street, and the carport floor rises gently to it, so there is no step from the car to the sofa.

- **Arrival:**
  - **By car:** two cars park side by side under the front of the house (6.00 m wide, no column between them). The owner's bedroom and the kids' room are above them.
  - **On foot:** the pedestrian gate at the right-hand corner opens onto a covered porch, with the front door in a dark basalt wall.
- **Foyer and hall:** the foyer has a shoe bench, and the hall carries straight on to the kitchen. The guest WC and a walk-in pantry are on the left.
- **The living room** is the heart of the house: **double height under the vaulted back roof**, 6.2 m at the gallery and 8.0 m at the garden glass.
  - **The glass:** a 3.70 m wide wall of glass to the garden, sliding below and fixed above, rises the full height.
  - **The clerestory:** above the glass, a band of high windows opens on still nights to let warm air out.
  - **The stair:** an open stair climbs along the blind left party wall to the upstairs gallery. It has a solid kid-safe guard on its open side.
- **The dining room** sits under the gallery, between the carport wall and the tall room, like a covered porch looking into it and on to the garden. A table for 8 fits when both families are home.
- **The kitchen** is on the garden side, to the right of the living room and open to it.
  - **The run:** along the right party wall: tall units (fridge, oven), then the cooktop under a hood ducted up to the valley.
  - **The sink:** under the garden window.
  - **The island:** 1.00 × 2.20 m, with three stools facing the cook.
  - **Outside:** glass doors open onto the deck, where the grill goes.
- **Service rooms at the front**, where they need no view:
  - **Utility room:** washing machine, sink, and the pump for the cistern, which is buried under the carport next door. A high window gives onto the carport.
  - **Battery room:** the batteries, the inverter and the main panel. It is a dry room with only bedrooms above it, behind a fire door, with a louvred vent to the porch.
- **Garden:** a 2.00 m deck across the back, level with the floor, under a teak-tone pergola that shades the lower glass. Then a lawn and a long basalt planter of banana and mango trees along the back wall, on greywater drip.

## Rooms

- **Living room** 5.20 × 5.80 m (double height, the stair along its left wall); **dining room** 6.20 × 2.88 m; **kitchen** 4.28 × 5.80 m.
- **Foyer** 1.84 × 2.78 m; **hall** 1.84 × 2.88 m; **guest WC** 1.32 × 1.40 m; **pantry** 1.32 × 1.36 m.
- **Utility room** 1.64 × 2.28 m; **battery room** 1.64 × 1.70 m.
- **Carport** 6.00 × 5.80 m (outside, covered); **porch** about 1.76 × 1.32 m.

## Sketch

Facing the house from the street; numbers on the right are metres from the house front.

```
┌──────────────────────────────────────────────┐  13.50  back wall
│ s ═ glass, 6.2 m tall ═    │ ═slider═ ═window═│
│ t                         │                  │
│ a   LIVING ROOM           │  KITCHEN  ┌──┐  ║│
│ i   double height         │  stools ▸ │▓▓│  ║│ run
│ r   (sofa, low TV unit)   │           └──┘  ║│
│ ↑                         │                  │
├ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ┴ ─ ─ ┬────┬───────┤   7.50
│   DINING  (under the gallery)    │ WC │ HALL  │
│      ┌──────────────┐            ├────┤       │
│      └──────────────┘ table 8    │PAN │       │
├──────────────────────────────────┤ TRY│       │   4.30
│                              ┌───┴────┼───────┤
│   CARPORT                    │UTILITY │ FOYER │
│   car A        car B         ├────────┤       │
│                              │BATTERY │  ▲    │
└──────────────────────────────┴────────┴porch──┘   0.00
```

```yaml
level: 0
ffl_above_street: { value: 0.15, status: proposed }
floor_to_floor: { value: 3.20, status: proposed }
ceiling_height: { value: 2.70, status: proposed }
accessibility:
  step_free: { value: true, status: proposed }   # from the carport and the porch
  door_clear_width: { value: 0.90, status: proposed }
double_height:
  zone: { value: { x: [0.20, 5.40], y: [7.50, 13.30] }, status: proposed }
  ceiling: { value: "vaulted: about 6.2 m at the gallery rising to 8.0 m at the garden glass", status: proposed }
  stack_ventilation: { value: "low air in through the garden sliders and the kitchen doors; warm air out through the motorised clerestory at the top of the back vault", status: proposed }
rooms:   # origin = interior SW corner, size = [width_x, depth_y]
  - { id: living_room, name: "Living room (double height, under the back vault)", faces: garden, origin: { value: [0.20, 7.50], status: proposed }, size: { value: [5.20, 5.80], status: proposed } }
  - { id: dining, name: "Dining room (under the gallery)", origin: { value: [0.20, 4.50], status: proposed }, size: { value: [6.20, 2.88], status: proposed } }
  - { id: kitchen, name: "Kitchen (run on the east wall, island)", faces: garden, origin: { value: [5.52, 7.50], status: proposed }, size: { value: [4.28, 5.80], status: proposed } }
  - { id: hall, name: Hall, origin: { value: [7.96, 4.50], status: proposed }, size: { value: [1.84, 2.88], status: proposed } }
  - { id: guest_wc, name: Guest WC, origin: { value: [6.52, 4.50], status: proposed }, size: { value: [1.32, 1.40], status: proposed } }
  - { id: pantry, name: Walk-in pantry, origin: { value: [6.52, 6.02], status: proposed }, size: { value: [1.32, 1.36], status: proposed } }
  - { id: foyer, name: "Foyer (front door from the porch)", origin: { value: [7.96, 1.52], status: proposed }, size: { value: [1.84, 2.78], status: proposed } }
  - { id: utility, name: "Utility room (laundry, cistern pump)", origin: { value: [6.20, 2.02], status: proposed }, size: { value: [1.64, 2.28], status: proposed } }
  - { id: battery_room, name: "Battery room (batteries, inverter, main panel; dry, nothing wet above)", origin: { value: [6.20, 0.20], status: proposed }, size: { value: [1.64, 1.70], status: proposed } }
porch: { value: { x: [8.04, 9.80], y: [0.00, 1.32] }, note: "covered by the brother's bedroom above; the front door is at its back", status: proposed }
kitchen:
  layout: { value: "a run on the east party wall (tall units, cooktop under a hood, dishwasher), the sink under the garden window, a 1.00 x 2.20 m island with 3 stools facing west", status: proposed }
  hood_vent: { value: "ducted in the kitchen ceiling to a riser at the back of the upstairs linen cupboard, out at the foot of the back vault beside the valley", status: proposed }
  dining_seats: { value: 8, status: proposed }
fixtures:
  - { type: kitchen_counter, from: [9.20, 8.70], to: [9.80, 12.70], facing: west, note: "tall units at the hall end, then the cooktop under a hood, dishwasher, deep drawers", status: proposed }
  - { type: kitchen_counter, from: [7.80, 12.70], to: [9.80, 13.30], facing: south, note: "the sink under the garden window", status: proposed }
  - { type: kitchen_island, from: [6.90, 9.20], to: [7.90, 11.40], facing: west, seats: 3, note: "prep and breakfast; stools on the living-room side", status: proposed }
  - { type: hood, on: "cooktop on the east wall", vent: valley_roof, status: proposed }
  - { type: dining_table, center: [3.40, 5.94], size: [2.40, 1.00], facing: south, seats: 8, status: proposed }
doors:   # wall = side of the named room; offset from that wall's west/south end (README)
  defaults: { height: 2.40, width: 0.90, style: "flush, hidden frame, wall colour", status: proposed }
  list:
    - { room: foyer, wall: south, offset: 0.40, width: 1.00, type: front_entry, to: porch, note: "solid wood-look door in a basalt wall, frosted insert; video intercom", status: proposed }
    - { room: foyer, wall: north, offset: 0.00, width: 1.84, height: 2.70, type: opening, to: hall, status: proposed }
    - { room: utility, wall: east, offset: 0.60, type: pocket, to: foyer, status: proposed }
    - { room: battery_room, wall: north, offset: 0.40, type: fire_door, swing: out, to: utility, note: "fire-rated, self-closing", status: proposed }
    - { room: guest_wc, wall: east, offset: 0.55, width: 0.80, type: pocket, to: hall, status: proposed }
    - { room: pantry, wall: north, offset: 0.05, width: 0.80, type: pocket, to: kitchen, status: proposed }
    - { room: kitchen, wall: south, offset: 2.44, width: 1.84, height: 2.70, type: opening, to: hall, status: proposed }
    - { room: kitchen, wall: west, offset: 0.00, width: 5.80, height: 3.00, type: opening, to: living_room, note: "open to the living room (a beam carries the brother's bedroom wall)", status: proposed }
    - { room: dining, wall: north, offset: 0.00, width: 6.20, height: 3.00, type: opening, to: living_room, note: "open to the living room and the kitchen", status: proposed }
windows:
  glass: { value: "laminated solar-control glass, dark bronze marine-grade aluminium frames, insect and dust screens", status: proposed }
  list:
    - { room: living_room, wall: north, at_x: 1.50, width: 3.70, height: 6.20, sill: 0.00, type: slider_wall, to: rear_deck, note: "full double height: sliding below, fixed above; top panes open", status: proposed }
    - { room: kitchen, wall: north, offset: 0.20, width: 1.80, height: 2.40, sill: 0.00, type: slider, to: rear_deck, note: "glass doors to the deck and the grill", status: proposed }
    - { room: kitchen, wall: north, offset: 2.30, width: 1.70, height: 1.20, sill: 1.05, type: kitchen_window, note: "over the sink", status: proposed }
    - { room: utility, wall: west, offset: 0.60, width: 0.80, height: 0.50, sill: 1.80, type: frosted_strip, note: "high window onto the carport", status: proposed }
    - { room: battery_room, wall: east, offset: 0.10, width: 0.60, height: 0.40, sill: 1.90, type: frosted_strip, note: "louvred vent to the porch", status: proposed }
  mechanical_extract: { value: [guest_wc, pantry, utility, battery_room], status: proposed }
finishes:
  value: { value: "light stone-look porcelain on the ground floor, the upstairs hall and the baths; wood-look porcelain in the bedrooms and the offices; smooth warm-white lime plaster", status: proposed }
  floor_private: { value: "wood-look porcelain", rooms: [owner_bedroom, kids_bedroom, brother_entry, brother_bedroom, owner_office, brother_office], status: proposed }
cooling:
  ceiling_fans: { value: [living_room, dining, kitchen], status: proposed }   # a long-drop fan high in the living room's vault
  split_ac: { value: [living_room], outdoor_units: valley_roof, status: proposed }
stairs:
  - id: main_stair
    type: { value: "straight, open, along the west party wall inside the double-height living room", status: proposed }
    flight_width: { value: 1.20, status: proposed }
    tread: { value: 0.28, status: proposed }
    rises: { value: south, status: proposed }   # the foot is by the garden glass, the top on the upstairs gallery
    flight: { value: "18 risers of 0.178, 17 treads of 0.28 (4.76 m): foot at y 12.26, top at y 7.50", status: proposed }
    box_interior: { value: { x: [0.20, 1.40], y: [7.50, 12.26] }, status: proposed }
    in_room: { value: living_room, status: proposed }
    open_side_guard: { value: { height: 1.00, style: "solid, kid-safe" }, status: proposed }
cistern:
  volume_m3: { value: 15, status: proposed }
  tank: { value: { box: [1.60, 0.40, 5.40, 3.00], depth: 1.52 }, status: proposed }   # 3.80 x 2.60 x 1.52 = 15.0 m³ of water, under the carport
  access: { value: "lockable hatch in the carport floor between the two cars; the lid is built for car loads", status: proposed }
  fill: { value: "a pipe from the lockable fill point in the street plinth, for the water truck", status: proposed }
screens:   # dark basalt cladding at street level (kind: basalt); z above this floor (the street is at -0.15)
  - { id: carport_back, kind: basalt, from: [0.20, 4.27], to: [6.00, 4.27], z0: -0.15, z1: 3.00, note: "the carport's back wall", status: proposed }
  - { id: carport_side_1, kind: basalt, from: [5.97, 0.00], to: [5.97, 2.62], z0: -0.15, z1: 3.00, status: proposed }
  - { id: carport_side_vent_low, kind: basalt, from: [5.97, 2.62], to: [5.97, 3.42], z0: -0.15, z1: 1.80, status: proposed }
  - { id: carport_side_vent_high, kind: basalt, from: [5.97, 2.62], to: [5.97, 3.42], z0: 2.30, z1: 3.00, status: proposed }
  - { id: carport_side_2, kind: basalt, from: [5.97, 3.42], to: [5.97, 4.30], z0: -0.15, z1: 3.00, status: proposed }
  - { id: street_front, kind: basalt, from: [6.00, -0.03], to: [8.04, -0.03], z0: -0.15, z1: 3.00, note: "the battery room's street wall", status: proposed }
  - { id: porch_door_left, kind: basalt, from: [8.04, 1.29], to: [8.36, 1.29], z0: -0.15, z1: 3.00, status: proposed }
  - { id: porch_door_right, kind: basalt, from: [9.36, 1.29], to: [9.80, 1.29], z0: -0.15, z1: 3.00, status: proposed }
  - { id: porch_door_head, kind: basalt, from: [8.36, 1.29], to: [9.36, 1.29], z0: 2.40, z1: 3.00, status: proposed }
outdoor:
  - { id: rear_garden, from: [0.00, 13.50], to: [10.00, 18.50], note: "lawn across the whole back, 5.00 m deep", status: proposed }
  - { id: rear_deck, from: [0.20, 13.50], to: [9.80, 15.50], depth: { value: 2.00, status: proposed }, level: 0.15, step_free: true, pergola: { post_spacing: 3.20 }, note: "full width, level with the floor; teak-tone pergola shading the lower glass", status: proposed }
  - { id: fruit_planter, type: planter, box: [0.40, 17.20, 9.60, 18.20], height: 0.75, trees: [banana, mango, banana], note: "long deep basalt planter along the back wall; greywater drip", status: proposed }
  - { id: front_planter, type: planter, box: [6.10, -0.85, 7.70, -0.25], height: 0.45, note: "bougainvillea in front of the battery room, behind the street wall", status: proposed }
```
