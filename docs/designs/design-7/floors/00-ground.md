# Floor 0 — Ground floor (living, kitchen, dining; the garage)

_Redesigned 2026-11-26 (Design 7). Every value is `proposed`._

## Description

The ground floor sits 0.15 m above the street. The front court and the garage floor rise gently to it, so there is no step.

- **Arrival on foot:** through the **pedestrian gate**, straight across the covered front court (the loggia above is its roof) to the **front door**, wood-look with a frosted insert, in a dark basalt wall. The **hall** runs straight back along the stair to the living floor.
- **Arrival by car:** the telescopic slat gate opens onto the **garage**, along the west party wall: my brother's car at the gate, ours behind it. A fire door at the side leads into the **utility room** and on to the hall, so shopping and beach bags go straight in.
- **Off the hall:**
  - the **utility room**: the pump over the cistern, the greywater tank, the water filter, a sink, garden tools;
  - the **battery room**, entered only through the utility room: 20 kWh of batteries, the inverter and the main board, a fire door, vents to the street front, a bedroom above and nothing wet;
  - the **guest WC**;
  - the **stair**: its landing opens straight onto the hall, 1.50 m wide.
- **The living floor (one open room, 6.6 m from the stair to the garden glass):**
  - **Kitchen** in the middle, against the east party wall: a run on the stair's back wall (sink, dishwasher, drawers), a run on the party wall (tall oven, cooktop under a hood ducted to the roof, fridge-freezer), and an **island** with three stools facing the garden. A **walk-in pantry** beside it.
  - **Dining** at the garden glass: a table for 8.
  - **Living room** on the garden, wrapping round the end of the garage: a sofa facing the TV on the party wall, and a quiet corner behind the garage for reading.
  - **Wide sliding glass** onto a 2.00 m **deck under a teak-tone pergola**, level with the floor, then the lawn, a **mango tree** for shade, and a bed of **bananas** along the west wall on greywater drip.
- **Water:** the 15 m³ cistern is buried under the front of the garage. The water truck fills it from the street plinth, and the pump is in the utility room right beside it.

## Rooms

- **Hall** 1.20 × 5.24 m; **utility** 2.36 × 1.80 m; **battery room** 2.36 × 1.70 m; **guest WC** 2.36 × 1.50 m; **pantry** 1.50 × 2.30 m.
- **Kitchen** about 4.58 × 3.30 m (open); **dining** about 4.58 × 3.34 m (open); **living room** about 5.02 × 3.15 m plus the passage to the kitchen (open). The open room is about 50 m².
- **Stair** 2.40 × 5.24 m (a closed U-stair).
- **Garage** 3.20 × 10.15 m (two cars in tandem), at street level.

## Sketch

Facing the house from the street; distances on the right are from the house front.

```
┌──────────────────────────┬─────────────────────────┐  12.20
│  LIVING ROOM             │  DINING                 │
│  TV on the party wall    │  table for 8            │
│  sofa · reading corner   │                         │
├──────────────┐ (passage) │                ┌fridge─┤   9.05
│              │           │   ┌─island─┐   │  k    │
│              ├──────┐    │   └stools──┘   │  i    │
│   GARAGE     │PANTRY│    KITCHEN          │  t    │
│              │      │                     │cooktop│
│   car B      ├──────┴─┬─────┬─────────────┴sink───┤   5.56
│              │GUEST WC│  H  │                     │
│              ├────────┤  A  ◄ landing             │   3.94
│              │UTILITY ◄  L  │                     │
│   car A      ◄(fire)  │  L  │   STAIR (U)         │
│              ├─[fire]─┤     │                     │   1.90
│              │BATTERY │     │                     │
└──────────────┴────────┴─▲───┴─────────────────────┘   0.00
   car gate ░░░░░░░    ▒pier▒  gate      ▒planter▒      −1.50
```

```yaml
level: 0
ffl_above_street: { value: 0.15, status: proposed }
floor_to_floor: { value: 3.20, status: proposed }
ceiling_height: { value: 2.70, status: proposed }
accessibility:
  step_free: { value: "street to the hall and the whole living floor and garden (the front court and the garage floor rise ~1.5 %)", status: proposed }
  door_clear_width: { value: 0.90, status: proposed }
rooms:   # origin = interior SW corner, size = [width_x, depth_y]
  - { id: hall, name: "Hall (front door to the living floor; the stair's landing opens onto it)", origin: { value: [6.08, 0.20], status: proposed }, size: { value: [1.20, 5.24], status: proposed } }
  - { id: battery_room, name: "Battery room (batteries, inverter, main board; dry, nothing wet above)", origin: { value: [3.60, 0.20], status: proposed }, size: { value: [2.36, 1.70], status: proposed } }
  - { id: utility, name: "Utility (cistern pump, greywater tank, water filter, sink, garden tools)", origin: { value: [3.60, 2.02], status: proposed }, size: { value: [2.36, 1.80], status: proposed } }
  - { id: guest_wc, name: Guest WC, origin: { value: [3.60, 3.94], status: proposed }, size: { value: [2.36, 1.50], status: proposed } }
  - { id: pantry, name: Walk-in pantry, origin: { value: [3.60, 5.56], status: proposed }, size: { value: [1.50, 2.30], status: proposed } }
  - { id: kitchen, name: "Kitchen (island facing the garden)", polygon: { value: "remainder of x 3.60-9.80, y 5.56-8.86", status: proposed }, label_at: [6.60, 6.70] }
  - { id: dining, name: Dining (at the garden glass), faces: garden, polygon: { value: "remainder of x 5.22-9.80, y 8.86-12.20", status: proposed }, label_at: [7.60, 9.40] }
  - { id: living_room, name: "Living room (on the garden, round the end of the garage)", faces: garden, polygon: { value: "remainder of x 0.20-5.22, y 9.05-12.20", status: proposed }, label_at: [2.20, 9.60] }
kitchen:
  layout: { value: "a 2.40 m run on the stair's back wall (sink, dishwasher, drawers), a 2.64 m run on the east party wall (tall oven, cooktop under a hood, fridge-freezer), and a 1.60 x 1.00 m island with 3 stools facing the garden; 1.20 m between them", status: proposed }
  hood_vent: { value: "ducted straight up beside the shared bath and the top-floor WC to the flat roof", status: proposed }
  dining_seats: { value: 8, status: proposed }
fixtures:
  - { type: kitchen_counter, from: [7.40, 5.56], to: [9.80, 6.16], facing: north, note: "sink, dishwasher, drawers, on the stair's back wall", status: proposed }
  - { type: kitchen_counter, from: [9.20, 6.16], to: [9.80, 8.80], facing: west, note: "cooktop under a hood, tall oven, fridge-freezer at the garden end", status: proposed }
  - { type: kitchen_island, from: [6.40, 7.36], to: [8.00, 8.36], facing: north, seats: 3, note: "prep and breakfast; stools on the garden side", status: proposed }
  - { type: dining_table, center: [7.60, 10.60], size: [2.40, 1.00], facing: south, seats: 8, status: proposed }
doors:   # wall = side of the named room; offset from that wall's west/south end (README)
  defaults: { height: 2.40, width: 0.90, style: "flush, hidden frame, wall colour", status: proposed }
  list:
    - { room: hall, wall: south, offset: 0.10, width: 1.00, type: front_entry, to: street, note: "the front door, in line with the pedestrian gate; frosted insert", status: proposed }
    - { room: shared_stair, wall: west, offset: 3.74, width: 1.50, height: 2.70, type: opening, to: hall, note: "the stair's landing opens onto the hall", status: proposed }
    - { room: utility, wall: east, offset: 0.50, width: 0.80, type: pocket, to: hall, status: proposed }
    - { room: utility, wall: west, offset: 0.90, width: 0.90, type: fire_door, swing: in, to: garage, note: "fire-rated, self-closing; from the cars into the house", status: proposed }
    - { room: battery_room, wall: north, offset: 1.20, width: 0.80, type: fire_door, swing: in, to: utility, note: "fire-rated, self-closing; reached only through the utility room", status: proposed }
    - { room: guest_wc, wall: east, offset: 0.40, width: 0.80, type: pocket, to: hall, status: proposed }
    - { room: pantry, wall: east, offset: 0.30, width: 0.80, type: pocket, to: kitchen, status: proposed }
windows:
  glass: { value: "laminated solar-control glass, dark bronze marine-grade aluminium frames, insect and dust screens", status: proposed }
  list:
    - { room: living_room, wall: north, at_x: 0.60, width: 4.20, height: 2.50, sill: 0.00, type: slider_wall, to: rear_deck, note: "the living room's sliding glass onto the deck", status: proposed }
    - { room: dining, wall: north, at_x: 5.60, width: 3.80, height: 2.50, sill: 0.00, type: slider_wall, to: rear_deck, status: proposed }
    - { room: shared_stair, wall: south, offset: 0.40, width: 1.60, height: 1.40, sill: 2.50, type: window, screen: composite_slats, note: "the first half landing's window (0.90 m above the landing); it rises past this floor's slab edge", status: proposed }
    - { room: battery_room, wall: south, offset: 0.20, width: 0.80, height: 0.30, sill: 0.20, type: frosted_strip, note: "low louvred vent to the front court", status: proposed }
    - { room: battery_room, wall: south, offset: 1.30, width: 0.80, height: 0.30, sill: 2.40, type: frosted_strip, note: "high louvred vent", status: proposed }
  mechanical_extract: { value: [guest_wc, utility, pantry, battery_room], status: proposed }
finishes:
  value: { value: "light stone-look porcelain on the ground floor and in the baths; wood-look porcelain in the bedrooms, closets and offices; smooth warm-white lime plaster", status: proposed }
  floor_private: { value: "wood-look porcelain", rooms: [owner_bedroom, kids_bedroom, brother_bedroom, brother_closet, bedroom_2, owner_office, brother_office], status: proposed }
cooling:
  ceiling_fans: { value: [living_room, dining, kitchen], status: proposed }
  split_ac: { value: [living_room], outdoor_units: roof, status: proposed }
stairs:
  - id: shared_stair
    type: { value: "U-shaped, closed core at the front along the east party wall: two 1.15 m flights and a half landing at the street end, ground -> upper -> top floor; an opening roof light over it", status: proposed }
    box_interior: { value: { x: [7.40, 9.80], y: [0.20, 5.44] }, status: proposed }   # landing at the north end (y 3.94-5.44) on every floor, open to the hall
    flight_width: { value: 1.15, status: proposed }
    flight: { value: "per floor: 2 x 9 risers of 0.178, treads of 0.28", status: proposed }
    guard: { value: "solid, kid-safe balustrade on the inner side; a handrail on the wall", status: proposed }
    chimney: { value: "the roof light opens on still nights: warm air rises up the stair and out (stack ventilation)", status: proposed }
cistern:
  volume_m3: { value: 15, status: proposed }
  tank: { value: { box: [0.60, 0.00, 3.00, 4.00], depth: 1.56 }, status: proposed }   # 2.40 x 4.00 x 1.56 = ~15.0 m³, under car A
  access: { value: "lockable hatch in the garage floor; the lid is built for car loads; fill inlet in the street plinth; pump in the utility room beside it", status: proposed }
screens:   # basalt cladding and the garage's side wall; z above this floor (the street and the garage floor are at -0.15)
  - { id: garage_porch_wall, kind: basalt, depth: 0.20, from: [3.50, -1.30], to: [3.50, 0.00], z0: -0.15, z1: 3.00, note: "closes the garage from the covered front court", status: proposed }
  - { id: base_battery_1, kind: basalt, from: [3.40, -0.03], to: [3.80, -0.03], z0: -0.15, z1: 3.00, status: proposed }
  - { id: base_battery_vent_low, kind: basalt, from: [3.80, -0.03], to: [4.60, -0.03], z0: -0.15, z1: 0.20, status: proposed }
  - { id: base_battery_vent_low_top, kind: basalt, from: [3.80, -0.03], to: [4.60, -0.03], z0: 0.50, z1: 3.00, status: proposed }
  - { id: base_battery_2, kind: basalt, from: [4.60, -0.03], to: [4.90, -0.03], z0: -0.15, z1: 3.00, status: proposed }
  - { id: base_battery_vent_high, kind: basalt, from: [4.90, -0.03], to: [5.70, -0.03], z0: -0.15, z1: 2.40, status: proposed }
  - { id: base_battery_vent_high_top, kind: basalt, from: [4.90, -0.03], to: [5.70, -0.03], z0: 2.70, z1: 3.00, status: proposed }
  - { id: base_door_west, kind: basalt, from: [5.70, -0.03], to: [6.18, -0.03], z0: -0.15, z1: 3.00, status: proposed }
  - { id: base_door_head, kind: basalt, from: [6.18, -0.03], to: [7.18, -0.03], z0: 2.40, z1: 3.00, status: proposed }
  - { id: base_stair_1, kind: basalt, from: [7.18, -0.03], to: [7.80, -0.03], z0: -0.15, z1: 3.00, status: proposed }
  - { id: base_stair_window, kind: basalt, from: [7.80, -0.03], to: [9.40, -0.03], z0: -0.15, z1: 2.50, status: proposed }
  - { id: base_stair_2, kind: basalt, from: [9.40, -0.03], to: [10.00, -0.03], z0: -0.15, z1: 3.00, status: proposed }
outdoor:
  - { id: rear_garden, from: [0.00, 12.40], to: [10.00, 18.50], note: "lawn behind the deck, 6.10 m from the house to the back boundary", status: proposed }
  - { id: rear_deck, from: [0.20, 12.40], to: [9.80, 14.40], depth: { value: 2.00, status: proposed }, level: 0.15, step_free: true, pergola: { post_spacing: 3.20 }, note: "full width, level with the floor; teak-tone pergola shading the garden glass", status: proposed }
  - { id: mango_bed, type: planter, box: [6.60, 15.60, 8.00, 17.00], height: 0.35, trees: [mango], note: "a low round-cornered bed in the lawn: the garden's shade tree; greywater drip", status: proposed }
  - { id: banana_bed, type: planter, box: [0.30, 15.00, 1.10, 18.20], height: 0.60, trees: [banana, banana], note: "along the west wall, sheltered from the trade wind; greywater drip", status: proposed }
  - { id: back_planter, type: planter, box: [1.30, 17.70, 9.60, 18.20], height: 0.45, note: "bougainvillea and herbs on the back wall", status: proposed }
  - { id: front_planter, type: planter, box: [7.50, -1.20, 9.70, -0.40], height: 0.40, note: "low shrubs in front of the stair, behind the street wall, open to the sky", status: proposed }
```
