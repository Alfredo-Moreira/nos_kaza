# Floor NN — <Name>

## Description

<!-- How this floor works: arrival, flow between rooms, light, who uses it. -->

## Rooms

<!-- One short paragraph per room explaining the "why". The numbers go in the yaml. -->

```yaml
level: 0
floor_to_floor: { value: 3.00, status: proposed }
ceiling_height: { value: 2.70, status: proposed }
rooms:
  - id: living
    name: Living room
    purpose: ""
    origin: { value: [0.20, 0.20], status: open }
    size: { value: [5.00, 4.00], status: open }   # interior width_x, depth_y
    ceiling_height: null                          # null = floor default
    finishes:
      floor: { value: null, status: open }
      walls: { value: null, status: open }
      ceiling: { value: null, status: open }
    doors:
      - { wall: south, offset: 1.00, width: 0.90, height: 2.10, swing: in-left, to: hall, status: open }
    windows:
      - { wall: north, offset: 1.00, width: 1.50, height: 1.20, sill: 0.90, status: open }
    fixtures: []                                  # e.g. { type: sofa, position: [x, y], rotation: 0 }
stairs: []                                        # { id, type, origin, size, rise, run, goes_to_level, status }
outdoor: []                                       # terraces, balconies, patios on this level
```
