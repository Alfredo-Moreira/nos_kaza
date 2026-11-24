# Overview: Design 2

_Started 2026-11-23 with `/grill-house`. First pass: the shape of the house plus each floor's rooms and sizes, reviewed as a doc and 2D plans before any 3D is generated. Items still to decide are in `open-questions.md`._

## Idea

One **fully shared family house**. There are no separate apartments: one kitchen, one front door, and everyone moves freely between floors. The cars park **at ground level along the side of the house** instead of in a basement garage, so there is no car ramp.

Same family and same lot as Design 1: 17.32 × 17.32 m in Cidadela, Praia, flat, facing the street, with neighbours on three sides.

## Who lives here

- **Parents (65–70)**: the full suite on the main floor. It is step-free: the main floor sits only 0.15 m above the parking and garden.
- **Me and my brother**: the two full suites on the second floor.
- **Family and guests**: the other second-floor bedrooms, sharing a bathroom.

## Levels

- **Basement** (under the whole house, finished): two offices lit by a front light well, an entertainment room with a big screen, finished storage, a WC, the battery room (dry), and the pump room with the cistern (wet). Reworked 2026-11-24.
- **Main floor**: kitchen, living and dining (the **living room is double height with a vaulted ceiling**), one full suite, an office, a guest half bath and the **laundry** (so nobody carries baskets down stairs).
- **Second floor** (directly above the main floor; US numbering): **only bedrooms**, about four, with at least two full suites (me, brother). The others share a bathroom, maybe plus a half bath. A 1.50 m **wrap-around balcony** (front, right side, back) leads into a **big outdoor BBQ lounge on top of the double parking bay**.
- **Roof**: the same set-up as Design 1, but **two 2000 L water tanks** and **one Starlink** for now (maybe more later). As many solar panels as fit; 27 (Design 1's count) to be checked against the smaller roof. It is reached by an **outdoor stair from the BBQ lounge**, not from inside.

## Parking

Three big SUVs park on the right side of the house. Car 1 sits in a 3.50 m lane by the gate; the strip then widens to 6.00 m so cars 2 and 3 park side by side. Car 1 blocks the other two, so whoever parks there moves when someone needs out. The parking stops where the garden starts.

## Garden

The back keeps **green space with a deck, trees and plants**.

## Site plan (settled 2026-11-23)

Distances on the right are measured from the street line. The plan is drawn facing the house from the street.

```
┌──────────────────────────────────────────────┐  17.32  back wall
│  GARDEN · deck · fruit trees · plants        │
│  (full width, 4.50 m deep)                   │
├──────────────────────────────┬───────┬───────┤  12.82
│            HOUSE             │       │       │
│     (11.32 m wide here)      │ car 2 │ car 3 │  two side by side
│                              │       │       │  6.00 wide × 6.00 deep
│                              └──────┐        │   6.82
│                                     │ car 1  │  one lane
│         (13.82 m wide here)         │        │  3.50 wide
│                                     │        │
├─────────────────────────────────────┤        │   1.50
│  front strip                         gate    │
└──────────────────────────────────────────────┘   0.00  street
```

Footprint: about 141 m² per floor (Design 1: 196 m²).

```yaml
design:
  id: design-2
  name: { value: "Design 2", status: proposed }
  summary: { value: "One shared family house: parking along the side, bedrooms upstairs, vaulted living spaces and a BBQ lounge", status: proposed }
  stage: { value: ready, status: settled }   # draft = still being described; plan = 2D only; ready = 2D + 3D
site:
  same_lot_as: { value: design-1, status: settled }
  location: { value: "Cidadela, Praia, Santiago, Cape Verde", status: settled }
  lot_size: { value: [17.32, 17.32], status: settled }
  lot_origin: { value: [0.00, -1.50], status: proposed }   # lot SW corner (street line) relative to house origin
  front_strip: { value: 1.50, status: proposed }
  north_angle: { value: 0, status: proposed }              # unknown, as in Design 1
  slope: { value: flat, status: settled }
  street_side: { value: south, status: settled }
  neighbours: { value: [east, west, north], status: settled }
  street_traffic: { value: quiet, status: settled }
footprint:
  rule: { value: "uses the left boundary; parking strip on the right; garden across the back", status: settled }
  polygon: { value: [[0.00, 0.00], [13.82, 0.00], [13.82, 5.32], [11.32, 5.32], [11.32, 11.32], [0.00, 11.32]], status: settled }
  rear_garden_depth: { value: 4.50, status: settled }
structure:
  system: { value: "reinforced concrete frame, block infill", status: proposed }   # as Design 1
  exterior_wall: { value: 0.20, status: proposed }
  interior_wall: { value: 0.12, status: proposed }
  slab: { value: 0.20, status: proposed }
  floor_to_floor: { value: 3.20, status: proposed }
  ceiling_clear: { value: 2.70, status: proposed }
  main_floor_raise: { value: 0.15, status: settled }      # step-free from parking and garden
  basement_floor_to_floor: { value: null, status: open }
roof:
  type: { value: "flat, except a single slope over the living room falling toward the garden (the vaulted ceiling)", status: settled }
  use: { value: "service: solar panels, Starlink, water tanks", status: settled }
  access: { value: "outdoor stair from the BBQ lounge (lockable gate at the bottom); none from inside", status: settled }
floors:
  - { level: -1, name: basement, occupant: shared, file: floors/-1-basement.md, status: settled }
  - { level: 0, name: main, occupant: shared, file: floors/00-main.md, status: settled }
  - { level: 1, name: upper, occupant: shared, file: floors/01-upper.md, status: settled }   # "second floor" in US numbering
  - { level: 2, name: roof, occupant: shared, file: floors/02-roof.md, status: settled }
program:
  units: { value: "one fully shared house; no separate apartments", status: settled }
  basement_rooms: { value: [office_1, office_2, entertainment, storage, basement_wc, battery_room, pump_room, cistern], status: settled }   # reworked 2026-11-24
  basement_offices: { value: 2, status: settled }         # my brother's and mine, daylight from a front light well (2026-11-24)
  main_floor_rooms: { value: [kitchen, living, dining, full_suite, office, guest_half_bath, laundry], status: settled }
  main_suite_occupant: { value: parents, status: settled }
  vaulted_ceilings: { value: "living room only: double height with a vaulted ceiling; kitchen and dining normal height under the bedrooms", status: settled }
  upper_floor_rooms: { value: "only bedrooms: about 4, at least 2 full suites (me, brother); the others share a bathroom; maybe a half bath", status: settled }
  upper_balcony: { value: "1.50 m wrap-around on the front, right side (over the car lane) and back (over the deck), meeting the BBQ lounge", status: settled }
  bbq_lounge: { value: "on top of the double parking bay (6.00 x 6.00), pergola, kid-safe solid guard; shades cars 2 and 3", status: settled }
  entrances: { value: [front_door, side_door_from_parking], status: settled }
  laundry: { value: "main floor", status: settled }
  internal_stair: { value: "one open stair along the left wall inside the double-height living room, basement to an upstairs gallery; not to the roof", status: settled }
  lift: { value: false, status: proposed }
  garden: { value: "green space at the back with a deck, trees and plants", status: settled }
parking:
  level: { value: ground, status: settled }
  arrangement: { value: "along the side of the house, one car behind another; widens to two side by side about halfway back", status: settled }
  side: { value: right, status: settled }                 # facing the house from the street, as Design 1's ramp
  cars: { value: 3, status: settled }
  lane: { value: { x: [13.82, 17.32], y: [-1.50, 5.32] }, status: settled }     # 3.50 wide, one car
  double: { value: { x: [11.32, 17.32], y: [5.32, 11.32] }, status: settled }   # 6.00 x 6.00, two cars side by side
water:
  cistern: { value: "basement, beside the pump room; on the floor or sunk under the pump room (open)", status: proposed }
  cistern_volume_m3: { value: 20, status: settled }       # as Design 1: 5-6 people x 30 days
  rooftop_tanks_l: { value: [2000, 2000], status: settled }   # "2 tone" read as two 2-tonne (2000 L) tanks
  greywater: { value: "as Design 1: sinks/showers -> tank -> daily drip irrigation", status: proposed }
  rainwater: { value: "as Design 1: roof rain -> first-flush filter -> greywater tank + planters", status: proposed }
energy:
  solar_panels: { value: "as many as fit; check whether 27 fit the smaller roof", status: settled }
  starlink: { value: "one dish for now; may need more than one", status: proposed }
  battery_backup_hours: { value: 24, status: proposed }   # as Design 1
style:
  concept: { value: "warm modern, open concept (as Design 1)", status: proposed }
```
