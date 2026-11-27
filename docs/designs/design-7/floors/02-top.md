# Floor 2 — Top floor (the two offices and the roof terrace)

_Redesigned 2026-11-26 (Design 7). Every value is `proposed`._

## Description

The top floor is for working and gathering. It covers only the front 7.00 m of the house; the rest of the upper floor's roof is the **roof terrace**, under the solar canopy, looking down into the garden.

- **The two offices** (the owner's decision 1), side by side on the street, a whole floor away from the living room and the children's bedroom:
  - **My office** (3.42 × 2.90 m) and **my brother's office** (3.54 × 2.90 m). Each is a closed room with a door (for video calls), a window on the street behind teak-tone slats, a desk along a party wall (so the window light falls from the side, never behind the screen), a bookshelf on the opposite wall as the call's background, and a split AC.
  - My brother works here every day; I work here on US hours (afternoon and evening in Praia) for a few weeks a year. The WC is next door, and the stair brings coffee up from the kitchen.
- **Behind the offices,** off the hall:
  - the **laundry**: washer, dryer, sink, ironing; its glass door opens onto the terrace for the drying lines, in the shade of the canopy and the trade wind;
  - the **terrace store** (cushions, folding chairs, the grill tools, the panel-cleaning brush); it opens onto the terrace;
  - the **WC**, for the offices and the terrace;
  - a lockable **hatch** in the hall ceiling with a folding ladder to the flat roof (tanks, panels), out of children's reach.
- **The roof terrace** (about 10 × 5.40 m, 50 m² inside its guards), reached through a glass door at the end of the hall:
  - **24 solar panels** on a teak-tone slatted frame 3.40 m up, on five slim posts standing on the slab and on the house wall. The panels make the shade, and half the house's electricity.
  - A long table for 10, outdoor sofas, and the **barbecue counter with a sink** against the house wall (never against a guard, so children can't use it to climb). A gas grill keeps the panels clean; charcoal is a choice (open question 14).
  - A **planter bench** against the house wall, herbs and bougainvillea on greywater drip.
  - A **roof tap** with a hose and a telescopic brush for the panels.
  - **Guards:** a solid, rendered **1.30 m guard** on the garden side and along both party walls, kid-safe and never glass.

## Rooms

- **My office** 3.42 × 2.90 m (9.9 m²); **my brother's office** 3.54 × 2.90 m (10.3 m²).
- **Laundry** 2.18 × 3.58 m; **terrace store** 3.46 × 2.26 m; **WC** 2.40 × 1.24 m; **hall** about 9 m².
- **Stair** 2.40 × 5.24 m (its top, under the roof light).
- **Roof terrace** 10.00 × 5.40 m (open, under the solar canopy).
- **Loggia roof:** a thin slab over the upper floor's loggia, 1.40 m deep; not walkable.

## Sketch

Facing the house from the street; distances on the right are from the house front.

```
┌──────────────────────────────────────────────────┐  12.40
│  ROOF TERRACE under the SOLAR CANOPY (24 panels) │  guard 1.30
│  table for 10 · sofas                            │
│                                                  │
│ ▒drying lines▒          ▒planter▒   BBQ counter  │   7.00
├──[glass]───┬────[door]──────────┬[glass]┬────────┤   6.80
│  LAUNDRY   │  TERRACE STORE     │ hall  │  WC    │   5.56
│            │                    │       ├────────┤
│            ├────────────────────┤       ◄ landing│   4.42
│            ◄  hall    (hatch)          │  STAIR  │   3.94
├────────[d]─┴──────┬──[d]───────────────┤  (top, │   3.22
│  MY OFFICE        │  MY BROTHER'S      │  roof   │
│  desk · shelves   │  OFFICE            │  light) │
└──[ window ]───────┴──[ window ]────────┴─────────┘   0.00
```

```yaml
level: 2
ffl_above_street: { value: 6.55, status: proposed }   # upper floor +3.35 plus 3.20
floor_to_floor: { value: 3.00, status: proposed }     # 2.80 m walls, about 2.72 m clear (open question 13)
ceiling_height: { value: 2.70, status: proposed }
rooms:   # origin = interior SW corner, size = [width_x, depth_y]
  - { id: owner_office, name: "Owner's office (door, street window, desk, shelves)", faces: street, origin: { value: [0.20, 0.20], status: proposed }, size: { value: [3.42, 2.90], status: proposed } }
  - { id: brother_office, name: "Brother's office (door, street window, desk, shelves)", faces: street, origin: { value: [3.74, 0.20], status: proposed }, size: { value: [3.54, 2.90], status: proposed } }
  - { id: laundry, name: "Laundry (washer, dryer, sink, ironing; glass door to the drying lines)", origin: { value: [0.20, 3.22], status: proposed }, size: { value: [2.18, 3.58], status: proposed } }
  - { id: lounge_store, name: "Terrace store (cushions, chairs, grill tools, panel brush)", origin: { value: [2.50, 4.54], status: proposed }, size: { value: [3.46, 2.26], status: proposed } }
  - { id: lounge_wc, name: WC (offices and terrace), origin: { value: [7.40, 5.56], status: proposed }, size: { value: [2.40, 1.24], status: proposed } }
  - { id: hall, name: "Hall (roof hatch; glass door to the terrace)", polygon: { value: "remainder of x 2.50-7.28, y 3.22-6.80", status: proposed }, label_at: [4.60, 3.82] }
  - { id: bbq_lounge, name: "Roof terrace under the solar canopy (shared)", shared: true, label_at: [1.60, 8.40], origin: { value: [0.00, 7.00], status: proposed }, size: { value: [10.00, 5.40], status: proposed } }
overhangs: { value: [{ x: [0.00, 7.48], y: [-1.40, 0.00] }], status: proposed }   # the loggia's roof: a thin slab, not walkable
bbq_lounge:
  cover: { value: "solar canopy: 24 panels on a teak-tone slatted frame, 3.40 m up, on five posts on the terrace slab and a beam on the house wall", status: proposed }
  guard: { value: "solid, not glass, kid-safe", status: settled }
  guard_height: { value: 1.30, status: settled }
  pergola_height: { value: 3.40, status: proposed }   # the panels sit just under the flat roof's parapet top, clear of its shadow most of the day
  columns: { value: [[0.00, 12.20, 0.20, 12.40], [4.90, 12.20, 5.10, 12.40], [9.80, 12.20, 10.00, 12.40], [0.00, 9.60, 0.20, 9.80], [9.80, 9.60, 10.00, 9.80]], status: proposed }
  columns_to_ground: { value: false, status: proposed }   # the posts stand on the terrace slab (the house carries them)
  access: { value: "a glass door at the end of the top-floor hall; the laundry and the terrace store open onto it too", status: proposed }
  kit: { value: "power and lighting under the canopy; roof tap with a hose and a telescopic brush; drying lines by the laundry door", status: proposed }
fixtures:
  - { type: bbq_counter, from: [7.40, 7.00], to: [9.80, 7.56], sink: true, note: "against the house wall, never against a guard; gas grill built in (open question 14)", status: proposed }
doors:   # wall = side of the named room; offset from that wall's west/south end (README)
  defaults: { height: 2.20, width: 0.90, style: "flush, hidden frame, wall colour", status: proposed }
  list:
    - { room: shared_stair, wall: west, offset: 3.74, width: 1.50, height: 2.40, type: opening, to: hall, note: "the stair's top landing opens onto the hall", status: proposed }
    - { room: owner_office, wall: north, offset: 2.50, width: 0.80, type: hinged, swing: in, to: hall, note: "a solid door with a seal, for calls", status: proposed }
    - { room: brother_office, wall: north, offset: 0.16, width: 0.80, type: hinged, swing: in, to: hall, note: "a solid door with a seal, for calls", status: proposed }
    - { room: laundry, wall: east, offset: 0.20, width: 0.80, type: pocket, to: hall, status: proposed }
    - { room: laundry, wall: north, offset: 0.40, width: 1.00, type: glass_door, to: bbq_lounge, note: "to the drying lines", status: proposed }
    - { room: lounge_store, wall: north, offset: 0.40, width: 1.20, type: hinged, swing: out, to: bbq_lounge, status: proposed }
    - { room: lounge_wc, wall: west, offset: 0.30, width: 0.70, type: pocket, to: hall, status: proposed }
    - { room: hall, wall: north, at_x: 6.18, width: 1.00, type: glass_door, to: bbq_lounge, note: "the terrace door; child-proof latch at 1.50 m", status: proposed }
windows:
  list:
    - { room: owner_office, wall: south, offset: 0.50, width: 2.20, height: 1.50, sill: 0.90, type: window, screen: composite_slats, to: street, status: proposed }
    - { room: brother_office, wall: south, offset: 0.60, width: 2.20, height: 1.50, sill: 0.90, type: window, screen: composite_slats, to: street, status: proposed }
    - { room: lounge_wc, wall: north, offset: 0.80, width: 0.80, height: 0.50, sill: 1.70, type: frosted_strip, to: bbq_lounge, status: proposed }
  mechanical_extract: { value: [lounge_wc, laundry], status: proposed }
skylights: { value: { rooms: [shared_stair], size: [1.80, 3.60] }, status: proposed }   # the stair's opening roof light (stack ventilation on still nights)
roof_hatch: { value: { at: [6.68, 5.70], size: [0.70, 0.70], note: "lockable, folding ladder, in the hall ceiling" }, status: proposed }
cooling:
  ceiling_fans: { value: [owner_office, brother_office], status: proposed }
  split_ac: { value: [owner_office, brother_office], outdoor_units: roof, status: proposed }   # the owner's office on the owner's outdoor unit
outdoor:
  - { id: terrace_planter, type: planter, box: [4.30, 7.00, 6.00, 7.50], height: 0.50, note: "planter bench against the house wall, 4.9 m from the garden guard; herbs and bougainvillea; greywater drip", status: proposed }
stairs:
  - id: shared_stair
    arrives: { value: "top landing at y 3.94-5.44, open to the hall; the stair ends here, under the roof light", status: proposed }
```
