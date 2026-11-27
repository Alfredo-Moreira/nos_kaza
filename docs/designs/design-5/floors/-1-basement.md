# Floor −1 — Basement (garage and services, shared)

_Proposed 2026-11-25 (Design 5). Every value is `proposed`._

## Description

The shared basement. Its floor is **1.30 m below the street** (2.60 m below my brother's floor), with **2.40 m clear** (2.20 m under beams, the CTE garage minimum).

- **Arrival by car:** the ramp comes down along the east boundary and reaches the garage floor 9.22 m behind the street line. A **7.48 m flat landing** opens into a **5.50 m aisle** along the back. Cars turn left into the aisle and park **nose-in toward the street**, side by side. To leave, they back into the aisle and drive up the ramp forward. An architect still has to check the turning circles.
- **Arrival on foot:** the shared stair comes down at the front left. Its fire door opens onto a **walkway** in front of the cars' noses.
- **Two spaces of 3.20 × 5.00 m** (the CTE asks for 2.30 × 5.00): wide enough that car doors never touch each other or a wall. Each space has a lockable cabinet on the wall in front of the bonnet.
- **Services along the front,** under my brother's bedroom, so nothing wet is above them:
  - the **pump room**: the main pump to the roof tanks, the booster's spare, the 500 L greywater tank and its filter, and the **hatch to the 15 m³ cistern** buried under the floor. The water truck fills the cistern through a pipe of about 2 m from the entry pier on the street.
  - the **battery room**: about 20 kWh of batteries, the inverter and the main panels. Fire-rated walls, a fire door, its own ventilation to outside and a smoke detector.
  - the **storage lobby** in front of them: one lockable cupboard per home, and the doors to the two service rooms. It opens wide onto the walkway.
- **Safety and air:** mechanical extract with a CO sensor, venting at the top of the ramp; motion-sensor lights; a channel drain at the foot of the ramp to a sump pump; a tap and a floor drain for washing the cars. **Two ways out:** the stair, and the ramp itself.
- **Ready for electric cars:** an empty conduit and a spare circuit to each space.
- **Finishes:** sealed polished concrete floor, painted block walls.

### The stair's street door

The shared stair's **street door** is on this plan, although you open it from the street. The stair's half landing between the garage and my brother's floor is **at street level**, 1.30 m above this floor. So the door's threshold is 1.30 m above the garage floor, and the door rises past the ground floor's slab edge. From the street you step in, then go 8 steps up to my brother's door, or 8 steps down to the garage.

## Rooms

- **Parking 1 and 2:** 3.20 × 5.00 m each; **aisle** 6.60 × 5.50 m; **flat ramp landing** 3.00 × 7.48 m.
- **Walkway** 6.40 × 0.60 m (from the stair door along the cars' noses).
- **Pump room** 1.70 × 3.58 m; **battery room** 1.88 × 3.58 m; **storage lobby** 3.70 × 1.50 m.

## Sketch

Facing the house from the street; distances on the right are from the house front.

```
┌──────────────────────────────┬────────────┐  16.70  back wall (under the garden)
│                              │            │
│   AISLE  5.50                │  FLAT      │
│   (cars turn here)  ◄────────┤  RAMP      │
│                              │  LANDING   │  11.20
├──────────────┬───────────────┤            │
│              │               │            │   9.22  foot of the ramp
│  PARKING 1   │  PARKING 2    ├────────────┤
│  car, nose   │  car, nose    │   RAMP     │
│  to street ↓ │  to street ↓  │   up to    │
├──────────────┴───────────────┤   the      │   6.20
│ walkway ════════════════════ │   street   │   5.60
├────────┐  ┌───── STORAGE ────┤   ↑ 18 %   │   5.40
│ SHARED │  │ ▭ cupbd   cupbd ▭│            │   3.90
│ STAIR  │  ├────────┬─────────┤   ↑ 9 %    │
│ (up)   │  │ PUMP   │ BATTERY │            │
│ street │  │ ROOM   │ ROOM    │            │
│ door ▼ │  │cistern │ (dry    │            │
│ +1.30  │  │ below  │ above)  │            │
└────────┘  └────────┴─────────┴────────────┘   0.00
```

```yaml
level: -1
ffl_above_street: { value: -1.30, status: proposed }
floor_to_floor: { value: 2.60, status: proposed }       # 2.40 m clear; 2.20 m under beams (CTE art. 27)
clear_height: { value: 2.40, status: proposed }
extent: { value: "under the house and the first 3.40 m of the garden (to y 16.90); the ramp outside it", status: proposed }
program:
  cars: { value: 2, status: settled }                    # the scenario's brief
  contents: { value: "garage, walkway, storage lobby with a lockable cupboard per home, pump room over the buried cistern, battery room", status: proposed }
  car_wash_point: { value: "tap and floor drain in the aisle", status: proposed }
parking:
  layout: { value: "one left turn from the flat ramp landing into a 5.50 m aisle; nose-in spaces toward the street; leave by backing into the aisle", status: proposed, check: "architect to confirm the turn" }
  space: { value: [3.20, 5.00], status: proposed }       # CTE: 2.30 x 5.00 minimum
  aisle: { value: 5.50, status: proposed }               # CTE: 5.50 m beside 90° parking
  cabinets: { value: "a lockable wall cabinet over the bonnet of each space", status: proposed }
ventilation: { value: "mechanical extract with a CO sensor, vented at the top of the ramp; motion-sensor LEDs; channel drain + sump pump", status: proposed }
ev_ready: { value: "empty conduit + spare circuit to each space", status: proposed }
finishes: { floor: "sealed polished concrete", walls: "painted block", status: proposed }
rooms:   # origin = interior SW corner, size = [width_x, depth_y]
  - { id: pump_room, name: "Pump room (pumps, 500 L greywater tank + filter; cistern hatch)", origin: { value: [2.90, 0.20], status: proposed }, size: { value: [1.70, 3.58], status: proposed } }
  - { id: battery_room, name: "Battery room (batteries, inverter, panels; fire-rated, nothing wet above)", origin: { value: [4.72, 0.20], status: proposed }, size: { value: [1.88, 3.58], status: proposed } }   # under the brother's bedroom
  - { id: storage, name: "Storage lobby (a lockable cupboard per home)", origin: { value: [2.90, 3.90], status: proposed }, size: { value: [3.70, 1.50], status: proposed } }
  - { id: walkway, name: Walkway along the cars' noses, origin: { value: [0.20, 5.60], status: proposed }, size: { value: [6.40, 0.60], status: proposed } }
  - { id: parking_1, name: "P1 (west, by the party wall)", origin: { value: [0.20, 6.20], status: proposed }, size: { value: [3.20, 5.00], status: proposed } }
  - { id: parking_2, name: "P2 (by the ramp)", origin: { value: [3.40, 6.20], status: proposed }, size: { value: [3.20, 5.00], status: proposed } }
  - { id: aisle, name: Aisle (cars turn here), origin: { value: [0.20, 11.20], status: proposed }, size: { value: [6.60, 5.50], status: proposed } }
  - { id: ramp_landing, name: Flat ramp landing (open to the aisle), origin: { value: [6.80, 9.22], status: proposed }, size: { value: [3.00, 7.48], status: proposed } }
cistern:
  volume_m3: { value: 15, status: proposed }
  level: { value: "buried tank under the pump room and the battery room", status: proposed }
  tank: { value: { box: [2.90, 0.40, 6.40, 3.60], depth: 1.75 }, status: proposed }   # 3.10 x 2.80 x 1.75 m inside = ~15.2 m³
  access: { value: "hatch in the pump-room floor + fixed ladder; fill pipe from the entry pier for the water truck", status: proposed }
services:
  battery_room_under_dry_room: { value: true, status: proposed }   # the brother's bedroom and closet above
  battery_kwh: { value: 20, status: proposed }
  greywater_tank_l: { value: 500, status: proposed }
  waterproofing: { value: "external tanking on every wall against soil; perimeter drain to the sump", status: proposed }
doors:   # wall = side of the named room; offset from that wall's west/south end (README)
  defaults: { height: 2.10, width: 0.90, style: "painted steel, self-closing", status: proposed }
  list:
    - { room: shared_stair, wall: south, offset: 0.60, width: 1.00, sill: 1.30, height: 2.20, type: front_entry, to: street, note: "the stair's street door: its threshold is the half landing at street level, 1.30 m above this floor; it rises past the ground floor's slab edge", status: proposed }
    - { room: walkway, wall: south, offset: 0.40, type: fire_door, swing: out, to: shared_stair, note: "garage to stair: fire-rated, self-closing, keypad lock; opens into the stair's bottom landing", status: proposed }
    - { room: storage, wall: north, offset: 1.10, width: 1.40, type: opening, to: walkway, status: proposed }
    - { room: pump_room, wall: north, offset: 0.30, type: hinged, swing: out, to: storage, status: proposed }
    - { room: battery_room, wall: north, offset: 0.50, type: fire_door, swing: out, to: storage, note: "fire-rated, self-closing", status: proposed }
windows:
  list: []
  mechanical_extract: { value: [pump_room, battery_room, storage], status: proposed }
stairs:
  - { id: shared_stair, ref: "floors/00-ground.md#shared_stair", landing_level: -1.30, status: proposed }
```
