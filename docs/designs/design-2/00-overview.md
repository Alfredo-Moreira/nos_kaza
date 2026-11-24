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
- **Main floor**: kitchen, living and dining (the **living room is double height with a vaulted ceiling**), the parents' suite with a **walk-in closet**, a smaller office, and in the back right the **foyer**, guest WC, **laundry** and a **walk-in pantry**.
- **Second floor** (directly above the main floor; US numbering): **only bedrooms**, about four, with at least two full suites (me, brother). The others share a bathroom, maybe plus a half bath. A 1.50 m **wrap-around balcony** (front, right side, back) leads into a **big outdoor BBQ lounge on top of the double parking bay**.
- **Roof**: the same set-up as Design 1, but **two 2000 L water tanks** and **one Starlink** for now (maybe more later). As many solar panels as fit; 27 (Design 1's count) to be checked against the smaller roof. It is reached by an **outdoor stair from the BBQ lounge**, not from inside.

## Parking

Revised 2026-11-24: **two cars side by side** in a carport at the front right (6.00 m wide × 5.80 m deep, straight in from the gate); a **third car parks on the street**. The carport is fully covered: a garage-style pergola (teak-tone slats on bronze posts, about 2.6 m) over the whole bay, with bedroom 4 and the side balcony above part of it. One slim column between the two cars carries the upper floor's front edge. The main entrance opens from the back of the carport. The space behind the kitchen, where cars 2 and 3 used to park, is now house (foyer, guest WC, laundry, pantry), with the BBQ lounge above it.

## Garden

The back keeps **green space with a deck, trees and plants**.

## Site and main floor (revised 2026-11-24)

Distances on the right are measured from the street line. The plan is drawn facing the house from the street. Main floor ~162 m² (was ~141 m²): the front-right corner became the carport and the back right became house.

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
design:
  id: design-2
  name: { value: "Morabeza", status: settled }   # Kriolu; chosen 2026-11-24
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
  rule: { value: "uses the left boundary; carport at the front right; house wraps behind it to a 1.20 m guest-stair strip on the right boundary; garden across the back", status: settled }   # revised 2026-11-24
  polygon: { value: [[0.00, 0.00], [11.32, 0.00], [11.32, 4.30], [16.12, 4.30], [16.12, 11.32], [0.00, 11.32]], status: proposed }   # main floor ~162 m²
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
  main_floor_rooms: { value: [kitchen, living, dining, full_suite_with_walk_in_closet, office, foyer, guest_wc, laundry, pantry], status: settled }   # revised 2026-11-24
  main_suite_occupant: { value: parents, status: settled }
  vaulted_ceilings: { value: "living room only: double height with a vaulted ceiling; kitchen and dining normal height under the bedrooms", status: settled }
  upper_floor_rooms: { value: "only bedrooms: about 4, at least 2 full suites (me, brother); the others share a bathroom; maybe a half bath", status: settled }
  upper_balcony: { value: "1.50 m wrap-around on the front, right side (over the car lane) and back (over the deck), meeting the BBQ lounge", status: settled }
  bbq_lounge: { value: "on top of the double parking bay (6.00 x 6.00), pergola, kid-safe solid guard; shades cars 2 and 3", status: settled }
  entrances: { value: [main_entrance_from_carport], status: settled }   # revised 2026-11-24; no door on the street side
  guest_stair: { value: "outdoor stair along the right boundary from the back of the carport straight into the BBQ lounge", status: settled }
  laundry: { value: "main floor", status: settled }
  internal_stair: { value: "one open stair along the left wall inside the double-height living room, basement to an upstairs gallery; not to the roof", status: settled }
  lift: { value: false, status: proposed }
  garden: { value: "green space at the back with a deck, trees and plants", status: settled }
parking:
  level: { value: ground, status: settled }
  arrangement: { value: "two cars side by side in a carport at the front right; a third car on the street", status: settled }   # revised 2026-11-24
  side: { value: right, status: settled }
  cars: { value: 2, status: settled }
  street_parking: { value: "third car", status: settled }
  bay: { value: { x: [11.32, 17.32], y: [-1.50, 4.30] }, status: proposed }   # 6.00 wide x 5.80 deep
  cover: { value: "fully covered: garage-style pergola over the whole bay, with bedroom 4 and the side balcony above part of it", status: settled }
  pergola: { value: { box: [11.32, -1.50, 17.32, 4.30], height: 2.60, style: "teak-tone slats on bronze posts" }, status: proposed }
  columns: { value: [[14.40, -0.30, 14.70, 0.00]], status: proposed }   # between the cars; carries the upper floor's front edge over the carport
water:
  cistern: { value: "buried tank under the basement pump room and WC", status: settled }
  cistern_volume_m3: { value: 20, status: settled }       # as Design 1: 5-6 people x 30 days
  rooftop_tanks_l: { value: [2000, 2000], status: settled }   # "2 tone" read as two 2-tonne (2000 L) tanks
  greywater: { value: "as Design 1: sinks/showers -> tank -> daily drip irrigation", status: proposed }
  rainwater: { value: "as Design 1: roof rain -> first-flush filter -> greywater tank + planters", status: proposed }
energy:
  solar_panels: { value: "28: 16 on the front roof + 12 on the BBQ lounge's solar pergola; up to 8 more on the sloped roof once north is known", status: settled }   # revised 2026-11-24
  hot_water: { value: "solar water heating on the roof (2 collectors + 300 L), electric backup", status: settled }
  starlink: { value: "one dish for now; may need more than one", status: proposed }
  battery_backup_hours: { value: 24, status: proposed }   # as Design 1
style:
  concept: { value: "warm modern, open concept (as Design 1)", status: proposed }
```
