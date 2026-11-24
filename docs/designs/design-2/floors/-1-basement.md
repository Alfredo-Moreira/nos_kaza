# Floor −1 — Basement

_First pass 2026-11-23. Reworked 2026-11-24: the basement now runs under the whole house, as a finished floor with two offices, an entertainment room, finished storage, a WC, and separate wet and dry service rooms._

## Description

A finished basement under the **whole house** (about 141 m², ~125 m² usable). The open stair comes down along the left wall and lands in the **entertainment room** at the back. From there, a corridor across the middle reaches everything else.

- **Front: the two offices** (my brother's and mine), each 3.40 × 4.00 m. They get daylight from a **light well** along the front of the house: about 1.0 m wide and covered with a walkable steel grating at ground level, so the front strip stays walkable and kid-safe. Each office has full-height glass onto the light well. One section of grating lifts, with a ladder below, as an emergency way out.
- **Front: the battery room** (2.00 × 4.00 m). It is dry and away from the water: batteries, the solar inverter and the main electrical panel, behind a fire-rated door, with its own ventilation. It is also closest to the solar panels' cable run.
- **Front right: finished storage** (4.26 × 4.00 m): floor-to-ceiling shelving, a cool cupboard for drinks and pantry overflow, and a lockable cabinet for documents and valuables.
- **Back left: the entertainment room** (6.20 × 5.60 m).
  - A 3 m projector screen (~130") on the right wall, with sofas about 3.6 m back.
  - No windows, which suits a projector, and sound insulation on the walls it shares with the WC and the pump room.
  - A sliding door to the corridor.
  - A snack bar (sink and bar fridge) on the WC wall.
  - A sofa bed, so the room doubles as an extra guest room.
- **Back right: the water rooms**, kept together: a **WC** (with a small sewage pump, since it sits below the street sewer), the **pump room** (main pump, greywater tank and filter), and the **cistern** (~20 m³). The cistern's final position is open: on this floor as drawn, or sunk as a tank under the pump room.
- **Dry and fresh**: waterproofing on the outside walls, a sump pump, and mechanical ventilation with dehumidification for the whole floor.

## Sketch

Facing the house from the street; numbers on the right are metres from the street line.

```
┌─────┬───────────────────┬──────────────────┐  12.82  back wall
│     │                   │     CISTERN      │
│  S  │   ENTERTAINMENT   │  4.6x3.1 ~20 m3  │
│  T  │    big screen     │                  │
│  A  │                   ├───────┬──────────┤
│  I  │    6.20 x 5.60    │       │          │
│  R  │                   │  WC   │PUMP ROOM │
│     │(stair lands here) │2.0x2.4│2.5 x 2.4 │
│                         │       │          │
│     ────────────────────┴───────┴──────────┴─────────┐   6.82
│       CORRIDOR 1.10 wide                             │
├──────────────┬─────────────┬───────┬─────────────────┤
│   OFFICE 1   │  OFFICE 2   │BATTERY│     STORAGE     │
│  (brother)   │    (you)    │ ROOM  │   (finished)    │
│ 3.40 x 4.00  │ 3.40 x 4.00 │2.0x4.0│   4.26 x 4.00   │
│              │             │       │                 │
└──────────────┴─────────────┴───────┴─────────────────┘   1.50  house front
 ░░░░░░░░░░░░░░░░░░░░░░░░░░░░░ light well (grating on top)   ~0.5-1.5
```

```yaml
level: -1
ffl_above_street: { value: -2.65, status: proposed }   # main floor +0.15 minus 2.80
floor_to_floor: { value: 2.80, status: proposed }        # ~2.50 m clear
extent: { value: "under the whole house (the main floor's footprint)", status: settled }   # replaces "back half only" (2026-11-24)
finish: { value: "finished floor: offices, entertainment room, storage, WC; plus wet and dry service rooms", status: settled }
rooms:   # origin = interior SW corner, size = [width_x, depth_y]
  - { id: office_1, name: Office 1 (my brother's), origin: { value: [0.20, 0.20], status: settled }, size: { value: [3.40, 4.00], status: settled } }
  - { id: office_2, name: Office 2 (mine), origin: { value: [3.72, 0.20], status: settled }, size: { value: [3.40, 4.00], status: settled } }
  - { id: battery_room, name: "Battery room (batteries, solar inverter, main electrical panel; dry, fire-rated, ventilated)", origin: { value: [7.24, 0.20], status: settled }, size: { value: [2.00, 4.00], status: settled } }
  - { id: storage, name: "Storage (finished: shelving, cool cupboard, lockable cabinet)", origin: { value: [9.36, 0.20], status: settled }, size: { value: [4.26, 4.00], status: settled } }
  - { id: hall, name: Corridor, origin: { value: [1.52, 4.32], status: settled }, size: { value: [9.60, 1.10], status: settled } }
  - { id: entertainment, name: Entertainment room (big screen; sofa bed), origin: { value: [0.20, 5.54], status: settled }, size: { value: [6.20, 5.58], status: settled } }
  - { id: basement_wc, name: WC (small sewage pump), origin: { value: [6.52, 5.54], status: settled }, size: { value: [1.98, 2.38], status: settled } }
  - { id: pump_room, name: "Pump room (main pump, greywater tank + filter; cistern hatch)", origin: { value: [8.62, 5.54], status: settled }, size: { value: [2.50, 2.38], status: settled } }
  - { id: cistern, name: Cistern (sealed concrete tank room), origin: { value: [6.52, 8.04], status: proposed }, size: { value: [4.60, 3.08], status: proposed } }   # position open: here, or sunk under the pump room
cistern:
  volume_m3: { value: 20, status: settled }
  level: { value: null, status: open }   # on this floor (as drawn) or a buried tank under the pump room + WC; see open questions
  water_depth: { value: 1.45, status: proposed }   # 4.60 x 3.08 x 1.45 = ~20.5 m³ if it stays on this floor
  access: { value: "hatch + ladder from the pump room", status: settled }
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
    - { room: storage, wall: north, offset: 0.20, type: hinged, swing: in, to: hall, status: proposed }
    - { room: entertainment, wall: south, offset: 2.00, width: 1.20, type: pocket, note: "sliding, keeps the room dark", to: hall, status: proposed }
    - { room: basement_wc, wall: south, offset: 0.30, type: pocket, to: hall, status: proposed }
    - { room: pump_room, wall: south, offset: 0.80, type: hinged, swing: in, to: hall, status: proposed }
    - { room: pump_room, wall: north, offset: 0.40, width: 0.60, height: 0.60, type: inspection_hatch, note: "sealed, with a ladder", to: cistern, status: proposed }
windows:
  list:
    - { room: office_1, wall: south, offset: 0.50, width: 2.40, height: 2.30, sill: 0.00, type: slider, to: light_well, status: proposed }
    - { room: office_2, wall: south, offset: 0.50, width: 2.40, height: 2.30, sill: 0.00, type: slider, to: light_well, status: proposed }
stairs:
  - id: main_stair
    arrives: { value: "x 0.20-1.40, foot at y 9.32", status: proposed }
    in_room: { value: entertainment, status: settled }   # the stair lands inside the entertainment room
```
