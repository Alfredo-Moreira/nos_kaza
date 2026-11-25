# Floor −1 — Basement (offices, den and services)

_Proposed 2026-11-25 (Design 4). Revised the same day: the owner dropped the sunken garden, so this floor has no garden of its own and no windows. Every value is `proposed`._

## Description

A finished basement under the house, as in Morabeza. There is nothing under the carport, which keeps the dig smaller.

- **Arrival:** the open stair comes down from the living room, directly under the flight that goes up. It lands in the **entertainment room**, and a hall leads to everything else.
- **The entertainment room** (6.60 × 6.62 m) is under the living room. It is the family's den:
  - a 3 m projector screen on the east wall, with sofas about 3.6 m back;
  - a snack bar (sink and bar fridge) by the door;
  - a sofa bed, so it doubles as a guest room.

  It has no windows, which suits the projector, and sound insulation on its walls.
- **Along the back:**
  - **Office 1** (the brother's) and **Office 2** (the owner's), 2.80 × 3.58 m each, under the parents' bedroom;
  - the **flex room** (gym, playroom), under the kitchen and the kintal.

  **With the sunken garden gone, these rooms have no daylight** (open question 3). Without windows, they need mechanical ventilation, AC and good lighting.
- **Services along the front**, where the street is close:
  - the **pump room** (pump, booster, greywater tank and filter), with the **20 m³ cistern** buried under its floor. The water truck fills it through a pipe from the street wall, about 3 m away.
  - the **battery room** (batteries, inverter, main panel), under the parents' office. That room is dry, so no water runs above the batteries. It has a fire door and its own ventilation.
  - a **store** for cleaning things and the sump pump, under the guest WC.
- **In the middle:**
  - **storage** (shelving, pantry overflow, a lockable cabinet);
  - a small **cellar** for drinks;
  - a **shower room** for the gym and for guests on the sofa bed, stacked under the parents' bath.
- **Dry and fresh:**
  - waterproofing on the outside of every wall;
  - a perimeter drain to a sump pump;
  - mechanical ventilation with dehumidification for the whole floor;
  - a small pump for the shower room, which sits below the street sewer.
- **One way out:** the main stair. The garden stair that was the second way out went with the sunken garden (open question 4).

## Rooms

- **Entertainment room** 6.60 × 6.62 m (the stair stands in it).
- **Office 1** and **Office 2** 2.80 × 3.58 m each; **flex room** 4.20 × 3.58 m.
- **Storage** 2.88 × 2.78 m; **cellar** 2.80 × 1.58 m; **shower room** 2.80 × 2.78 m.
- **Pump room** 4.20 × 3.10 m; **battery room** 3.20 × 3.10 m; **store** 1.20 × 3.10 m.

## Sketch

Facing the house from the street; distances on the right are from the house front.

```
┌───────────────────────────┬─────────┬─────────┬─────────┬───────┐  11.12
│ S                         │ FLEX    │         │         │       │
│ T  ENTERTAINMENT          │ ROOM    │ OFFICE 1│ OFFICE 2│       │
│ A  ROOM                   │ (gym,   │         │         │       │   7.54
│ I  projector · snack bar  │playroom)│         │         │       │
│ R  sofa bed               ├─────────┴─────────┴─────────┴───────┤   7.42
│ ↓ (lands at the           ◄            HALL                     │   6.32
│   north end)              ├────────┐  ┌────────────┬────────────┤
│                           │STORAGE │  │  CELLAR    │ SHOWER ROOM│
│                           │        │  ├────────────┤ (under the │   4.50
└───────────────────────────┤        │  ┌───┬───────┐│ parents'   │   3.42
   (no basement under       ├────────┴──┤   │BATTERY││ bath)      │
    the carport)            │ PUMP ROOM │STR│ ROOM  │└────────────┘
                            │ cistern   │   │       │
                            │ below     │   │       │
                            └───────────┴───┴───────┘                0.00
```

```yaml
level: -1
ffl_above_street: { value: -2.85, status: proposed }   # main floor +0.15 minus 3.00
floor_to_floor: { value: 3.00, status: proposed }       # 2.70 m clear for the offices (CTE art. 27)
ceiling_height: { value: 2.70, status: proposed }
extent: { value: "under the house, not under the carport", status: proposed }
finish: { value: "finished floor: offices, entertainment room, flex room, storage, shower room; wet and dry service rooms", status: proposed }
rooms:   # origin = interior SW corner, size = [width_x, depth_y]
  - { id: entertainment, name: "Entertainment room (projector, snack bar, sofa bed)", origin: { value: [0.20, 4.50], status: proposed }, size: { value: [6.60, 6.62], status: proposed } }
  - { id: flex_room, name: "Flex room (gym, playroom)", origin: { value: [7.00, 7.54], status: proposed }, size: { value: [4.20, 3.58], status: proposed } }
  - { id: office_1, name: "Office 1 (the brother's)", origin: { value: [11.40, 7.54], status: proposed }, size: { value: [2.80, 3.58], status: proposed } }
  - { id: office_2, name: "Office 2 (the owner's)", origin: { value: [14.32, 7.54], status: proposed }, size: { value: [2.80, 3.58], status: proposed } }
  - { id: storage, name: "Storage (shelving, pantry overflow, lockable cabinet)", origin: { value: [7.00, 3.42], status: proposed }, size: { value: [2.88, 2.78], status: proposed } }
  - { id: cellar, name: "Cellar (drinks; cool and dark)", origin: { value: [11.40, 4.62], status: proposed }, size: { value: [2.80, 1.58], status: proposed } }
  - { id: basement_bath, name: "Shower room (gym and guests; small sewage pump)", origin: { value: [14.32, 3.42], status: proposed }, size: { value: [2.80, 2.78], status: proposed } }   # under the parents' bath
  - { id: pump_room, name: "Pump room (pump, booster, greywater tank + filter; cistern hatch)", origin: { value: [7.00, 0.20], status: proposed }, size: { value: [4.20, 3.10], status: proposed } }
  - { id: store, name: "Store (cleaning things, sump pump)", origin: { value: [11.40, 0.20], status: proposed }, size: { value: [1.20, 3.10], status: proposed } }   # under the guest WC: nothing wet over the batteries
  - { id: battery_room, name: "Battery room (batteries, inverter, main panel; dry, fire-rated, ventilated)", origin: { value: [12.72, 0.20], status: proposed }, size: { value: [3.20, 3.10], status: proposed } }   # under the parents' office (dry)
  - { id: hall, name: Hall, polygon: { value: "remainder of x 7.00-17.12, y 3.42-7.42", status: proposed }, label_at: [12.60, 6.87] }   # the name sits in the corridor, not on the cellar
cistern:
  volume_m3: { value: 20, status: settled }
  level: { value: "buried tank under the pump room", status: proposed }
  tank: { value: { box: [7.20, 0.40, 11.00, 3.10], depth: 1.95 }, status: proposed }   # 3.80 x 2.70 x 1.95 = ~20.0 m³
  access: { value: "hatch in the pump-room floor + ladder; fill pipe from the street wall for the water truck", status: proposed }
entertainment:
  screen: { value: { wall: east, width: 3.00, type: "projector screen (~130\")" }, status: proposed }
  seating_distance: { value: 3.60, status: proposed }
  windows: { value: false, status: proposed }
  snack_bar: { value: "counter with a sink and a bar fridge by the door", status: proposed }
  sofa_bed: { value: true, status: proposed }
daylight: { value: null, status: open }   # 2026-11-25: the sunken garden is gone, so the offices and the flex room have no window (open question 3)
services:
  battery_room_under_dry_room: { value: true, status: proposed }   # under the parents' office
  waterproofing: { value: "external tanking on all basement walls", status: proposed }
  sump_pump: { value: "perimeter drain to a sump in the store", status: proposed }
  ventilation: { value: "mechanical ventilation with dehumidification, whole floor", status: proposed }
  sewage_pump: { value: "small pump for the shower room", status: proposed }
  greywater_tank_l: { value: 1500, status: proposed }   # in the pump room
doors:   # wall = side of the named room; offset from that wall's west/south end (README)
  defaults: { height: 2.10, width: 0.90, style: "flush, hidden frame, wall colour", status: proposed }
  list:
    - { room: entertainment, wall: east, offset: 1.92, type: pocket, note: "sliding, keeps the room dark", to: hall, status: proposed }
    - { room: flex_room, wall: south, offset: 0.60, type: hinged, swing: in, to: hall, status: proposed }
    - { room: office_1, wall: south, offset: 0.30, type: hinged, swing: in, to: hall, status: proposed }
    - { room: office_2, wall: south, offset: 0.30, type: hinged, swing: in, to: hall, status: proposed }
    - { room: storage, wall: east, offset: 0.40, type: hinged, swing: in, to: hall, status: proposed }
    - { room: cellar, wall: south, offset: 0.95, type: hinged, swing: in, to: hall, status: proposed }
    - { room: basement_bath, wall: north, offset: 1.70, type: pocket, to: hall, status: proposed }
    - { room: pump_room, wall: north, offset: 3.10, type: hinged, swing: in, to: hall, status: proposed }
    - { room: store, wall: north, offset: 0.15, type: hinged, swing: in, to: hall, status: proposed }
    - { room: battery_room, wall: north, offset: 0.55, type: fire_door, swing: out, note: "fire-rated, self-closing", to: hall, status: proposed }
windows:
  list: []
  mechanical_extract: { value: [basement_bath, store, pump_room, battery_room], status: proposed }
cooling:
  split_ac: { value: [entertainment, office_1, office_2, flex_room], outdoor_units: roof, status: proposed }
stairs:
  - id: main_stair
    arrives: { value: "the basement flight, under the flight that goes up: 17 risers of 0.176, foot at y 10.18, x 0.20-1.40", status: proposed }
    in_room: { value: entertainment, status: proposed }
```
