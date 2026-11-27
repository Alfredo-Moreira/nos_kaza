# Floor 1 — Upper floor (all the bedrooms)

_Redesigned 2026-11-26 (Design 7). Revised the same day: the store that locks moved to the new basement, and the hall opened up into a homework nook. Every value is `proposed`. "Upper floor" is the floor directly above the ground floor (US "second floor")._

## Description

All four bedrooms are on this floor, off one hall: both families sleep side by side, and nothing locks off a part of the house. The stair arrives on a landing that opens straight onto the hall.

- **On the street (south), behind the loggia:**
  - **Our bedroom** (3.56 × 3.62 m), with its own **shower room** behind it.
  - **The kids' room** (3.40 × 3.62 m), two single beds and a desk.
  - Both open onto the **loggia** with wide sliding doors. The loggia is 1.40 m deep, behind a solid 1.30 m kid-safe guard and a teak-tone slat veil from its floor to its roof. It shades the street glass whichever way the street faces, covers the front door and the front of the garage below, and is where we have breakfast.
- **In the middle (no daylight needed):**
  - the **homework nook**, where the lockable store was: a built-in desk and shelves open to the hall, lit from the stair. Our family's things while we are away now go in the **store that locks in the basement**, which is bigger;
  - a **linen cupboard**;
  - the **shared bath**, with a bathtub for the children, behind the stair, for the kids' room, bedroom 2 and guests;
  - my brother's **bath** and **walk-in closet**, entered from his bedroom.
- **On the garden (north):**
  - **My brother's bedroom** (5.40 × 3.14 m), with his bath and walk-in closet behind it;
  - **Bedroom 2** (4.08 × 3.14 m), next to his: a guest room or study now, his child's room later.
  - Both have full-height sliding glass with a solid French guard at 1.30 m, over the deck's pergola.
- **The hall** runs across the floor behind the street rooms, along the stair, and behind the garden rooms. It takes its light from the stair: the landing opens onto it 1.50 m wide, and the stair has a window at each half landing and the roof light at the top.

## Rooms

- **Street side:** our bedroom 3.56 × 3.62 m; kids' room 3.40 × 3.62 m; loggia 7.08 × 1.40 m.
- **Middle:** our shower room 2.48 × 2.48 m; homework nook 1.82 × 1.72 m (open to the hall); linen 1.22 × 2.36 m; shared bath 2.40 × 3.38 m; brother's bath 2.48 × 2.40 m; brother's walk-in closet 1.82 × 1.84 m; hall about 13 m².
- **Garden side:** brother's bedroom 5.40 × 3.14 m; bedroom 2 4.08 × 3.14 m.

## Sketch

Facing the house from the street; distances on the right are from the house front.

```
┌───────────────────────────────┬────────────────────┐  12.20
│  BROTHER'S BEDROOM            │  BEDROOM 2         │
│  5.40 x 3.14                  │  (child's room     │
│                               │   later)           │
├─────────────┬────────┬────[d]─┴[d]──┬─────────────┤   9.06
│ BROTHER'S   │ WALK-IN│  hall        │             │
│ BATH        │ CLOSET ├──────┐       │  SHARED     │   7.62
├─────────────┼────────┤LINEN │ hall  ◄  BATH       │
│ OUR SHOWER  │HOMEWORK│      │       │  (tub)      │
│ ROOM        │ NOOK   │      │       │             │   5.26
│             │ (open)  ──────┴───────┼─────────────┤   5.44
│             │   hall                ◄ landing     │   3.94
├────[d]──────┴[d]──┬──[d]────────────┤             │
│  OUR BEDROOM      │  KIDS' ROOM     │  STAIR (U)  │
│  3.56 x 3.62      │  3.40 x 3.62    │             │
└──[ sliding ]──────┴──[ sliding ]────┴─────────────┘   0.00
│  LOGGIA 1.40: solid 1.30 guard, teak slat veil  │       −1.40
```

```yaml
level: 1
ffl_above_street: { value: 3.35, status: proposed }   # ground floor +0.15 plus 3.20
floor_to_floor: { value: 3.20, status: proposed }
ceiling_height: { value: 2.70, status: proposed }
rooms:   # origin = interior SW corner, size = [width_x, depth_y]
  - { id: owner_bedroom, name: "Owner's bedroom (onto the loggia)", faces: street, origin: { value: [0.20, 0.20], status: proposed }, size: { value: [3.56, 3.62], status: proposed } }
  - { id: kids_bedroom, name: "Kids' room (owner's children; onto the loggia)", faces: street, origin: { value: [3.88, 0.20], status: proposed }, size: { value: [3.40, 3.62], status: proposed } }
  - { id: owner_bath, name: "Owner's shower room (en suite)", origin: { value: [0.20, 3.94], status: proposed }, size: { value: [2.48, 2.48], status: proposed } }
  - { id: linen, name: Linen cupboard, origin: { value: [4.74, 5.26], status: proposed }, size: { value: [1.22, 2.36], status: proposed } }
  - { id: shared_bath, name: "Shared bath (tub; kids' room, bedroom 2, guests)", origin: { value: [7.40, 5.56], status: proposed }, size: { value: [2.40, 3.38], status: proposed } }
  - { id: brother_bath, name: Brother's bath, origin: { value: [0.20, 6.54], status: proposed }, size: { value: [2.48, 2.40], status: proposed } }
  - { id: brother_closet, name: Brother's walk-in closet, origin: { value: [2.80, 7.10], status: proposed }, size: { value: [1.82, 1.84], status: proposed } }
  - { id: hall, name: "Hall (lit from the stair)", polygon: { value: "remainder of x 2.80-7.28, y 3.94-8.94", status: proposed }, label_at: [5.20, 4.54] }
  - { id: brother_bedroom, name: Brother's bedroom, faces: garden, origin: { value: [0.20, 9.06], status: proposed }, size: { value: [5.40, 3.14], status: proposed } }
  - { id: bedroom_2, name: "Bedroom 2 (the brother's child's room later; guest room or study for now)", faces: garden, origin: { value: [5.72, 9.06], status: proposed }, size: { value: [4.08, 3.14], status: proposed } }
homework_nook: { value: "where the lockable store was (x 2.80-4.62, y 5.26-6.98): a built-in desk for two children and shelves, open to the hall; the store moved to the basement on 2026-11-26", status: proposed }
drains_through_ceiling_below: { value: [owner_bath, brother_bath, shared_bath], status: proposed }   # the two baths over the garage drain in its ceiling (dry, easy to reach); the shared bath sits over the kitchen
doors:   # wall = side of the named room; offset from that wall's west/south end (README)
  defaults: { height: 2.40, width: 0.90, style: "flush, hidden frame, wall colour", status: proposed }
  list:
    - { room: shared_stair, wall: west, offset: 3.74, width: 1.50, height: 2.70, type: opening, to: hall, note: "the stair's landing opens onto the hall", status: proposed }
    - { room: owner_bedroom, wall: north, offset: 2.70, width: 0.80, type: hinged, swing: in, to: hall, status: proposed }
    - { room: kids_bedroom, wall: north, offset: 1.00, width: 0.80, type: hinged, swing: in, to: hall, status: proposed }
    - { room: owner_bath, wall: south, offset: 1.40, width: 0.70, type: pocket, to: owner_bedroom, status: proposed }
    - { room: linen, wall: east, offset: 0.70, width: 0.80, type: pocket, to: hall, status: proposed }
    - { room: shared_bath, wall: west, offset: 0.40, width: 0.80, type: pocket, to: hall, status: proposed }
    - { room: brother_bath, wall: north, offset: 1.30, width: 0.70, type: pocket, to: brother_bedroom, status: proposed }
    - { room: brother_closet, wall: north, offset: 0.50, width: 0.80, type: pocket, to: brother_bedroom, status: proposed }
    - { room: brother_bedroom, wall: south, offset: 4.56, width: 0.80, type: hinged, swing: in, to: hall, status: proposed }
    - { room: bedroom_2, wall: south, offset: 0.40, width: 0.80, type: hinged, swing: in, to: hall, status: proposed }
windows:
  list:
    - { room: owner_bedroom, wall: south, offset: 0.30, width: 2.40, height: 2.50, sill: 0.00, type: slider, to: balcony_front, status: proposed }
    - { room: kids_bedroom, wall: south, offset: 0.40, width: 2.20, height: 2.50, sill: 0.00, type: slider, to: balcony_front, status: proposed }
    - { room: brother_bedroom, wall: north, offset: 0.80, width: 3.20, height: 2.40, sill: 0.00, type: slider, guard: french_1.30, to: garden, note: "over the deck's pergola", status: proposed }
    - { room: bedroom_2, wall: north, offset: 0.60, width: 2.40, height: 2.40, sill: 0.00, type: slider, guard: french_1.30, to: garden, status: proposed }
    - { room: shared_stair, wall: south, offset: 0.40, width: 1.60, height: 1.40, sill: 2.50, type: window, screen: composite_slats, note: "the second half landing's window; it rises past this floor's slab edge", status: proposed }
  mechanical_extract: { value: [owner_bath, shared_bath, brother_bath, linen, brother_closet], status: proposed }
cooling:
  ceiling_fans: { value: [owner_bedroom, kids_bedroom, brother_bedroom, bedroom_2], status: proposed }
  split_ac: { value: [owner_bedroom, kids_bedroom, brother_bedroom, bedroom_2], outdoor_units: roof, status: proposed }   # the owner's two rooms on their own outdoor unit, off while they are away
balconies:
  depth: { value: 1.40, status: proposed }
  sides: { value: [front], status: proposed }
  front: { value: { x: [0.20, 7.28], y: [-1.40, 0.00] }, status: proposed }   # the loggia, in front of the two street bedrooms; it roofs the front door and the front of the garage
  guard: { value: "solid, not glass, kid-safe", status: settled }
  guard_height: { value: 1.30, status: settled }
screens:   # vertical teak-tone slats in front of the solid guard, from the loggia floor to its roof; rendered fins at its ends
  - { id: loggia_slats, from: [0.12, -1.43], to: [7.40, -1.43], z0: 0.00, z1: 3.00, note: "fixed in front of the solid guard, sliding lockable panels above it", status: proposed }
  - { id: loggia_end_west, kind: wall, depth: 0.20, from: [0.10, -1.50], to: [0.10, 0.00], z0: 0.00, z1: 3.00, note: "rendered fin on the boundary", status: proposed }
  - { id: loggia_end_east, kind: wall, depth: 0.20, from: [7.38, -1.50], to: [7.38, 0.00], z0: 0.00, z1: 3.00, note: "rendered fin beside the stair", status: proposed }
stairs:
  - id: shared_stair
    arrives: { value: "landing at y 3.94-5.44, open to the hall on its west side; the stair carries on to the top floor", status: proposed }
```
