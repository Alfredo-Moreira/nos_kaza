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

## Walls and gates

_Proposed by Claude on 2026-11-25, pending the family. Every value in the `site_walls` block below is `proposed`._

Every house in Praia is walled, and this one is too. Where the house is built on the boundary (the whole left side), its own wall is the boundary. Everywhere else a wall runs just inside the lot line, and the only ways in are two gates at the carport.

- **Street wall, 2.00 m.** A dark basalt base (0.60 m) and off-white render up to 1.20 m, then a screen of teak-tone vertical slats in a bronze frame up to the top.
  - **Solid below, open above.** The parents' bedroom, their bathroom and the office sit 1.30 m behind this wall, with the basement offices' light well in between, all under the front balcony. A solid 2.00 m wall would darken the bedroom and starve the light well. The open top lets light and breeze through.
  - **Private and hard to climb.** The slats are vertical, so there is no foothold. The gaps are under 0.10 m and the slats are angled, so passers-by can't see in at a slant. The parents' windows also keep their own slat screens.
  - **The building code.** CTE art. 77 nº1 wants more than 3 m between the glass of a bedroom or living room and any facing wall that blocks its daylight. The open top is meant to keep this wall from counting as one (the architect should confirm).
- **Neighbour walls, 2.20 m**, in off-white render with a flat cap. They run along the right side (the carport, the guest stair and the garden), across the back, and on the left side's short stretches in front of and behind the house. They are taller than the street wall to keep the garden and deck private. The fruit-tree planters and climbers soften them on the garden side.
- **Pedestrian gate, 1.10 m** (about 1.00 m clear), at the left end of the carport, in line with the house's side wall.
  - **The way in.** You step through and walk straight along the house wall, under the pergola, to the main entrance 6 m ahead. Guests carry on along the back of the carport to the guest stair. Nobody crosses the cars' way in or walks between the cars.
  - **The gate.** Teak-tone slats, 2.00 m tall, matching the wall. It is hinged on the house side and opens inward, folding back into the front strip, clear of the left car's bay. There is no sill, so the parents can walk in step-free from the street.
  - **Safe for children.** Self-closing hinges, a latch on the inside at 1.50 m (out of children's reach), and an electric lock released from the intercom.
- **Car gate, 4.70 m**, from the pedestrian gate to the right boundary wall. It is a motorised, telescopic sliding gate (two leaves) that parks behind the street wall in front of the office (x 8.70–11.32), clear of the light well.
  - **Why sliding.** A swing gate can't open onto the street, there is no room inside for one to swing in over parked cars, and there is no room to slide right.
  - **Opening for each car.** The right-hand car needs only the car gate. The left-hand car also needs the pedestrian gate, so one remote button opens both (the car gate first, then the pedestrian gate) and closes them in reverse.
  - **Safety.** It closes by itself on a timer. Photocells sit at two heights, one at a child's height, plus a safety edge. It runs on the house batteries in a power cut and has a manual release key.

```
            house front: parents' bedroom · walk-in · bath · office   │  CARPORT
 ─────────────────────────────────────────────────────────────────────┤  walk to the door ▲
  ░░░░░░░░░ light well (grating) ░░░░░░░░░    ════ car gate parks ════ │  along the house wall
 ▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓ street wall 2.00 ▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓ ├ ped ┤══ car gate 4.70 ══┤
 0.00                                   7.32        8.70            11.32 12.42             17.12
                                          street (third car parks here, clear of both gates)
```

Practical items, described here but not drawn:
- **Intercom**: a video intercom and bell on the pedestrian gate's street post, answered in the foyer, in the BBQ lounge and on phones, with a keypad for the family.
- **Number and post**: the house number, lit, on the street wall beside the pedestrian gate, and a mail slot in the gate with a lockable box on the inside.
- **Meters**: electricity (Electra) and water (Águas de Santiago) meter niches in the street wall, read from the street, between the light well and where the car gate parks. The battery room and the main panel are just behind, under the office.
- **Lighting**: dusk-to-dawn lights in the basalt base, a motion light at each gate, and the pergola lighting along the walk to the door and the stair.
- **Wheel stops** in the carport, so the cars stop about 0.90 m short of the back wall. That keeps the walk from the front door to the guest stair clear.
- **Guest stair**: the 2.20 m neighbour wall is lower than the stair's upper treads, so the stair needs its own solid guard on the boundary side above the wall.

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
  group: { value: family, status: settled }   # the landing page's tab: family (the parents' lot) or brothers (the two brothers' own plot)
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
site_walls:   # proposed by Claude 2026-11-25, pending the family; see "Walls and gates"
  street: { value: { height: 2.00, style: "dark basalt base, off-white render to 1.20 m, teak-tone vertical slat screen above", screen: { from: 1.20, style: "teak-tone vertical slats in a bronze frame, gaps under 0.10 m" } }, status: proposed }
  boundary: { value: { height: 2.20, style: "off-white render, flat cap" }, status: proposed }   # right side, back, and the left side's short stretches in front of and behind the house
  thickness: { value: 0.20, status: proposed }
  gates:
    value:
      - { id: pedestrian_gate, side: south, from: 11.32, to: 12.42, height: 2.00, type: hinged, hinge: west, swing: in, style: "teak-tone slats in a bronze frame; self-closing, opens inward, no sill", status: proposed }   # in line with the house wall; the walk to the door starts right behind it
      - { id: car_gate, side: south, from: 12.42, to: 17.12, height: 2.00, type: sliding, parks: [8.70, 11.32], style: "teak-tone slats in a bronze frame; motorised, telescopic, parks behind the street wall", status: proposed }   # closes against the right boundary wall
    status: proposed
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
