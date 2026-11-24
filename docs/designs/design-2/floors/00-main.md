# Floor 0 — Main floor

_First pass (2026-11-23): rooms and sizes. Second pass (2026-11-23): doors, windows, kitchen, deck and garden._

## Description

The family floor and the parents' home. It sits 0.15 m above the parking and garden, so it is step-free from the car to the bed.

- **Arrival**: the front door from the front strip, or the side door straight from car 1 in the parking lane. Both open into the foyer on the right, by the laundry and the guest half bath.
- **Hall**: runs the width of the house. Street-facing rooms are on one side of it; the open living, dining and kitchen area is on the other.
- **Living room**: double height under a vaulted ceiling, with tall glass to the deck and garden. The open stair climbs along its left wall (the neighbour wall, which can't have windows anyway).
- **Kitchen and dining**: normal height, under the bedrooms, but open to the living room. An L of counters runs along the right and back walls, with the sink under a garden window, an island seating 3 and a table for 8.
- **TV**: a freestanding low TV unit in the living room, with no wall, so the tall space stays open.
- **Deck and garden**: a 2.50 m deck across the back, level with the floor and shaded by the back balcony. Fruit trees grow in long deep planters along the back and left boundary walls, with planting behind the parking bay, all on greywater drip.

## Rooms

- **Parents' bedroom** (front left, street side, under the front balcony): 4.00 × 3.70 m, with built-in wardrobes.
- **Parents' bathroom**: 2.70 × 3.70 m, accessible, with his and hers basins, a large curbless shower and the WC. Its full depth stacks under the second-floor baths. The bedroom gets built-in wardrobes instead of a walk-in closet.
- **Office**: 3.16 × 3.70 m, street side.
- **Guest half bath** and **laundry**: side by side behind the foyer wall, 1.30 m wide.
- **Foyer**: 1.78 × 3.70 m. The front door is on the street side and the side door faces the parking lane.
- **Living, dining and kitchen**: one open space, 10.92 × 6.00 m. The living part is 5.50 m wide including the stair and is double height.

## Sketch

Facing the house from the street; numbers on the right are metres from the street line.

```
┌────────────────────────────────────────────┬───────────────────────┐  12.82 back wall · deck & garden beyond
│     │                :                     │                       │
│  S  │     LIVING     :       DINING        │                       │
│  T  │ double height, :                     │   car 2      car 3    │
│  A  │vaulted ceiling :       KITCHEN       │                       │
│  I  │                :  window to garden   │  (BBQ lounge above)   │
│  R  │  4.18 x 6.00   :     5.30 x 6.00     │                       │
│     │                :                     │                       │
│                      :                     │                       │
│ HALL 1.10 wide · open to the living        └─────────┐             │   6.82
├────────────────┬──────────┬────────────┬─────┬───────┤    car 1    │
│    PARENTS'    │ PARENTS' │   OFFICE   │ WC  │ FOYER │             │
│    BEDROOM     │   BATH   │            ├─────┤       ◄ side door   │
│                │          │            │     │       │             │
│  4.00 x 3.70   │2.70x3.70 │3.16 x 3.70 │LAUN │ 1.78w │             │
└────────────────┴──────────┴────────────┴─────┴───────┘             │   1.50 house front
                                                 ▲front     ▲ gate   │   0.00 street
```

```yaml
level: 0
ffl_above_street: { value: 0.15, status: settled }
floor_to_floor: { value: 3.20, status: proposed }
ceiling_height: { value: 2.70, status: proposed }
usable_interior: { value: "x 0.20-13.62 for y 0.20-5.12; x 0.20-11.12 for y 5.12-11.12", status: proposed }
accessibility:
  step_free: { value: true, status: settled }
  door_clear_width: { value: 0.90, status: proposed }   # as Design 1
  curbless_showers: { value: true, status: proposed }
double_height:
  zone: { value: { x: [0.20, 5.70], y: [5.12, 11.12] }, status: settled }   # living room only
  ceiling: { value: "vaulted (sloped) to ~6 m at its highest", status: proposed }
zoning:
  street_side: { value: [main_bedroom, main_bath, office, guest_wc, laundry, foyer], status: settled }
  garden_side: { value: [living, dining, kitchen], status: settled }
parents_wardrobes: { value: "built-in, in the bedroom (no walk-in closet)", status: settled }
rooms:   # origin = interior SW corner, size = [width_x, depth_y]
  - { id: main_bedroom, name: Parents' bedroom (built-in wardrobes), faces: street, origin: { value: [0.20, 0.20], status: settled }, size: { value: [4.00, 3.70], status: settled } }
  - { id: main_bath, name: "Parents' bathroom (accessible: 2 basins, curbless shower, WC)", origin: { value: [4.32, 0.20], status: settled }, size: { value: [2.70, 3.70], status: settled } }
  - { id: office, name: Office, faces: street, origin: { value: [7.14, 0.20], status: settled }, size: { value: [3.16, 3.70], status: settled } }
  - { id: guest_wc, name: Guest half bath, origin: { value: [10.42, 0.20], status: settled }, size: { value: [1.30, 1.60], status: settled } }
  - { id: laundry, name: Laundry, origin: { value: [10.42, 1.92], status: settled }, size: { value: [1.30, 1.98], status: settled } }
  - { id: foyer, name: Foyer (front door + side door from the parking), origin: { value: [11.84, 0.20], status: settled }, size: { value: [1.78, 3.70], status: settled } }
  - { id: hall, name: Hall (open to the living area), origin: { value: [0.20, 4.02], status: settled }, size: { value: [13.42, 1.10], status: settled } }
  - { id: living_kitchen, name: Open living / dining / kitchen, faces: garden, origin: { value: [0.20, 5.12], status: settled }, size: { value: [10.92, 6.00], status: settled } }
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
    - { room: foyer, wall: south, offset: 0.39, width: 1.00, type: front_entry, to: front_strip, status: settled }
    - { room: foyer, wall: east, offset: 1.60, width: 1.00, type: side_entry, to: parking_lane, note: "step-free, beside car 1", status: settled }
    - { room: foyer, wall: north, offset: 0.29, width: 1.20, type: opening, to: hall, status: settled }
    - { room: main_bedroom, wall: north, offset: 2.80, width: 1.00, type: pocket, to: hall, status: settled }
    - { room: main_bedroom, wall: east, offset: 2.60, type: pocket, to: main_bath, status: settled }
    - { room: office, wall: north, offset: 0.30, type: hinged, swing: in, to: hall, status: settled }
    - { room: guest_wc, wall: east, offset: 0.40, width: 0.80, type: hinged, swing: out, to: foyer, status: settled }
    - { room: laundry, wall: north, offset: 0.20, type: pocket, to: hall, status: settled }
    - { room: living_kitchen, wall: south, offset: 0.00, width: 10.92, type: opening, to: hall, note: "fully open to the hall (no wall)", status: settled }
windows:
  glass: { value: "laminated, solar-control coating, dark bronze frames", status: proposed }   # as Design 1
  front_back: { value: "floor-to-ceiling sliding glass, as Design 1", status: settled }
  list:
    - { room: main_bedroom, wall: south, offset: 0.80, width: 2.40, height: 2.50, sill: 0.00, type: slider, screen: composite_slats, status: settled }
    - { room: main_bath, wall: south, offset: 0.55, width: 1.60, height: 0.60, sill: 1.60, type: frosted_strip, status: settled }
    - { room: office, wall: south, offset: 0.58, width: 2.00, height: 2.50, sill: 0.00, type: slider, screen: composite_slats, status: settled }
    - { room: guest_wc, wall: south, offset: 0.35, width: 0.60, height: 0.60, sill: 1.60, type: frosted_strip, status: settled }
    - { room: living_kitchen, wall: north, at_x: 1.52, width: 4.18, height: 5.70, sill: 0.00, type: slider_wall, to: deck, note: "full double height: sliding below, fixed glass above", status: settled }
    - { room: living_kitchen, wall: north, at_x: 5.90, width: 1.40, height: 2.50, sill: 0.00, type: slider, to: deck, note: "dining to the deck", status: proposed }
    - { room: living_kitchen, wall: north, at_x: 8.60, width: 1.60, height: 1.20, sill: 1.05, type: kitchen_window, status: settled }
  mechanical_extract: { value: [guest_wc, laundry], status: proposed }
finishes:
  value: { value: "as Design 1: light stone-look porcelain in living areas, wood-look porcelain in the bedroom and office, smooth warm-white plaster", status: proposed }
  floor_private: { value: "wood-look porcelain", rooms: [main_bedroom, office], status: proposed }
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
outdoor:
  - { id: rear_garden, from: [0.00, 11.32], to: [17.32, 15.82], depth: { value: 4.50, status: settled }, note: "full lot width (the deck and the planting behind the parking sit on it)", status: settled }
  - { id: rear_deck, from: [0.00, 11.32], to: [11.32, 13.82], depth: { value: 2.50, status: settled }, level: 0.15, step_free: true, note: "shaded by the back balcony", status: settled }
  - { id: tree_planters, where: "long deep planters (~1.20 m) along the back and left boundary walls", irrigation: greywater_drip, status: settled }
  - { id: parking_garden, from: [11.32, 11.32], to: [17.32, 15.82], note: "planting behind the parking bay", status: settled }
```
