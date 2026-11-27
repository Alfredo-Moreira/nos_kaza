# Floor 1 — First floor (my family's holiday home)

_Proposed 2026-11-25 (Design 5). Every value is `proposed`._

## Description

My family's home for a few weeks a year: a couple and up to two children, and now and then a guest. It covers the whole plot width, so it is bigger than my brother's: it also roofs the car ramp. For the rest of the year it **locks up** ("away mode").

- **Arrival:** the shared stair, 26 steps from the street. My **front door** is on the stair landing, directly above my brother's: solid, wood-look, with a **keypad lock** (codes for the family and the cleaners).
- **A hall** runs from the door to the living room, and a short corridor runs across the house to the bedrooms and the dressing room.
- **On the street,** opening onto a **1.20 m balcony** with a solid 1.30 m guard and planters:
  - **my bedroom** (3.60 × 3.90 m), over the car ramp;
  - **the kids' bedroom** (3.18 × 3.90 m), two beds.

  Both have floor-to-ceiling glass behind **lockable sliding slat screens**.
- **In the middle,** with mechanical extract:
  - **my bathroom**, across the corridor from my bedroom;
  - **the family bathroom** (with a bath for the kids), behind the stair;
  - **the lock-up dressing room** (3.20 × 1.96 m): wardrobes and shelves where our clothes, beach things and suitcases stay locked while we're away.
- **On the garden,** over my brother's rooms:
  - **open living, kitchen and dining** (the same kitchen as his, stacked, so the pipes line up; the living room keeps the whole 5.00 m of glass);
  - **my office** (3.00 × 3.88 m), where bedroom 3 was: a door I can close for video calls, the desk on the party wall beside the garden glass, shelves, and a **sofa bed** for a guest;
  - **the laundry**, off the kitchen.

  The garden-side glass has **French-balcony guards** instead of a balcony: 1.30 m of close vertical bronze bars (gaps under 9 cm, nothing to climb), as in the other designs. A rear balcony would bring the façade closer than 5 m to the back boundary (CTE art. 22 nº2 counts projections).
- **Away mode:** the keypad lock; a motorised valve that shuts off my water remotely; the split AC runs a dehumidify schedule over Starlink while the rest stays off; the slat screens lock; the dressing room locks. My brother can check on it, but it is my home, not a guest annex.
- **Cooling:** cross-ventilation from the balcony to the garden glass; ceiling fans in every room; split AC in the two bedrooms, the office and the living room.

## Rooms

- **My bedroom** 3.60 × 3.90 m; **kids' bedroom** 3.18 × 3.90 m; **my office** 3.00 × 3.88 m (11.6 m², with a sofa bed).
- **My bathroom** 2.26 × 1.96 m; **family bathroom** 2.50 × 1.80 m; **laundry** 3.00 × 1.78 m; **dressing room** 3.20 × 1.96 m.
- **Living · kitchen · dining** 6.48 × 5.78 m (about 37 m²); **hall and corridor** about 10 m².
- About **106 m² usable** (a T2 with an office; the CTE minimum for a T2 is 54 m², 68.4 m² if the office counts as a bedroom), plus the **7.1 × 1.2 m balcony**.

## Sketch

Facing the house from the street; distances on the right are from the house front.

```
┌──[ glass, French guard ]──┬─[ glass ]────┐  13.50
│ ▓ cook  ┌──┐              │  MY OFFICE   │
│ ▓       │is│   ┌─────┐    ◄ (sofa bed    │
│ ▓       │la│   │table│    │  for a guest)│   9.42
│ ▓       │nd│   └─────┘    ├──────────────┤
│ ▓▓▓▓▓▓  └──┘  LIVING ·    ◄  LAUNDRY     │   7.52
├─────────┐ ┌──┐ KITCHEN ───┴──────────────┤
│ FAMILY  ◄ │H │ MY BATH  │ DRESSING ROOM  │
│ BATH    │ │A │          │ (locks up)     │   5.44
├─────────┤ │L ├───◄──────┴──────◄─────────┤
│ SHARED  ◄═╡L     corridor                │   4.10
│ STAIR   │ └◄────────────┬──────◄─────────┤
│         │ KIDS' BEDROOM │  MY BEDROOM    │
│         │  [ glass ]    │  [ glass ]     │
└─────────┴───────────────┴────────────────┘   0.00
     ═══════════ balcony 1.20, solid guard ═══════════   −1.20
```

```yaml
level: 1
ffl_above_street: { value: 4.50, status: proposed }     # ground floor +1.30 plus 3.20
floor_to_floor: { value: 3.20, status: proposed }
ceiling_height: { value: 2.70, status: proposed }
occupant: { value: owner, status: settled }             # the scenario's brief: the owner's family, on vacation
zoning:
  street_side: { value: [owner_bedroom, kids_bedroom], status: proposed }
  garden_side: { value: [living_kitchen, owner_office, laundry], status: proposed }   # 2026-11-26: my office takes bedroom 3's place
  middle: { value: "stair, baths, dressing room, hall and corridor", status: proposed }
  stack_wet_rooms: { value: "family bath over the brother's bath, my bath over his laundry, my laundry over his shower room, kitchen over kitchen", status: proposed }
away_mode:
  smart_lock: { value: "keypad on the front door: codes for the family and a scheduled cleaner", status: proposed }
  water_shutoff: { value: "motorised valve on this home's supply, remote", status: proposed }
  dehumidify: { value: "split AC dehumidify schedule over Starlink; the other units stay off", status: proposed }
  screens: { value: "the street windows' sliding slat screens lock", status: proposed }
  lock_up_room: { value: owner_closet, status: proposed }
  away_mode_needed: { value: true, status: settled }    # carried over
home_office: { value: owner_office, status: proposed }   # 2026-11-26: the owner decided each brother gets a closed office with a window
kitchen: { value: "the ground floor's L, stacked (on the west wall and the bathroom wall, hood ducted out the back wall), with a free-standing island (downstairs it is a peninsula beside the office)", dining_seats: 6, status: proposed }
rooms:   # origin = interior SW corner, size = [width_x, depth_y]
  - { id: kids_bedroom, name: "Kids' bedroom (two beds)", faces: street, origin: { value: [2.90, 0.20], status: proposed }, size: { value: [3.18, 3.90], status: proposed } }
  - { id: owner_bedroom, name: My bedroom, faces: street, origin: { value: [6.20, 0.20], status: proposed }, size: { value: [3.60, 3.90], status: proposed } }   # over the car ramp
  - { id: hall, name: "Hall and corridor (front door from the stair landing)", polygon: { value: "remainder of x 2.90-9.80, y 4.22-7.52", status: proposed }, label_at: [3.50, 6.50] }
  - { id: shared_bath, name: "Family bathroom (bath for the kids)", origin: { value: [0.20, 5.60], status: proposed }, size: { value: [2.50, 1.80], status: proposed } }   # over the brother's bath
  - { id: owner_bath, name: My bathroom, origin: { value: [4.22, 5.44], status: proposed }, size: { value: [2.26, 1.96], status: proposed } }   # over the brother's laundry
  - { id: owner_closet, name: "Lock-up dressing room (clothes, beach things, suitcases)", origin: { value: [6.60, 5.44], status: proposed }, size: { value: [3.20, 1.96], status: proposed } }   # over the ramp's trench
  - { id: living_kitchen, name: Open living / kitchen / dining, faces: garden, polygon: { value: "remainder of x 0.20-6.68, y 7.52-13.30 (~37 m2)", status: proposed } }
  - { id: laundry, name: Laundry, origin: { value: [6.80, 7.52], status: proposed }, size: { value: [3.00, 1.78], status: proposed } }   # over the brother's shower room
  - { id: owner_office, name: "My office (desk, shelves, a sofa bed for a guest; a door for video calls)", faces: garden, origin: { value: [6.80, 9.42], status: proposed }, size: { value: [3.00, 3.88], status: proposed } }   # 2026-11-26: where bedroom 3 was
fixtures:
  - { type: kitchen_counter, from: [0.20, 7.52], to: [2.10, 8.12], facing: north, note: "on the bathroom wall: sink and dishwasher", status: proposed }
  - { type: kitchen_counter, from: [0.20, 8.12], to: [0.80, 10.40], facing: east, note: "on the west party wall: hob under a hood, ovens, drawers", status: proposed }
  - { type: kitchen_island, from: [2.00, 9.32], to: [2.90, 10.92], facing: east, seats: 3, status: proposed }
  - { type: dining_table, center: [4.90, 9.00], size: [1.80, 0.90], seats: 6, status: proposed }
doors:   # wall = side of the named room; offset from that wall's west/south end (README)
  defaults: { height: 2.40, width: 0.90, style: "flush, hidden frame, wall colour", status: proposed }
  list:
    - { room: hall, wall: west, offset: 0.08, width: 1.00, type: apartment_entry, to: shared_stair, note: "my front door: solid, wood-look, keypad lock", status: proposed }
    - { room: kids_bedroom, wall: north, offset: 0.05, type: hinged, swing: in, to: hall, status: proposed }
    - { room: owner_bedroom, wall: north, offset: 0.30, type: hinged, swing: in, to: hall, status: proposed }
    - { room: shared_bath, wall: east, offset: 0.20, type: pocket, to: hall, status: proposed }
    - { room: owner_bath, wall: south, offset: 0.60, type: pocket, to: hall, status: proposed }
    - { room: owner_closet, wall: south, offset: 0.40, type: hinged, swing: in, lock: true, to: hall, note: "locks while we're away", status: proposed }
    - { room: laundry, wall: west, offset: 0.30, type: pocket, to: living_kitchen, status: proposed }
    - { room: owner_office, wall: west, offset: 0.40, type: hinged, swing: in, to: living_kitchen, note: "a closed door for video calls", status: proposed }
windows:
  glass: { value: "laminated solar-control glass, dark bronze marine-grade aluminium frames, insect and dust screens", status: proposed }
  list:
    - { room: kids_bedroom, wall: south, offset: 0.40, width: 2.40, height: 2.50, sill: 0.00, type: slider, to: balcony_front, screen: composite_slats, status: proposed }
    - { room: owner_bedroom, wall: south, offset: 0.60, width: 2.40, height: 2.50, sill: 0.00, type: slider, to: balcony_front, screen: composite_slats, status: proposed }
    - { room: living_kitchen, wall: north, at_x: 0.90, width: 5.00, height: 2.50, sill: 0.00, type: slider, guard: french_1.30, note: "French-balcony guard (vertical bronze bars): no rear balcony (5 m rule)", status: proposed }
    - { room: owner_office, wall: north, offset: 0.40, width: 2.20, height: 2.50, sill: 0.00, type: slider, guard: french_1.30, note: "the desk stands beside it, on the party wall, lit from the side", status: proposed }
    - { room: shared_stair, wall: south, offset: 1.75, width: 0.60, height: 2.50, sill: 0.20, type: window, note: "the stair's glass slot", status: proposed }
  mechanical_extract: { value: [shared_bath, owner_bath, laundry, owner_closet], status: proposed }
balconies:
  depth: { value: 1.20, status: proposed }
  front: { value: { x: [2.90, 10.00], y: [-1.20, 0.00] }, status: proposed }   # over the front strip and the top of the ramp; 0.30 m short of the street line
  guard: { value: "solid, not glass, kid-safe", status: settled }   # carried over
  guard_height: { value: 1.30, status: settled }                     # carried over
  planters: { value: [[5.84, -0.50, 6.66, -0.12], [9.30, -0.50, 9.90, -0.12]], status: proposed }   # between and beside the sliders; greywater drip
cooling:
  ceiling_fans: { value: [living_kitchen, owner_bedroom, kids_bedroom, owner_office], status: proposed }
  split_ac: { value: [living_kitchen, owner_bedroom, kids_bedroom, owner_office], outdoor_units: roof, status: proposed }
stairs:
  - { id: shared_stair, ref: "floors/00-ground.md#shared_stair", landing_level: 4.50, status: proposed }
```
