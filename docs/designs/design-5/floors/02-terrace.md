# Floor 2 — Roof terrace (shared)

_Proposed 2026-11-25 (Design 5). Every value is `proposed`._

## Description

The top of the house is a shared outdoor room for both families. The shared stair comes up into a small **stair-top room** at the front left, and a glass door opens onto the terrace.

- **Lounge under the solar canopy (the back, 10.00 × 7.90 m):** 32 solar panels on a teak-tone slatted frame, 3.00 m up, on six slim posts standing on the roof slab. The canopy shades the terrace and the roof over my home.
  - **BBQ counter** with a sink along the east guard, a weatherproof cupboard, room for a portable grill, power and lights under the canopy.
  - **The roof tap** with a hose and a telescopic brush, to wash the Saharan dust off the panels.
  - A long table for ten and outdoor sofas facing the garden.
- **Sun terrace (the front, 7.10 × 5.60 m):** open to the sky, for sun, drying laundry, and the sea breeze. A long planter of herbs and bougainvillea.
- **Edges:** a solid, rendered **1.30 m guard** all round (kid-safe, never glass). The planters stand **1.0 m back** from the guards so children can't climb onto them.
- **The stair-top room** has a self-closing glass door with a latch high up. Its flat roof carries the water tanks, the solar water heaters, the AC units and Starlink, behind a parapet (see `03-roof.md`).
- **Who uses it:** my brother all year; both families together when we visit. It is reached only by the shared stair, so neither family goes through the other's home.

## Rooms

- **Roof lounge** 10.00 × 7.90 m (under the solar canopy); **sun terrace** 7.10 × 5.60 m.
- **Stair-top room** 2.50 × 5.20 m (the stair itself).

## Sketch

Facing the house from the street; distances on the right are from the house front.

```
┌────────────────────────────────────────┐  13.50
│ ▒▒▒▒▒▒▒▒ planter ▒▒▒▒▒▒▒▒▒▒            │
│   sofas        sofas                   │
│                                 ┌────┐ │
│          ROOF LOUNGE            │cupb│ │   9.80
│   under the SOLAR CANOPY        ├────┤ │
│   (32 panels, 3.00 m up)        │BBQ │ │
│     ┌──── table for 10 ────┐    │cntr│ │
│     └──────────────────────┘    │sink│ │   6.20
├─────────┬───────────────────────└────┘─┤   5.60
│ STAIR-  ◄ glass door                   │
│ TOP     │                              │
│ ROOM    │       SUN TERRACE            │
│ (kit on │                              │
│  roof)  │  ▒▒▒▒▒▒ planter ▒▒▒▒▒▒       │   1.12
└─────────┴──────────────────────────────┘   0.00
            solid 1.30 m guard all round
```

```yaml
level: 2
ffl_above_street: { value: 7.70, status: proposed }   # first floor +4.50 plus 3.20
floor_to_floor: { value: 3.00, status: proposed }     # the stair-top room: 2.80 m walls
ceiling_height: { value: 2.60, status: proposed }
rooms:   # origin = interior SW corner, size = [width_x, depth_y]
  - { id: roof_terrace, name: Sun terrace, outdoor: true, origin: { value: [2.90, 0.00], status: proposed }, size: { value: [7.10, 5.60], status: proposed } }
  - { id: bbq_lounge, name: Roof lounge (under the solar canopy), origin: { value: [0.00, 5.60], status: proposed }, size: { value: [10.00, 7.90], status: proposed } }
bbq_lounge:
  cover: { value: "solar canopy: 32 panels on a teak-tone slatted frame, 3.00 m up, on six posts standing on the roof slab", status: proposed }
  guard: { value: "solid, not glass, kid-safe", status: settled }   # carried over
  guard_height: { value: 1.30, status: settled }                     # carried over
  pergola_height: { value: 3.00, status: proposed }
  columns: { value: [[0.00, 5.60, 0.20, 5.80], [9.80, 5.60, 10.00, 5.80], [0.00, 9.45, 0.20, 9.65], [9.80, 9.45, 10.00, 9.65], [0.00, 13.30, 0.20, 13.50], [9.80, 13.30, 10.00, 13.50]], status: proposed }
  columns_to_ground: { value: false, status: proposed }   # the posts stand on the roof slab, over the party walls
  access: { value: "from the stair-top room's glass door, across the sun terrace", status: proposed }
  kit: { value: "built-in counter with a sink along the east guard; weatherproof cupboard; room for a portable grill; power and lights under the canopy; the roof tap with a hose and a telescopic brush for the panels", status: proposed }
  roof_tap: { value: true, status: settled }               # carried over
balconies:
  guard_height: { value: 1.30, status: settled }           # the terrace's guards (carried over)
fixtures:
  - { type: bbq_counter, from: [9.20, 6.20], to: [9.80, 9.20], sink: true, note: "along the east guard", status: proposed }
  - { type: bbq_cupboard, from: [9.20, 9.80], to: [9.80, 10.70], note: "weatherproof: cushions and grill tools", status: proposed }
doors:   # wall = side of the named room; offset from that wall's west/south end (README)
  defaults: { height: 2.40, width: 0.90, style: "glass, dark bronze frame", status: proposed }
  list:
    - { room: roof_terrace, wall: west, offset: 4.20, width: 1.00, type: glass_door, to: shared_stair, note: "self-closing, latch out of children's reach", status: proposed }
windows:
  list:
    - { room: shared_stair, wall: south, offset: 1.75, width: 0.60, height: 2.30, sill: 0.20, type: window, note: "the stair's glass slot", status: proposed }
stairs:
  - { id: shared_stair, ref: "floors/00-ground.md#shared_stair", landing_level: 7.70, status: proposed }
outdoor:
  - { id: terrace_planter, type: planter, box: [3.40, 1.12, 8.80, 1.62], height: 0.60, note: "herbs and bougainvillea, 1.0 m back from the guards; greywater drip", status: proposed }
  - { id: lounge_planter, type: planter, box: [1.20, 11.88, 8.80, 12.38], height: 0.60, note: "1.0 m back from the garden guard; greywater drip", status: proposed }
```
