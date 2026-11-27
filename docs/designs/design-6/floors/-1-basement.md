# Floor −1 — Basement (services, storage, the den and the gym)

_Proposed 2026-11-26 (Design 6), after the owner asked for a basement to take the service rooms and storage off the floors above. Every value is `proposed`._

## Description

A finished basement under the house. There is nothing under the carport, which keeps the dig smaller and leaves the cistern where it was, buried under the cars.

- **Why it's here:** the rooms that need no daylight come down, so the two floors above are only for living, sleeping and working. From the ground floor go the utility room and the battery room; from the upper floor goes the store that locks. The ground floor gets a wide foyer instead, with a door straight in from the carport, and the upstairs hall opens up.
- **Arrival:** the open stair comes down from the dining room, directly under the flight that goes up. It lands at the garden end of the **den**, and a hall leads to everything else.
- **The den** (5.20 × 5.80 m), under the living room, is the family's room for films and for the children during visits: a projector screen on the end wall, a big sofa, a play rug. It has no windows, which suits the projector.
- **The gym** (4.28 × 2.88 m), under the offices and the kitchen, is for the brother all year: a treadmill, weights, a mat.
- **The laundry** (2.48 × 2.80 m) is under the kitchen's tall units: washer, dryer, a sink, an ironing counter, and the end of a **laundry chute** from the upstairs linen cupboard, so nobody carries baskets down two floors.
- **Storage under the dining room:**
  - **the store that locks** (2.40 × 2.88 m): the owner's family's suitcases, beach things, toys and clothes while they are away. It is bigger than the upstairs store it replaces;
  - **the house store** (2.68 × 2.88 m): pantry overflow, drinks, tools, beach chairs.
- **Services along the front**, where the cistern is close:
  - **the pump room:** the cistern pump (the tank is 2 m away, under the carport), the booster for the upstairs showers, the greywater tank with its filter and pump, and the sump pump for the basement's perimeter drain;
  - **the battery room:** the batteries, the inverter and the main panel. It is under the ground-floor hall, so nothing wet is above it, and it has a fire door, its own extract and a raised plinth in case of a leak.
- **Dry and fresh:** waterproofing on the outside of every wall, a perimeter drain to the sump, and mechanical ventilation with dehumidification for the whole floor.
- **One way out:** the main stair (open question 19).

## Rooms

- **Den** 5.20 × 5.80 m (the stair stands in it); **gym** 4.28 × 2.88 m.
- **Laundry** 2.48 × 2.80 m.
- **Store that locks** 2.40 × 2.88 m; **house store** 2.68 × 2.88 m.
- **Pump room** 2.32 × 1.78 m; **battery room** 1.84 × 2.88 m.
- **Hall** (about 1.70 m wide).

## Sketch

Facing the house from the street; numbers on the right are metres from the house front.

```
┌──────────────────────────────┬───────────────────────┐  13.30
│ s                            │  GYM                  │
│ t   DEN                      │  (the brother's)      │
│ a   projector · sofa ·       ├────┬─▲────────────────┤  10.30
│ i   play rug                 ◄    │   LAUNDRY        │
│ r                            │HALL│   chute from the │
│ ↓ (lands at the garden end)  │    ◄   linen cupboard │
├──────────────┬───────────────┤    ├──────────┬──────┤   7.38
│ STORE THAT   │ HOUSE STORE   │    ▼          │BATT- │
│ LOCKS        │               ├──────────────►ERY   │
│ (owner's     │ pantry, tools,│ PUMP ROOM     │ROOM  │
│  family)     │ beach chairs  │               │      │
└──────────────┴───────────────┴───────────────┴──────┘   4.50
   (no basement under the carport: the 15 m³ cistern is buried there)
```

```yaml
level: -1
ffl_above_street: { value: -2.85, status: proposed }   # ground floor +0.15 minus 3.00
floor_to_floor: { value: 3.00, status: proposed }
ceiling_height: { value: 2.70, status: proposed }
extent: { value: "under the house from the dining room back (y 4.30-13.50), not under the carport, the front foyer or the porch", status: proposed }
purpose: { value: "the rooms that need no daylight (services, laundry, storage) plus a den and a gym, so the floors above are only for living, sleeping and working", status: settled }   # the owner's decision of 2026-11-26
finish: { value: "finished floor throughout: porcelain tile, warm-white walls; the den and the gym with acoustic ceilings", status: proposed }
rooms:   # origin = interior SW corner, size = [width_x, depth_y]
  - { id: entertainment, name: "Den (films, the children's playroom during visits)", origin: { value: [0.20, 7.50], status: proposed }, size: { value: [5.20, 5.80], status: proposed }, label_at: [3.40, 8.40] }   # the name sits clear of the sofa
  - { id: flex_room, name: "Gym (the brother's, all year)", origin: { value: [5.52, 10.42], status: proposed }, size: { value: [4.28, 2.88], status: proposed } }
  - { id: laundry, name: "Laundry (washer, dryer, sink, ironing; the chute from the linen cupboard)", origin: { value: [7.32, 7.50], status: proposed }, size: { value: [2.48, 2.80], status: proposed } }
  - { id: storage, name: "Store that locks (the owner's family's things while they are away)", origin: { value: [0.20, 4.50], status: proposed }, size: { value: [2.40, 2.88], status: proposed } }
  - { id: store, name: "House store (pantry overflow, drinks, tools, beach chairs)", origin: { value: [2.72, 4.50], status: proposed }, size: { value: [2.68, 2.88], status: proposed } }
  - { id: pump_room, name: "Pump room (cistern pump, booster, greywater tank, sump pump)", origin: { value: [5.52, 4.50], status: proposed }, size: { value: [2.32, 1.78], status: proposed } }
  - { id: battery_room, name: "Battery room (batteries, inverter, main panel; dry, nothing wet above)", origin: { value: [7.96, 4.50], status: proposed }, size: { value: [1.84, 2.88], status: proposed } }   # under the ground-floor hall
  - { id: hall, name: Hall, polygon: { value: "remainder of x 5.52-9.80, y 4.50-10.30", status: proposed }, label_at: [6.36, 8.90] }
den:
  screen: { value: { wall: north, width: 2.40, type: "projector screen" }, status: proposed }
  windows: { value: false, status: proposed }
laundry:
  chute: { value: "a 0.40 m stainless chute from the upstairs linen cupboard, down the back of the kitchen's tall units, into a basket in the laundry", status: proposed }
  drying: { value: "a heat-pump dryer; clothes can also go up to the deck's lines", status: proposed }
services:
  battery_room_under_dry_room: { value: true, status: proposed }   # under the ground-floor hall
  battery_plinth: { value: 0.30, status: proposed }               # raised off the floor in case of a leak
  waterproofing: { value: "external tanking on all basement walls", status: proposed }
  sump_pump: { value: "perimeter drain to a sump in the pump room", status: proposed }
  ventilation: { value: "mechanical ventilation with dehumidification, whole floor", status: proposed }
  greywater: { value: "the laundry, showers and basins drain to the greywater tank in the pump room, which pumps to the garden's drip lines", status: proposed }
  egress: { value: "one way out, by the main stair", status: proposed }   # open question 19
doors:   # wall = side of the named room; offset from that wall's west/south end (README)
  defaults: { height: 2.10, width: 0.90, style: "flush, hidden frame, wall colour", status: proposed }
  list:
    - { room: entertainment, wall: east, offset: 1.70, width: 1.00, type: pocket, to: hall, note: "sliding, keeps the den dark for films", status: proposed }
    - { room: storage, wall: north, offset: 1.40, width: 0.80, type: hinged, swing: in, to: entertainment, note: "locks", status: proposed }
    - { room: store, wall: north, offset: 1.20, type: hinged, swing: in, to: entertainment, status: proposed }
    - { room: flex_room, wall: south, offset: 0.30, type: hinged, swing: in, to: hall, status: proposed }
    - { room: laundry, wall: west, offset: 0.40, type: hinged, swing: in, to: hall, status: proposed }
    - { room: pump_room, wall: north, offset: 0.30, type: hinged, swing: in, to: hall, status: proposed }
    - { room: battery_room, wall: west, offset: 1.90, type: fire_door, swing: out, to: hall, note: "fire-rated, self-closing", status: proposed }
windows:
  list: []
  mechanical_extract: { value: [laundry, pump_room, battery_room], status: proposed }
cooling:
  ceiling_fans: { value: [entertainment, flex_room], status: proposed }
  split_ac: { value: [entertainment, flex_room], outdoor_units: valley_roof, status: proposed }
stairs:
  - id: main_stair
    arrives: { value: "the basement flight, directly under the flight that goes up: 17 risers of 0.176, 16 treads of 0.28 (4.48 m); top at y 7.50 off the dining room, foot at y 11.98, x 0.20-1.40", status: proposed }
    in_room: { value: entertainment, status: proposed }
```
