# Floor 0 — Ground floor (my brother's home)

_Proposed 2026-11-25 (Design 5). Every value is `proposed`._

## Description

My brother's home, all year round. Its floor is **1.30 m above the street**, which keeps the car ramp short and lifts his street-side bedroom above passers-by. The garden at the back is at the same level, so he steps straight out from the living room.

- **Arrival:** through the front gate and the shared stair's street door, then 8 steps up to his **front door** on the stair landing (solid, wood-look, its own lock). From the garage, 16 steps up.
- **A short hall** leads past the bathroom and the laundry to the open living room.
- **Bedroom on the street** (3.70 × 3.90 m), with a **walk-in closet** behind it. Floor-to-ceiling glass behind sliding slat screens, with a 1.30 m guard outside (the front strip is 1.30 m below). The 1.80 m slat veil on the street wall keeps passers-by from looking in.
- **On the garden,** three rooms side by side (a room you live or work in needs a window on the street or the garden, and the street side is his bedroom's):
  - **his office** in the corner by the kitchen (2.70 × 2.78 m), with a door he can close for video calls and a window over the deck. The desk sits under the window, the shelves on the party wall;
  - **open living, kitchen and dining** (about 29 m²):
    - **Kitchen** along the west party wall and the bathroom wall: an L of counters with the hob (its hood ducted out the back wall), and a peninsula against the office wall;
    - **Dining** for six in the middle;
    - **Living** by a 3.20 m glass wall onto a **2.00 m deck** under a teak-tone pergola, then the lawn, then the fruit trees;
  - **bedroom 2** (3.00 × 3.88 m): a guest room now, **a child's room later**. It opens straight onto the lawn.
- **Bathroom** off the hall (behind the stair), and a **shower room** off the living room for guests and bedroom 2. Both have mechanical extract. Water from the showers and basins goes to the garden.
- **The car ramp** runs down beside the bedroom, closet and laundry, in an open trench roofed by the first floor. The ground floor starts over it 7.20 m back, where it is deep enough. Nothing in the home looks onto it.
- **Cooling:** cross-ventilation from the street to the garden glass; ceiling fans in every room; split AC in both bedrooms, the office and the living room.
- **Finishes:** light stone-look porcelain in the living areas and bathrooms, wood-look porcelain in the bedrooms, the closet and the office, smooth warm-white lime plaster.

## Rooms

- **Bedroom** 3.70 × 3.90 m; **walk-in closet** 2.38 × 1.38 m; **hall** 1.20 × 3.30 m.
- **Bathroom** 2.50 × 1.80 m; **laundry** 2.38 × 1.68 m; **shower room** 3.00 × 1.90 m.
- **Office** 2.70 × 2.78 m (7.5 m²); **living · kitchen · dining** about 29 m²; **bedroom 2** 3.00 × 3.88 m.
- About **84 m² usable** (a T2 with an office; the CTE minimum for a T2 is 54 m²).

## Sketch

Facing the house from the street; distances on the right are from the house front.

```
┌────────────────────────────────────────┐  18.50
│ ▒▒▒ banana · mango · banana ▒▒▒▒▒▒▒▒▒▒ │
│                LAWN                    │
│ ══ deck 2.00, pergola ══╗              │  13.50
├─[window]─┬─[glass 3.20]─┬─[ glass ]────┤
│  OFFICE  │              │  BEDROOM 2   │
│  desk at ◄   LIVING     │ (guests now, │
│  window  │              │  child later)│
├──────────┤              │              │  10.40
│ ▓    ┌──┐               ◄              │
│ ▓    │pe│   ┌───────┐   ├──────────────┤   9.42
│ ▓    └──┘   │ table │   │              │
│ ▓           └───────┘   ◄ SHOWER ROOM  │
│ ▓▓▓▓▓▓  KITCHEN · DINING│              │   7.40
├─────────┐ ┌──┐ ─────────┴──────────────┤   7.20
│ BATH    ◄ │H │ LAUNDRY  │  RAMP        │
│         │ │A ◄──────────┤  (trench,    │   5.60
├─────────┤ │L │ CLOSET   │   roofed     │
│ SHARED  ◄═╡L │──────────┤   above)     │   4.10
│ STAIR   │ └◄─┘          │              │
│         │   BEDROOM     │              │
│ street  │  [ glass ]    │              │
└──▼──────┴───────────────┴──────────────┘   0.00
```

```yaml
level: 0
ffl_above_street: { value: 1.30, status: proposed }
floor_to_floor: { value: 3.20, status: proposed }
ceiling_height: { value: 2.70, status: proposed }
occupant: { value: brother, status: settled }           # the scenario's brief: his permanent home
zoning:
  street_side: { value: [brother_bedroom], status: proposed }
  garden_side: { value: [brother_office, living_kitchen, bedroom_2], status: proposed }   # 2026-11-26: his office joins the garden side (the street side is his bedroom)
  middle: { value: "stair, bath, laundry, closet, hall", status: proposed }
child_room_later: { value: bedroom_2, status: proposed }   # the brief: allow a child's room
home_office: { value: brother_office, status: proposed }   # 2026-11-26: the owner decided each brother gets a closed office with a window
kitchen:
  layout: { value: "L of counters on the west party wall and the bathroom wall, a peninsula against the office wall facing the room (sink in the L, hob on the west wall)", status: proposed }
  hood_vent: { value: "ducted along the ceiling and out the back wall", status: proposed }
  dining_seats: { value: 6, status: proposed }
rooms:   # origin = interior SW corner, size = [width_x, depth_y]
  - { id: brother_bedroom, name: Brother's bedroom, faces: street, origin: { value: [2.90, 0.20], status: proposed }, size: { value: [3.70, 3.90], status: proposed } }
  - { id: brother_closet, name: Brother's walk-in closet, origin: { value: [4.22, 4.22], status: proposed }, size: { value: [2.38, 1.38], status: proposed } }
  - { id: hall, name: Hall (front door from the stair landing; open to the living room), origin: { value: [2.90, 4.22], status: proposed }, size: { value: [1.20, 3.30], status: proposed } }
  - { id: brother_bath, name: Brother's bathroom (behind the stair), origin: { value: [0.20, 5.60], status: proposed }, size: { value: [2.50, 1.80], status: proposed } }
  - { id: laundry, name: Laundry, origin: { value: [4.22, 5.72], status: proposed }, size: { value: [2.38, 1.68], status: proposed } }
  - { id: brother_office, name: "Brother's office (desk at the window, shelves; a door for video calls)", faces: garden, origin: { value: [0.20, 10.52], status: proposed }, size: { value: [2.70, 2.78], status: proposed } }   # 7.5 m2, in the living room's old garden corner
  - { id: living_kitchen, name: Open living / kitchen / dining, faces: garden, polygon: { value: "remainder of x 0.20-6.68, y 7.52-13.30 (~29 m2)", status: proposed }, label_at: [4.80, 10.55] }
  - { id: bath_2, name: "Shower room (guests and bedroom 2)", origin: { value: [6.80, 7.40], status: proposed }, size: { value: [3.00, 1.90], status: proposed } }   # over the ramp's covered end
  - { id: bedroom_2, name: "Bedroom 2 (guests now; a child's room later)", faces: garden, origin: { value: [6.80, 9.42], status: proposed }, size: { value: [3.00, 3.88], status: proposed } }
fixtures:
  - { type: kitchen_counter, from: [0.20, 7.52], to: [2.10, 8.12], facing: north, note: "on the bathroom wall: sink and dishwasher", status: proposed }
  - { type: kitchen_counter, from: [0.20, 8.12], to: [0.80, 10.40], facing: east, note: "on the west party wall: hob under a hood, ovens, drawers", status: proposed }
  - { type: kitchen_island, from: [2.00, 9.20], to: [2.90, 10.40], facing: east, seats: 2, note: "a peninsula against the office wall, 1.20 m from the counters (CTE art. 41)", status: proposed }
  - { type: dining_table, center: [5.05, 9.00], size: [1.80, 0.90], seats: 6, status: proposed }
doors:   # wall = side of the named room; offset from that wall's west/south end (README)
  defaults: { height: 2.40, width: 0.90, style: "flush, hidden frame, wall colour", status: proposed }
  list:
    - { room: hall, wall: west, offset: 0.08, width: 1.00, type: apartment_entry, to: shared_stair, note: "my brother's front door: solid, wood-look, its own lock", status: proposed }
    - { room: brother_bedroom, wall: north, offset: 0.05, type: hinged, swing: in, to: hall, status: proposed }
    - { room: brother_bedroom, wall: north, offset: 1.60, type: pocket, to: brother_closet, status: proposed }
    - { room: brother_bath, wall: east, offset: 0.20, type: pocket, to: hall, status: proposed }
    - { room: laundry, wall: west, offset: 0.40, type: pocket, to: hall, status: proposed }
    - { room: bath_2, wall: west, offset: 0.50, type: hinged, swing: in, to: living_kitchen, status: proposed }
    - { room: bedroom_2, wall: west, offset: 0.40, type: hinged, swing: in, to: living_kitchen, status: proposed }
    - { room: brother_office, wall: east, offset: 0.10, type: hinged, swing: in, to: living_kitchen, note: "a closed door for video calls", status: proposed }
windows:
  glass: { value: "laminated solar-control glass, dark bronze marine-grade aluminium frames, insect and dust screens", status: proposed }
  list:
    - { room: brother_bedroom, wall: south, offset: 0.65, width: 2.40, height: 2.50, sill: 0.00, type: slider, guard: french_1.30, screen: composite_slats, note: "1.30 m above the front strip, behind the street wall's slat veil", status: proposed }
    - { room: living_kitchen, wall: north, at_x: 3.25, width: 3.20, height: 2.50, sill: 0.00, type: slider_wall, to: rear_deck, status: proposed }   # centred on the living room, between the office and bedroom 2
    - { room: brother_office, wall: north, offset: 0.45, width: 1.80, height: 1.60, sill: 0.90, type: window, note: "over the desk, onto the deck and the garden", status: proposed }
    - { room: bedroom_2, wall: north, offset: 0.40, width: 2.20, height: 2.50, sill: 0.00, type: slider, to: rear_garden, status: proposed }
    - { room: shared_stair, wall: south, offset: 1.75, width: 0.60, height: 1.80, sill: 1.10, type: window, note: "a tall glass slot lighting the stair, beside the street door; it continues on every floor", status: proposed }
  mechanical_extract: { value: [brother_bath, laundry, bath_2], status: proposed }
finishes:
  floor_living: { value: "large-format porcelain, light stone look; slip-resistant in the bathrooms; outdoor grade on the deck and the terrace", status: proposed }
  floor_private: { value: "wood-look porcelain", rooms: [brother_bedroom, brother_closet, brother_office, bedroom_2, owner_bedroom, kids_bedroom, owner_closet, owner_office], status: proposed }   # both homes
  walls: { value: "smooth warm-white lime plaster", status: proposed }
cooling:
  ceiling_fans: { value: [living_kitchen, brother_bedroom, brother_office, bedroom_2], status: proposed }
  split_ac: { value: [living_kitchen, brother_bedroom, brother_office, bedroom_2], outdoor_units: roof, status: proposed }
stairs:
  - id: shared_stair
    type: { value: U-shaped, status: proposed }
    flight_width: { value: 1.20, status: proposed }      # CTE art. 35: common stair 1.20 m
    riser: { value: 0.178, status: proposed }            # 0.1625 between the garage and this floor (16 risers)
    tread: { value: 0.28, status: proposed }
    box_interior: { value: { x: [0.20, 2.70], y: [0.20, 5.40] }, status: proposed }   # 2.50 x 5.20 m, at the front left
    landings: { value: "a 1.50 m landing at the back (north) on every floor, with the front doors; the half landing at the front", status: proposed }
    street_entry: { value: "street door on the half landing at street level: 8 steps up to this floor, 8 steps down to the garage", status: proposed }
    flights: { value: "garage -> street landing -> ground: 8 + 8 risers of 0.1625; ground -> first and first -> roof terrace: 9 + 9 risers of 0.178", status: proposed }
outdoor:
  - { id: rear_garden, from: [0.00, 13.50], to: [10.00, 18.50], private: true, note: "my brother's garden, at this floor's level: lawn on a green roof over the garage aisle, then natural ground filled up behind it", status: proposed }
  - { id: rear_deck, from: [0.20, 13.50], to: [6.80, 15.50], depth: { value: 2.00, status: proposed }, level: 1.30, step_free: true, pergola: { post_spacing: 3.30 }, note: "level with the living room; teak-tone pergola", status: proposed }
  - { id: fruit_planter, type: planter, box: [0.40, 17.00, 9.60, 18.10], height: 0.75, trees: [banana, mango, banana], note: "a long basalt planter on natural ground behind the garage; greywater drip", status: proposed }
```
