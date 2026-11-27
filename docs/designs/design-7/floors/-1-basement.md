# Floor −1 — Basement (services, storage and the den)

_Proposed 2026-11-26 (Design 7), after the owner asked for a basement to take the service rooms and storage off the floors above. Every value is `proposed`._

## Description

A finished basement under the house. There is nothing under the garage, which keeps the dig smaller and leaves the cistern where it was, buried under car A.

- **Why it's here:** the rooms that need no daylight come down, so the floors above are only for living, sleeping and working. From the ground floor go the utility room (the pumps and the greywater tank) and the battery room, and their place becomes a foyer with a window on the street and a door from the garage. From the upper floor goes the store that locks, and the hall opens up into a homework nook beside the stair.
- **Arrival:** the shared stair simply carries on down: the same U-stair, one more floor. Its landing opens onto a straight hall, as it does on every floor.
- **Along the hall:**
  - **the battery room** (2.36 × 2.20 m), at the front, under the new foyer, so nothing wet is above it. It has a fire door, its own extract and a raised plinth in case of a leak;
  - **the pump room** (2.36 × 2.92 m), next to the cistern under the garage: the cistern pump, the booster for the upper floors, the greywater tank with its filter and pump, the sump pump for the perimeter drain, and the garden-tap manifold;
  - **the store that locks** (2.36 × 2.42 m), for the owner's family's clothes, toys, beach gear and suitcases while they are away. It is bigger than the upstairs store it replaces;
  - **the house store** (2.40 × 2.42 m), behind the stair: pantry overflow, drinks, garden tools, beach chairs.
- **The den** (6.20 × 4.10 m), at the end of the hall under the dining room: a projector screen on the end wall and a big sofa (a sofa bed when both families are home), the children's play corner during visits, and room for an exercise mat. It has no windows, which suits the projector.
- **Dry and fresh:** waterproofing on the outside of every wall, a perimeter drain to the sump, and mechanical ventilation with dehumidification for the whole floor.
- **One way out:** the shared stair (open question 19).

## Rooms

- **Den** 6.20 × 4.10 m.
- **Store that locks** 2.36 × 2.42 m; **house store** 2.40 × 2.42 m.
- **Pump room** 2.36 × 2.92 m; **battery room** 2.36 × 2.20 m.
- **Hall** 1.20 × 7.78 m; the **shared stair** at the front.

## Sketch

Facing the house from the street; numbers on the right are metres from the house front.

```
          ┌──────────────────────────────────────┐  12.20
          │                                      │
 (no dig  │   DEN                                │
  under   │   projector · sofa · play corner     │
  the     │                                      │
  garage) ├──────────────┬────▲───┬──────────────┤   7.98
          │ STORE THAT   │    │   │ HOUSE STORE  │
          │ LOCKS        ◄    │   ► pantry over- │
          │ (owner's)    │    │   │ flow, tools  │
          ├──────────────┤ H  ├───┴──────────────┤   5.44
          │ PUMP ROOM    │ A  ◄  landing         │
 cistern  │ beside the   ◄ L  │                  │
 under    │ cistern      │ L  │   SHARED STAIR   │
 car A    ├──────────────┤    │   (U, down from  │
          │ BATTERY ROOM ◄    │    the ground)   │
          │ (foyer above)│    │                  │
          └──────────────┴────┴──────────────────┘   0.20
          3.60          5.96 7.28              9.80
```

```yaml
level: -1
ffl_above_street: { value: -2.85, status: proposed }   # ground floor +0.15 minus 3.00
floor_to_floor: { value: 3.00, status: proposed }
ceiling_height: { value: 2.70, status: proposed }
extent: { value: "under the house body (x 3.40-10.00, y 0.00-12.40), not under the garage, where the cistern is buried", status: proposed }
purpose: { value: "the rooms that need no daylight (services and storage) plus a den, so the floors above are only for living, sleeping and working", status: settled }   # the owner's decision of 2026-11-26
finish: { value: "finished floor throughout: porcelain tile, warm-white walls; the den with an acoustic ceiling", status: proposed }
rooms:   # origin = interior SW corner, size = [width_x, depth_y]
  - { id: battery_room, name: "Battery room (batteries, inverter, main board; dry, nothing wet above)", origin: { value: [3.60, 0.20], status: proposed }, size: { value: [2.36, 2.20], status: proposed } }   # under the ground-floor foyer
  - { id: pump_room, name: "Pump room (cistern pump, booster, greywater tank, sump pump)", origin: { value: [3.60, 2.52], status: proposed }, size: { value: [2.36, 2.92], status: proposed } }   # beside the cistern under the garage
  - { id: storage, name: "Store that locks (the owner's family's things while they are away)", origin: { value: [3.60, 5.56], status: proposed }, size: { value: [2.36, 2.42], status: proposed } }
  - { id: store, name: "House store (pantry overflow, drinks, garden tools, beach chairs)", origin: { value: [7.40, 5.56], status: proposed }, size: { value: [2.40, 2.42], status: proposed } }
  - { id: hall, name: Hall, origin: { value: [6.08, 0.20], status: proposed }, size: { value: [1.20, 7.78], status: proposed } }
  - { id: entertainment, name: "Den (films, the children's play corner, an exercise mat)", origin: { value: [3.60, 8.10], status: proposed }, size: { value: [6.20, 4.10], status: proposed }, label_at: [6.70, 8.70] }   # the name sits clear of the sofa
den:
  screen: { value: { wall: north, width: 2.40, type: "projector screen" }, status: proposed }
  windows: { value: false, status: proposed }
services:
  battery_room_under_dry_room: { value: true, status: proposed }   # under the ground-floor foyer
  battery_plinth: { value: 0.30, status: proposed }               # raised off the floor in case of a leak
  waterproofing: { value: "external tanking on all basement walls", status: proposed }
  sump_pump: { value: "perimeter drain to a sump in the pump room", status: proposed }
  ventilation: { value: "mechanical ventilation with dehumidification, whole floor", status: proposed }
  greywater: { value: "the showers, basins and the top-floor washer drain to the greywater tank in the pump room, which pumps to the garden's drip lines", status: proposed }
  egress: { value: "one way out, by the shared stair", status: proposed }   # open question 19
doors:   # wall = side of the named room; offset from that wall's west/south end (README)
  defaults: { height: 2.10, width: 0.90, style: "flush, hidden frame, wall colour", status: proposed }
  list:
    - { room: shared_stair, wall: west, offset: 3.74, width: 1.50, height: 2.70, type: opening, to: hall, note: "the stair's landing opens onto the hall, as on every floor", status: proposed }
    - { room: battery_room, wall: east, offset: 0.60, type: fire_door, swing: out, to: hall, note: "fire-rated, self-closing", status: proposed }
    - { room: pump_room, wall: east, offset: 1.00, type: hinged, swing: in, to: hall, status: proposed }
    - { room: storage, wall: east, offset: 0.80, width: 0.80, type: hinged, swing: in, to: hall, note: "locks", status: proposed }
    - { room: store, wall: west, offset: 0.80, width: 0.80, type: hinged, swing: in, to: hall, status: proposed }
    - { room: entertainment, wall: south, offset: 2.58, width: 1.00, type: pocket, to: hall, note: "sliding, keeps the den dark for films", status: proposed }
windows:
  list: []
  mechanical_extract: { value: [pump_room, battery_room, storage, store], status: proposed }
cooling:
  ceiling_fans: { value: [entertainment], status: proposed }
  split_ac: { value: [entertainment], outdoor_units: roof, status: proposed }
stairs:
  - { id: shared_stair, ref: "floors/00-ground.md#shared_stair", note: "the same U-stair, one more floor down: 2 x 9 risers of 0.167", status: proposed }
```
