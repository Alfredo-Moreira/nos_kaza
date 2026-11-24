# Floor −1 — Basement

_First pass 2026-11-23. Reworked 2026-11-24: a finished floor under the whole house (two offices, entertainment room, storage, WC, separate wet and dry service rooms). Adjusted again 2026-11-24 to the new main-floor footprint: none under the carport, storage under the new back-right rooms, battery room under the main-floor office._

## Description

A finished basement under the **whole house** (the main floor's footprint, about 162 m²; nothing under the carport). The open stair comes down along the left wall and lands in the **entertainment room** at the back. From there, a corridor across the middle reaches everything else.

- **Front: the two offices** (my brother's and mine), each 3.40 × 4.00 m. They get daylight from a **light well** along the front of the house: about 1.0 m wide and covered with a walkable steel grating at ground level, so the front strip stays walkable and kid-safe. Each office has full-height glass onto the light well. One section of grating lifts, with a ladder below, as an emergency way out.
- **Front: the battery room** (1.76 × 4.00 m), under the main-floor office, a dry room, so no water ever runs above it. Batteries, the solar inverter and the main electrical panel, behind a fire-rated door, with its own ventilation.
- **Front: a small store** (2.00 × 4.00 m) for cleaning things and linen, under the parents' bathroom (its drains run in a boxed ceiling).
- **Back right: finished storage** (4.48 × 6.62 m), under the foyer, guest WC, laundry and pantry: floor-to-ceiling shelving, a cool cupboard for drinks and pantry overflow, and a lockable cabinet for documents and valuables.
- **Back left: the entertainment room** (6.20 × 5.60 m).
  - A 3 m projector screen (~130") on the right wall, with sofas about 3.6 m back.
  - No windows, which suits a projector, and sound insulation on the walls it shares with the WC and the pump room.
  - A sliding door to the corridor.
  - A snack bar (sink and bar fridge) on the WC wall.
  - A sofa bed, so the room doubles as an extra guest room.
- **Back right: the water rooms**, kept together: a **WC** (with a small sewage pump, since it sits below the street sewer) and the **pump room** (main pump, greywater tank and filter). The **cistern** (~20 m³) is a **buried tank directly under the pump room and WC**. Only its pit goes deeper; the pump sits on top, with the hatch in the pump-room floor.
- **Flex room** (4.60 × 3.08 m) behind the WC and pump room, where the cistern was drawn first. Left flexible on purpose (gym, playroom, storage, whatever the family needs). Its door is in the entertainment room's back corner, beside the screen wall.
- **Pipes and power**: the parents' bathroom above drains through a boxed-in section of Office 2's ceiling, with an access panel. The battery room sits under a dry room (the main-floor office), so no water runs over the batteries.
- **Dry and fresh**: waterproofing on the outside walls, a sump pump, and mechanical ventilation with dehumidification for the whole floor.

## Sketch

Facing the house from the street; numbers on the right are metres from the street line.

```
┌─────┬───────────────────┬──────────────────┬──────────────────┐  12.82  back wall
│     │                   │    FLEX ROOM     │                  │
│  S  │   ENTERTAINMENT   │     4.6x3.1      │                  │
│  T  │    big screen     │                  │     STORAGE      │
│  A  │                   ├───────┬──────────┤    (finished)    │
│  I  │    6.20 x 5.60    │       │          │                  │
│  R  │                   │  WC   │PUMP ROOM │   4.48 x 6.62    │
│     │(stair lands here) │       │          │                  │
│                         │cistern tank below│                  │
│     ────────────────────┴───────┴─────────◄─                  │
│       CORRIDOR 1.10 wide                   ┌──────────────────┘   5.80
├──────────────┬─────────────┬───────┬───────┤
│   OFFICE 1   │  OFFICE 2   │ STORE │BATTERY│
│  (brother)   │    (you)    │       │ ROOM  │
│ 3.40 x 4.00  │ 3.40 x 4.00 │2.0x4.0│ 1.76  │
│              │             │       │       │
└──────────────┴─────────────┴───────┴───────┘   1.50  house front
 ░░░░░░░░░░░░░░░░░░░░░░░░░░░░░ light well (grating on top)   ~0.5-1.5
```

```yaml
level: -1
ffl_above_street: { value: -2.65, status: proposed }   # main floor +0.15 minus 2.80
floor_to_floor: { value: 2.80, status: proposed }        # ~2.50 m clear
extent: { value: "under the whole house (the main floor's footprint); not under the carport", status: settled }   # replaces "back half only" (2026-11-24)
finish: { value: "finished floor: offices, entertainment room, storage, WC; plus wet and dry service rooms", status: settled }
rooms:   # origin = interior SW corner, size = [width_x, depth_y]
  - { id: office_1, name: Office 1 (my brother's), origin: { value: [0.20, 0.20], status: settled }, size: { value: [3.40, 4.00], status: settled } }
  - { id: office_2, name: Office 2 (mine), origin: { value: [3.72, 0.20], status: settled }, size: { value: [3.40, 4.00], status: settled } }
  - { id: store, name: "Store (cleaning, linen; boxed drains above)", origin: { value: [7.24, 0.20], status: proposed }, size: { value: [2.00, 4.00], status: proposed } }
  - { id: battery_room, name: "Battery room (batteries, solar inverter, main electrical panel; dry, fire-rated, ventilated)", origin: { value: [9.36, 0.20], status: settled }, size: { value: [1.76, 4.00], status: settled } }   # under the main-floor office (dry), moved 2026-11-24
  - { id: storage, name: "Storage (finished: shelving, cool cupboard, lockable cabinet)", origin: { value: [11.44, 4.50], status: proposed }, size: { value: [4.48, 6.62], status: proposed } }   # under the new back-right rooms
  - { id: hall, name: Corridor, origin: { value: [1.52, 4.32], status: settled }, size: { value: [9.60, 1.10], status: settled } }
  - { id: entertainment, name: Entertainment room (big screen; sofa bed), origin: { value: [0.20, 5.54], status: settled }, size: { value: [6.20, 5.58], status: settled } }
  - { id: basement_wc, name: WC (small sewage pump), origin: { value: [6.52, 5.54], status: settled }, size: { value: [1.98, 2.38], status: settled } }
  - { id: pump_room, name: "Pump room (main pump, greywater tank + filter; cistern hatch)", origin: { value: [8.62, 5.54], status: settled }, size: { value: [2.50, 2.38], status: settled } }
  - { id: flex_room, name: Flex room (left open on purpose), origin: { value: [6.52, 8.04], status: settled }, size: { value: [4.60, 3.08], status: settled } }   # where the cistern was first drawn
cistern:
  volume_m3: { value: 20, status: settled }
  level: { value: "buried tank under the pump room and WC (only its pit is deeper)", status: settled }   # 2026-11-24
  tank: { value: { box: [6.52, 5.54, 11.12, 7.92], depth: 1.85 }, status: proposed }   # 4.60 x 2.38 x 1.85 = ~20.3 m³ of water
  access: { value: "hatch in the pump-room floor + ladder", status: settled }
entertainment:
  screen: { value: { wall: east, width: 3.00, type: "projector screen (~130\")" }, status: settled }
  seating_distance: { value: 3.60, status: proposed }
  acoustic_insulation: { value: "walls shared with the WC and the pump room", status: settled }
  windows: { value: false, status: settled }
  snack_bar: { value: "counter with a sink and a bar fridge on the WC wall (shared plumbing)", status: settled }
  sofa_bed: { value: true, status: settled }   # doubles as an extra guest room
light_well:
  area: { value: { x: [0.00, 7.32], y: [-1.00, 0.00] }, status: proposed }   # in front of the two offices
  cover: { value: "walkable steel grating at ground level", status: settled }
  egress: { value: "one liftable grating section with a ladder (office 1)", status: settled }
services:
  battery_room_under_dry_room: { value: true, status: settled }   # under the main-floor office
  office_2_drain_box: { value: "boxed-in drain section in Office 2's ceiling for the parents' bathroom above, with an access panel", status: settled }
  waterproofing: { value: "external tanking on all basement walls", status: settled }
  sump_pump: { value: true, status: settled }
  ventilation: { value: "mechanical ventilation with dehumidification, whole floor", status: settled }
  sewage_pump: { value: "small pump for the basement WC", status: settled }
  greywater_tank_l: { value: 1500, status: proposed }   # in the pump room
  battery_backup_hours: { value: 24, status: proposed }
doors:   # wall = side of the named room; offset from that wall's west/south end (README)
  defaults: { height: 2.10, width: 0.90, style: "flush, hidden frame, wall colour", status: proposed }
  list:
    - { room: office_1, wall: north, offset: 2.20, type: hinged, swing: in, to: hall, status: proposed }
    - { room: office_2, wall: north, offset: 0.30, type: hinged, swing: in, to: hall, status: proposed }
    - { room: battery_room, wall: north, offset: 0.55, type: fire_door, swing: out, note: "fire-rated, self-closing", to: hall, status: proposed }
    - { room: store, wall: north, offset: 0.55, type: hinged, swing: in, to: hall, status: proposed }
    - { room: storage, wall: west, offset: 0.00, type: hinged, swing: in, to: hall, status: proposed }
    - { room: entertainment, wall: south, offset: 2.00, width: 1.20, type: pocket, note: "sliding, keeps the room dark", to: hall, status: proposed }
    - { room: basement_wc, wall: south, offset: 0.30, type: pocket, to: hall, status: proposed }
    - { room: pump_room, wall: south, offset: 0.80, type: hinged, swing: in, to: hall, status: proposed }
    - { room: flex_room, wall: west, offset: 2.10, type: hinged, swing: in, to: entertainment, status: proposed }
windows:
  list:
    - { room: office_1, wall: south, offset: 0.50, width: 2.40, height: 2.30, sill: 0.00, type: slider, to: light_well, status: proposed }
    - { room: office_2, wall: south, offset: 0.50, width: 2.40, height: 2.30, sill: 0.00, type: slider, to: light_well, status: proposed }
stairs:
  - id: main_stair
    arrives: { value: "x 0.20-1.40, foot at y 9.32", status: proposed }
    in_room: { value: entertainment, status: settled }   # the stair lands inside the entertainment room
```
