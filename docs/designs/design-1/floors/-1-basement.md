# Floor −1 — Basement (shared)

_Grilled 2026-11-23 via `/grill-house basement`; ramp revised 2026-11-23 for a safe turn. An architect still confirms the ramp and the turn._

## Description

The shared basement. Its floor is at **−1.70 m below the street** (2.60 m below the parents' floor at +0.90), with about **2.30 m clear** so large SUVs fit comfortably. It holds the **garage**, the **shared stair door**, and the services: **pump room** (cistern pump, booster, greywater tank and filter, electrical panel, solar inverter), **battery room**, and **storage**. The **cistern is the only thing on level −2** below; see `floors/-2-services.md`. The shared stair arrives here (10 steps down from the street-level stair entry). The car ramp (right side, 3.50 m wide, 18% main slope) reaches basement level at the back of the lot. There, cars **turn left into a ~6 m aisle along the back** (under most of the rear garden) and **park nose-in under the house**. The rear-left corner stays natural ground for the trees. A local architect must still check the turning circles.

- **Ramp bottom (revised)**: the steeper ramp (2.00 m @11%, 5.73 m @22%, 2.00 m @11%) reaches the garage floor at **8.23 m**. A **flat landing** runs from there to the back wall (≈ 7.4 m), and the wall between ramp and garage **ends at 8.23 m**, with one or two columns under the beam. An SUV (≈ 11.8 m turning circle, ≈ 6.5 m outer swing) turns 90° into the aisle with ≈ 0.9 m to spare.
- **Layout (rev. 5, the "first plan")**: cars come down the ramp, make **one left turn** into a **6.62 m aisle along the back** (under the whole garden), and park **nose-in toward the street** in three very spacious spaces (3.50 / 3.40 / 3.40 × 5.60 m). **Behind the spaces** (at the street end) are the storage, the pump room and the battery room. A walkway beside P3 leads to the stair door, and there is a bike area behind the stair. The **stair door** (proposed 2026-11-25) is at the end of that walkway: a 0.90 m fire-rated, self-closing steel door with a keypad lock, opening into the stairwell onto the stair's bottom landing, directly under the parents' stair door. It keeps garage fumes and a car fire out of the stairwell. Possible because the trees now go in **long deep planters on the main floor** instead of natural ground.
- **Pump room**: cistern pump to the rooftop tanks, pressure booster, greywater tank and filter, electrical panel, solar inverter. The **hatch to the cistern (level −2)** is in its floor.
- **Battery room**: separate and **fire-rated** (concrete walls, fire door, ventilation to outside, smoke detector), next to the pump room, **not under a bedroom** (under the parents' bath 2 / foyer).
- **Storage**: lockable **cage per apartment** + **shared tools bay** with a **wall-mounted workbench** (≈ 17 m²).
- **Ventilation and light**: mechanical extract with a **CO sensor**, venting at the top of the ramp. Motion-sensor LEDs. A floor drain and a **sump pump** for rain off the ramp.
- **Future-proofing**: **EV-charging conduits and a spare circuit** to every space.
- **Finishes**: sealed polished concrete floor, painted block walls.
- **Parking must be "beyond spacious"**, with no door dings. The garage takes priority over storage.
- **Car washing**: a tap and a floor drain in the aisle.

```yaml
level: -1
ffl_above_street: { value: -1.70, status: settled }
floor_to_floor: { value: 2.60, status: settled }
clear_height: { value: 2.30, status: settled }
program:
  cars: { value: 3, vehicle: "large SUV", status: settled }
  contents: { value: "garage, shared stair door, pump room, battery room, storage; cistern alone on level -2", status: settled }
  parking_standard: { value: "beyond spacious; no door dings; priority over storage", status: settled }
  car_wash_point: { value: "tap + floor drain in the aisle", status: settled }
extent: { value: "under the building + ramp + the whole rear garden (turning aisle); trees in long deep planters above", status: settled }
parking: { value: "one left turn from the flat ramp landing into a 6.62 m rear aisle; nose-in spaces toward the street; services behind the spaces", status: settled, check: "architect to confirm the 22% ramp and the turn" }
layout_priority: { value: "spacious parking > storage; garden and natural tree corner unchanged", status: settled }
ventilation: { value: "mechanical extract + CO sensor, vented at ramp top; motion LEDs; floor drain + sump pump", status: settled }
ev_ready: { value: "empty conduits + spare circuit to every space", status: settled }
finishes: { floor: "sealed polished concrete", walls: "painted block", status: settled }
rooms:   # rev. 5; checked for overlap 2026-11-23
  - { id: storage, name: Storage (cages per apartment + tools bay + workbench), origin: { value: [0.20, 0.20], status: settled }, size: { value: [5.72, 3.00], status: settled } }
  - { id: pump_room, name: "Pump room (cistern pump, booster, greywater tank + filter, panel, inverter; hatch to cistern)", origin: { value: [6.04, 0.20], status: settled }, size: { value: [3.04, 3.00], status: settled } }
  - { id: battery_room, name: Battery room (fire-rated), origin: { value: [9.20, 0.20], status: settled }, size: { value: [1.80, 3.00], status: settled } }
  - { id: parking_1, name: "P1 (wall side)", origin: { value: [0.20, 3.40], status: settled }, size: { value: [3.50, 5.60], status: settled } }
  - { id: parking_2, name: P2, origin: { value: [3.70, 3.40], status: settled }, size: { value: [3.40, 5.60], status: settled } }
  - { id: parking_3, name: P3, origin: { value: [7.10, 3.40], status: settled }, size: { value: [3.40, 5.60], status: settled } }
  - { id: walkway, name: Walkway to the stair door, origin: { value: [10.50, 3.40], status: settled }, size: { value: [0.50, 5.60], status: settled } }
  - { id: bikes, name: Bike / motorbike area behind the stair, origin: { value: [11.12, 5.40], status: settled }, size: { value: [2.50, 3.60], status: settled } }
  - { id: aisle, name: Aisle (house part), origin: { value: [0.20, 9.00], status: settled }, size: { value: [13.42, 2.32], status: settled } }
  - { id: ramp_landing, name: Flat ramp landing (open to the aisle), origin: { value: [13.82, 8.23], status: settled }, size: { value: [3.30, 3.29], status: settled } }
  - { id: aisle_garden, name: Aisle + ramp landing (under the garden), origin: { value: [0.20, 11.52], status: settled }, size: { value: [16.92, 4.10], status: settled } }
doors:   # wall = side of the named room; offset from that wall's west/south end (README)
  defaults: { height: 2.10, width: 0.90, style: "painted steel, self-closing", status: proposed }
  list:
    - { room: walkway, wall: east, offset: 0.80, type: fire_door, swing: out, to: shared_stair, note: "garage to stairwell: fire-rated, self-closing, keypad lock; opens onto the stair's bottom landing, under the parents' stair door", status: proposed }   # y 4.20-5.10; added 2026-11-25
stairs:
  - { id: shared_stair, ref: "floors/00-ground.md#shared_stair", landing_level: -1.70, status: settled }
```
