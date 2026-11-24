# Floor 0 — Main floor

_First pass (2026-11-23): rooms and sizes. Second pass (2026-11-23): doors, windows, kitchen, deck and garden._

## Description

The family floor and the parents' home. It sits 0.15 m above the parking and garden, so it is step-free from the car to the bed.

- **Arrival**: two cars park side by side in a covered carport at the front right; a third parks on the street. The **main entrance** opens from the back of the carport into the foyer, so you walk from the car (or through the gate) under the pergola straight to the door. The foyer has the guest WC and the laundry beside it and a walk-in pantry behind it, and opens wide to the hall and the dining area. Built 2026-11-24 in the space where cars 2 and 3 used to park.
- **Hall**: runs the width of the house. Street-facing rooms are on one side of it; the open living, dining and kitchen area is on the other.
- **Living room**: double height under a vaulted ceiling, with tall glass to the deck and garden. The open stair climbs along its left wall (the neighbour wall, which can't have windows anyway).
- **Kitchen and dining**: normal height, under the bedrooms, but open to the living room. An L of counters runs along the right and back walls, with the sink under a garden window, an island seating 3 and a table for 8.
- **TV**: a freestanding low TV unit in the living room, with no wall, so the tall space stays open.
- **Deck and garden**: a 2.50 m deck across the back, level with the floor and shaded by the back balcony. Fruit trees grow in long deep planters along the back and left boundary walls, with planting behind the parking bay, all on greywater drip.

## Rooms

- **Parents' suite** (street side): bedroom 4.00 × 3.70 m, then a **walk-in closet** (1.80 × 3.70 m), then the bathroom (2.70 × 3.70 m, accessible, with his and hers basins, a large curbless shower and the WC).
- **Office**: smaller now, 2.06 × 3.70 m, street side.
- **Foyer** (2.24 × 4.40 m), **guest WC** (2.12 × 2.10 m), **laundry** (2.12 × 2.18 m) and **walk-in pantry** (4.48 × 2.10 m) in the back right.
- **Guest stair**: an outdoor stair along the right boundary, from the back of the carport straight up into the BBQ lounge, so guests never go through the house.
- **Living, dining and kitchen**: one open space, 10.92 × 6.00 m. The living part is 5.50 m wide including the stair and is double height.

## Sketch

Revised 2026-11-24. Facing the house from the street; numbers on the right are metres from the street line.

```
┌────────────────────────────────────────────┬─────────┬────────┬────┐  12.82  back wall
│     │                :                     │ PANTRY  │GUEST WC│    │
│  S  │     LIVING     :  DINING · KITCHEN   │ walk-in │        │ G  │
│  T  │(double height) :                     │         ├────────┤ U  │
│  A  │                :                     │         │LAUNDRY │ E  │
│  I  │                :                     ──────────┴────────┤ S  │
│  R  │                :                    ◄       FOYER       │ T  │
│     │                :                 open   main entrance   │ ▲  │
│ HALL                 :                                        │    │
├────────────────┬──────┬───────────┬────────┬────────▲ door────┴────┤   5.80  carport back
│    PARENTS'    │ WALK │ PARENTS'  │ OFFICE │                       │
│    BEDROOM     │ -IN  │   BATH    │        │        CARPORT        │
│                │      │           │        │   car A      car B    │
│  4.00 x 3.70   │ 1.80 │ 2.70x3.70 │ 2.06w  │                       │
└────────────────┴──────┴───────────┴────────┤ garage-style pergola  │   1.50  house front
                                             │      6.00 x 5.80      │
                                             │                       │
                                             └ gate ─────────────────┘   0.00  street
```

```yaml
level: 0
ffl_above_street: { value: 0.15, status: settled }
floor_to_floor: { value: 3.20, status: proposed }
ceiling_height: { value: 2.70, status: proposed }
usable_interior: { value: "x 0.20-13.62 for y 0.20-5.12; x 0.20-11.12 for y 5.12-11.12", status: proposed }
drains_through_ceiling_below: { value: [main_bath, guest_wc, laundry], status: proposed }   # main_bath over Office 2 (agreed 2026-11-24); guest WC + laundry over the basement storage
accessibility:
  step_free: { value: true, status: settled }
  door_clear_width: { value: 0.90, status: proposed }   # as Design 1
  curbless_showers: { value: true, status: proposed }
double_height:
  zone: { value: { x: [0.20, 5.70], y: [5.12, 11.12] }, status: settled }   # living room only
  ceiling: { value: "vaulted (sloped) to ~6 m at its highest", status: proposed }
zoning:
  street_side: { value: [main_bedroom, main_closet, main_bath, office], status: settled }
  back_right: { value: [foyer, guest_wc, laundry, pantry], status: settled }   # where cars 2 and 3 used to park
  garden_side: { value: [living, dining, kitchen], status: settled }
parents_wardrobes: { value: "walk-in closet between the bedroom and the bath (revised 2026-11-24)", status: settled }
rooms:   # origin = interior SW corner, size = [width_x, depth_y]
  - { id: main_bedroom, name: Parents' bedroom, faces: street, origin: { value: [0.20, 0.20], status: settled }, size: { value: [4.00, 3.70], status: settled } }
  - { id: main_closet, name: Parents' walk-in closet (walk-through to the bath), origin: { value: [4.32, 0.20], status: settled }, size: { value: [1.80, 3.70], status: settled } }
  - { id: main_bath, name: "Parents' bathroom (accessible: 2 basins, curbless shower, WC)", origin: { value: [6.24, 0.20], status: settled }, size: { value: [2.70, 3.70], status: settled } }
  - { id: office, name: Office (smaller), faces: street, origin: { value: [9.06, 0.20], status: settled }, size: { value: [2.06, 3.70], status: settled } }
  - { id: hall, name: Hall (open to the living area), origin: { value: [0.20, 4.02], status: settled }, size: { value: [10.92, 1.10], status: settled } }
  - { id: living_kitchen, name: Open living / dining / kitchen, faces: garden, origin: { value: [0.20, 5.12], status: settled }, size: { value: [10.92, 6.00], status: settled } }
  - { id: foyer, name: Foyer (main entrance from the carport), origin: { value: [11.44, 4.50], status: settled }, size: { value: [2.24, 4.40], status: settled } }
  - { id: guest_wc, name: Guest WC, origin: { value: [13.80, 4.50], status: settled }, size: { value: [2.12, 2.10], status: settled } }
  - { id: laundry, name: Laundry, origin: { value: [13.80, 6.72], status: settled }, size: { value: [2.12, 2.18], status: settled } }
  - { id: pantry, name: Walk-in pantry, origin: { value: [11.44, 9.02], status: settled }, size: { value: [4.48, 2.10], status: settled } }
living_tv: { value: "freestanding low TV unit; no feature wall", status: settled }
zones:   # furniture zones inside living_kitchen (not walled)
  living: { value: { x: [1.52, 5.70], y: [5.12, 11.12] }, status: proposed }   # double height; stair along x 0.20-1.40
  dining: { value: { x: [5.82, 9.00], y: [5.12, 7.40] }, status: proposed }
  kitchen: { value: { x: [7.40, 11.12], y: [7.50, 11.12] }, status: proposed }  # sink window to the garden
kitchen:
  layout: { value: "L along the right wall and the back wall + island seating 3", status: settled }
  sink: { value: "under a window to the garden", status: settled }
  hood_vent: { value: "straight out through the back wall", status: settled }
  dining_seats: { value: 8, status: settled }
fixtures:
  - { type: kitchen_counter, from: [10.52, 7.50], to: [11.12, 11.12], note: "leg A along the right wall", status: proposed }
  - { type: kitchen_counter, from: [7.40, 10.52], to: [10.52, 11.12], note: "leg B along the back wall, sink under the window", status: proposed }
  - { type: kitchen_island, from: [7.60, 8.30], to: [9.40, 9.20], seats: 3, status: proposed }
  - { type: hood, on: "leg B back wall", vent: rear_wall, status: proposed }
  - { type: dining_table, center: [7.40, 6.30], size: [2.40, 1.00], seats: 8, status: proposed }
doors:   # wall = side of the named room; offset from that wall's west/south end (README)
  defaults: { height: 2.40, width: 0.90, style: "flush, hidden frame, wall colour", status: settled }   # 0.90 clear, accessible
  list:
    - { room: foyer, wall: south, offset: 0.60, width: 1.00, type: front_entry, to: carport, note: "main entrance, under the carport pergola", status: settled }
    - { room: foyer, wall: west, offset: 0.00, width: 2.20, type: opening, to: hall, note: "open to the hall and the dining area", status: settled }
    - { room: main_bedroom, wall: north, offset: 2.80, width: 1.00, type: pocket, to: hall, status: settled }
    - { room: main_bedroom, wall: east, offset: 2.60, type: pocket, to: main_closet, status: settled }
    - { room: main_closet, wall: east, offset: 2.60, type: pocket, to: main_bath, status: settled }
    - { room: office, wall: north, offset: 0.30, type: hinged, swing: in, to: hall, status: settled }
    - { room: guest_wc, wall: west, offset: 0.60, type: pocket, to: foyer, status: proposed }
    - { room: laundry, wall: west, offset: 0.60, type: pocket, to: foyer, status: proposed }
    - { room: pantry, wall: south, offset: 0.40, type: pocket, to: foyer, note: "groceries straight from the car", status: proposed }
    - { room: living_kitchen, wall: south, offset: 0.00, width: 10.92, type: opening, to: hall, note: "fully open to the hall (no wall)", status: settled }
windows:
  glass: { value: "laminated, solar-control coating, dark bronze frames", status: proposed }   # as Design 1
  front_back: { value: "floor-to-ceiling sliding glass, as Design 1", status: settled }
  list:
    - { room: main_bedroom, wall: south, offset: 0.80, width: 2.40, height: 2.50, sill: 0.00, type: slider, screen: composite_slats, status: settled }
    - { room: main_bath, wall: south, offset: 0.55, width: 1.60, height: 0.60, sill: 1.60, type: frosted_strip, status: settled }
    - { room: office, wall: south, offset: 0.33, width: 1.40, height: 2.50, sill: 0.00, type: slider, screen: composite_slats, status: proposed }
    - { room: guest_wc, wall: east, offset: 0.60, width: 0.80, height: 0.60, sill: 1.60, type: frosted_strip, status: proposed }
    - { room: laundry, wall: east, offset: 0.60, width: 0.90, height: 0.80, sill: 1.20, type: window, status: proposed }
    - { room: pantry, wall: north, offset: 1.80, width: 1.00, height: 0.60, sill: 1.40, type: window, status: proposed }
    - { room: living_kitchen, wall: north, at_x: 1.52, width: 4.18, height: 5.70, sill: 0.00, type: slider_wall, to: deck, note: "full double height: sliding below, fixed glass above", status: settled }
    - { room: living_kitchen, wall: north, at_x: 5.90, width: 1.40, height: 2.50, sill: 0.00, type: slider, to: deck, note: "dining to the deck", status: proposed }
    - { room: living_kitchen, wall: north, at_x: 8.60, width: 1.60, height: 1.20, sill: 1.05, type: kitchen_window, status: settled }
  mechanical_extract: { value: [guest_wc, laundry], status: proposed }
finishes:
  value: { value: "as Design 1: light stone-look porcelain in living areas, wood-look porcelain in the bedroom and office, smooth warm-white plaster", status: proposed }
  floor_private: { value: "wood-look porcelain", rooms: [main_bedroom, main_closet, office], status: proposed }
cooling:
  ceiling_fans: { value: [living_kitchen, main_bedroom], status: proposed }
  split_ac: { value: [main_bedroom, office], outdoor_units: roof, status: proposed }
stairs:
  - id: main_stair
    type: { value: "straight, open, along the left wall inside the living room", status: settled }
    flight_width: { value: 1.20, status: proposed }
    tread: { value: 0.28, status: proposed }
    rises: { value: south, status: proposed }   # going up runs toward the street (foot by the garden glass)
    up_flight: { value: "18 risers of 0.178, 17 treads of 0.28 (4.76 m): foot at y 9.88, top at y 5.12 on the upstairs hall", status: proposed }
    down_flight: { value: "to the basement, directly below the up flight: 16 risers of 0.175, top at y 5.12 off the hall, foot at y 9.32", status: proposed }
    box_interior: { value: { x: [0.20, 1.40], y: [5.12, 9.88] }, status: proposed }
    in_room: { value: living_kitchen, status: settled }   # open stair inside the living room
    basement_flight_guard: { value: "solid, kid-safe; gate at the top, in the hall", status: settled }
    open_side_guard: { value: { height: 1.00, style: "solid, kid-safe" }, status: proposed }   # the side away from the wall, both flights
  - id: guest_stair
    type: { value: "outdoor, straight, from the back of the carport up into the BBQ lounge", status: settled }
    box: { value: { x: [16.12, 17.32], y: [4.40, 9.16] }, status: proposed }   # along the right boundary; 18 risers of 0.178, 17 treads of 0.28
    rises: { value: north, status: proposed }
    tread: { value: 0.28, status: proposed }
    goes_to_level: { value: 1, status: settled }
    purpose: { value: "guests reach the lounge from the gate without going through the house", status: settled }
outdoor:
  - { id: rear_garden, from: [0.00, 11.32], to: [17.32, 15.82], depth: { value: 4.50, status: settled }, note: "full lot width (the deck and the planting behind the parking sit on it)", status: settled }
  - { id: rear_deck, from: [0.00, 11.32], to: [11.32, 13.82], depth: { value: 2.50, status: settled }, level: 0.15, step_free: true, note: "shaded by the back balcony", status: settled }
  - { id: tree_planters, where: "long deep planters (~1.20 m) along the back and left boundary walls", irrigation: greywater_drip, status: settled }
  - { id: parking_garden, from: [11.32, 11.32], to: [17.32, 15.82], note: "planting behind the parking bay", status: settled }
```
