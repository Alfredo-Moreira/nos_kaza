# Floor 1 — Second floor (bedrooms)

_First pass (2026-11-23): rooms and sizes. Second pass (2026-11-23): doors, windows, skylights, the gallery railing and the BBQ lounge. "Second floor" is US numbering: the floor directly above the main floor._

## Description

Only bedrooms. The open stair arrives on the hall, which doubles as a gallery overlooking the double-height living room.

- **Front suite (me)**: on the left, over the parents' suite.
- **Bedrooms 3 and 4**: on the street side.
- **Back suite (brother)**: faces the garden. It opens onto the back balcony, which runs straight into the BBQ lounge; the roof stair takes the lounge's house wall, so there is no direct door.
- **Hall**: a glass door at its right end opens onto the BBQ lounge, so guests reach it without passing a bedroom. Along the open side over the living room runs a solid, kid-safe railing (1.10 m, wood top rail).
- **Skylights**: the shared bath and the back suite's walk-in closet have no outside window, so each gets a skylight through the roof. The back suite's bath gets one too, as well as a frosted window onto the back balcony.
- **The baths stack over the parents' bathroom**, so the plumbing runs straight down.
- **No upstairs half bath**: it was dropped so the double-height living room fits; the shared bath covers bedrooms 3 and 4 and guests.

Outside, a 1.50 m balcony wraps the front, the right side (over the car lane) and the back (over the deck). It meets the **BBQ lounge**, which sits on top of the double parking bay.

## Rooms

- **Front suite** (left, street side): bedroom 4.00 × 3.70 m and its own bath 2.70 × 1.85 m.
- **Shared bath**: 2.70 × 1.73 m, off the hall, behind the front suite's bath.
- **Bedroom 3**: 3.16 × 3.70 m, street side.
- **Bedroom 4**: 3.20 × 3.70 m, street side, opening onto the side balcony.
- **Back suite** (garden side, revised 2026-11-25): the bedroom (3.18 × 5.88 m) is on the living-room side, with its **door straight off the hall** and the sliding door to the back balcony. The **walk-in closet** (2.00 × 2.40 m, at the hall end) and the **bath** (2.00 × 3.36 m, at the garden end) are in a strip along the BBQ lounge's wall, where the roof stair is. They buffer the bedroom from the lounge, and each opens off the bedroom with a pocket door. Before, the hall door led into the dressing room, and you walked through it to reach the bedroom. The bath sits over the kitchen's right-hand counter, so its drains drop straight down that wall.
- **Linen cupboard** (1.30 m) built into bedroom 3's back corner, opening onto the hall; bedroom 3's door shifts right.
- **Bedroom 4** now sits partly over the carport, on the column between the cars, with an insulated floor.
- **Front balcony planters** along the house side between the sliders, on greywater drip, away from the railing.
- **Hall / gallery**: 1.10 m wide across the house. A guard runs along the open side over the living room.
- **Open to below**: the double-height living room, 5.50 × 6.00 m.

## Sketch

Revised 2026-11-24. Facing the house from the street; numbers on the right are metres from the street line. (roof = outdoor stair to the roof; GST STR = where the guest stair from the carport comes up.)

```
                       ┌─────────────────────────────────────────────┐  14.32  balcony edge
                       │      back balcony 1.50 (over the deck)      │
┌──────────────────────┼─────────────┬───────┬───────────────────────┤  12.82  back wall
│     :                │  BROTHER'S  │ SUITE │   │                   │
│  S  :    OPEN TO     │   BEDROOM   │ BATH  │ r │  BBQ LOUNGE  ┌────┤
│  T  :  LIVING BELOW  │             │       │ o │ 6.00 x 6.00  │GST │
│  A  :                │ 3.18 x 5.88 ├───────┤ o │              │STR │
│  I  :(gallery guard) │             │ WALK- │ f │ table, sofa, │    │
│  R  :                │             │  IN   │   │counter, grill└────┤
│     :                │             │CLOSET │   │                   │
│     :                │             │       │   │                   │
│ HALL / GALLERY 1.10  └─▲───────────┴───────┴─────▲ door────┬───────┘   6.82
├────────────────┬──────────┬────────────┬─────────────┤     │
│   YOUR SUITE   │YOUR BATH │ BEDROOM 3  │  BEDROOM 4  │side │
│                ├──────────┤            │             │balc.│ (carport
│  4.00 x 3.70   │  SHARED  │3.16 x 3.70 │ 3.20 x 3.70 │1.50 │ below)
│                │   BATH   │            │             │     │
├────────────────┴──────────┴────────────┴─────────────┴─────┤   1.50  house front
│                     front balcony 1.50                     │
└────────────────────────────────────────────────────────────┘   0.00
```

```yaml
level: 1
ffl_above_street: { value: 3.35, status: proposed }   # main floor +0.15 plus 3.20
floor_to_floor: { value: 3.20, status: proposed }
ceiling_height: { value: 2.70, status: proposed }
open_to_below: { value: { x: [0.20, 5.70], y: [5.12, 11.12] }, status: settled }   # double-height living room
floor_openings: { value: [{ x: [16.12, 17.32], y: [6.00, 9.16] }], status: proposed }   # where the guest stair from the carport comes up into the BBQ lounge
suites:
  front: { value: "bedroom_2 + bedroom_2_bath", occupant: me, status: settled }
  back: { value: "main_bedroom + main_closet + main_bath; reaches the BBQ lounge via the back balcony", occupant: brother, status: settled }
half_bath: { value: false, status: settled }   # dropped so the double-height living fits
rooms:   # origin = interior SW corner, size = [width_x, depth_y]
  - { id: bedroom_2, name: Front suite bedroom, faces: street, origin: { value: [0.20, 0.20], status: settled }, size: { value: [4.00, 3.70], status: settled } }
  - { id: bedroom_2_bath, name: Front suite bath, origin: { value: [4.32, 0.20], status: settled }, size: { value: [2.70, 1.85], status: settled } }
  - { id: shared_bath, name: Shared bath (bedrooms 3 and 4, guests), origin: { value: [4.32, 2.17], status: settled }, size: { value: [2.70, 1.73], status: settled } }
  - { id: bedroom_3, name: Bedroom 3, faces: street, origin: { value: [7.14, 0.20], status: settled }, size: { value: [3.16, 3.70], status: settled } }
  - { id: bedroom_4, name: Bedroom 4 (door to the side balcony), faces: street, origin: { value: [10.42, 0.20], status: settled }, size: { value: [3.20, 3.70], status: settled } }
  - { id: hall, name: Hall / gallery over the living room, origin: { value: [0.20, 4.02], status: settled }, size: { value: [13.42, 1.10], status: settled } }
  - { id: main_bedroom, name: Back suite bedroom (garden view; door off the hall), faces: garden, origin: { value: [5.82, 5.24], status: settled }, size: { value: [3.18, 5.88], status: proposed } }   # revised 2026-11-25: the bedroom moves to the living-room side
  - { id: main_closet, name: Back suite walk-in closet, origin: { value: [9.12, 5.24], status: settled }, size: { value: [2.00, 2.40], status: proposed } }   # along the BBQ lounge wall, at the hall end
  - { id: main_bath, name: Back suite bath, origin: { value: [9.12, 7.76], status: settled }, size: { value: [2.00, 3.36], status: proposed } }   # at the garden end, over the kitchen's right-hand counter
  - { id: bbq_lounge, name: BBQ lounge (outdoor, on top of the double parking bay), origin: { value: [11.32, 5.32], status: settled }, size: { value: [6.00, 6.00], status: settled } }
bbq_lounge:
  over: { value: "parking bay for cars 2 and 3", status: settled }
  cover: { value: "solar pergola: 12 panels form its roof (revised 2026-11-24); the strip over the roof stair stays open", status: settled }
  guard: { value: "solid, not glass, tall (kid-safe), as Design 1's BBQ terrace", status: settled }
  guard_height: { value: 1.30, status: proposed }   # as Design 1's kid-safe guards
  columns: { value: [[17.02, 5.32, 17.32, 5.62], [17.02, 11.02, 17.32, 11.32]], status: proposed }   # 0.30 m square at the two outer corners, down to the ground; the house wall carries the other side
  pergola_height: { value: 2.60, status: proposed }
  access: { value: "glass door from the hall's right end; the back balcony runs into it; the guest stair from the carport arrives along the right boundary", status: settled }
  kit: { value: "built-in counter with a sink along the right boundary wall; space for a portable grill; power and lighting under the pergola; no outdoor WC", status: settled }
balconies:
  depth: { value: 1.50, status: settled }
  sides: { value: [front, right, back], status: settled }
  front: { value: { x: [0.00, 15.32], y: [-1.50, 0.00] }, status: proposed }
  right: { value: { x: [13.82, 15.32], y: [0.00, 5.32] }, status: proposed }   # over the car lane
  back: { value: { x: [5.82, 17.32], y: [11.32, 12.82] }, status: settled }   # stops short of the living room's tall glass
  guard: { value: "solid, not glass, tall (kid-safe)", status: settled }
  guard_height: { value: 1.30, status: proposed }
  planters: { value: [[3.55, -0.50, 7.60, -0.10], [9.80, -0.50, 10.92, -0.10], [13.15, -0.50, 13.82, -0.10]], status: proposed }   # front balcony, house side, between the sliders; greywater drip; away from the railing. The last one stops at the house corner (2026-11-25) so the balcony stays open round onto the side
built_ins: { value: [{ id: linen, box: [7.14, 3.30, 8.44, 3.90], opens: north }], status: settled }   # 1.30 m linen cupboard in bedroom 3's back corner, opening onto the hall (2026-11-24)
front_suite_wardrobe: { value: "built-in, 2.6 m; no walk-in (vacation use)", status: settled }
bedroom_4_floor: { value: "insulated underside (it sits over the open carport)", status: settled }
gallery_guard: { value: { along: "hall north edge, x 1.40-5.70", height: 1.10, style: "solid, kid-safe, wood top rail" }, status: settled }
skylights: { value: { rooms: [shared_bath, main_closet, main_bath], size: [0.80, 0.80] }, status: settled }
fixtures:
  - { type: bbq_counter, from: [14.00, 10.72], to: [16.40, 11.32], sink: true, note: "along the lounge's back edge (the guest stair now arrives along the right boundary)", status: proposed }
  - { type: bbq_cupboard, from: [16.45, 10.72], to: [17.00, 11.32], note: "weatherproof: cushions and grill tools", status: proposed }
doors:   # wall = side of the named room; offset from that wall's west/south end (README)
  defaults: { height: 2.40, width: 0.90, style: "flush, hidden frame, wall colour", status: proposed }   # as the main floor
  list:
    - { room: bedroom_2, wall: north, offset: 2.80, type: hinged, swing: in, to: hall, status: settled }
    - { room: bedroom_2, wall: east, offset: 0.50, type: pocket, to: bedroom_2_bath, status: settled }
    - { room: shared_bath, wall: north, offset: 0.20, type: pocket, to: hall, status: settled }
    - { room: bedroom_3, wall: north, offset: 1.40, type: hinged, swing: in, to: hall, status: settled }   # moved 2026-11-24 for the linen cupboard
    - { room: bedroom_4, wall: north, offset: 0.30, type: hinged, swing: in, to: hall, status: settled }
    - { room: main_bedroom, wall: south, offset: 0.40, type: hinged, swing: in, to: hall, status: settled }   # 2026-11-25: straight off the hall
    - { room: main_closet, wall: west, offset: 0.80, type: pocket, to: main_bedroom, status: proposed }
    - { room: main_bath, wall: west, offset: 2.36, width: 0.80, type: pocket, to: main_bedroom, status: proposed }
    - { room: hall, wall: north, offset: 12.30, width: 1.00, type: glass_door, to: bbq_lounge, status: settled }
windows:
  front_back: { value: "floor-to-ceiling sliding glass, as the main floor", status: settled }
  list:
    - { room: bedroom_2, wall: south, offset: 0.80, width: 2.40, height: 2.50, sill: 0.00, type: slider, to: balcony_front, status: settled }
    - { room: bedroom_2_bath, wall: south, offset: 0.75, width: 1.20, height: 0.60, sill: 1.60, type: frosted_strip, status: settled }
    - { room: bedroom_3, wall: south, offset: 0.58, width: 2.00, height: 2.50, sill: 0.00, type: slider, to: balcony_front, status: settled }
    - { room: bedroom_4, wall: south, offset: 0.60, width: 2.00, height: 2.50, sill: 0.00, type: slider, to: balcony_front, status: settled }
    - { room: bedroom_4, wall: east, offset: 1.05, width: 1.60, height: 2.50, sill: 0.00, type: slider, to: balcony_right, status: settled }
    - { room: main_bedroom, wall: north, offset: 0.40, width: 2.40, height: 2.50, sill: 0.00, type: slider, to: balcony_back, status: settled }   # moved 2026-11-25 with the bedroom
    - { room: main_bath, wall: north, offset: 0.40, width: 1.20, height: 0.60, sill: 1.60, type: frosted_strip, to: balcony_back, status: proposed }
  mechanical_extract: { value: [shared_bath, main_bath, bedroom_2_bath], status: proposed }
stairs:
  - id: main_stair
    arrives: { value: "hall at y 5.12, x 0.20-1.40", status: proposed }
  - id: roof_stair
    type: { value: "outdoor, straight, from the BBQ lounge to the roof", status: settled }
    position: { value: "along the house wall on the lounge's left side (x 11.32-12.32, y ~5.60-10.40), landing on the roof over the back suite", status: settled }
    gate: { value: "lockable, at the bottom", status: settled }
    box: { value: { x: [11.32, 12.32], y: [5.60, 10.36] }, status: proposed }   # 18 risers of 0.178, 17 treads of 0.28
    rises: { value: south, status: proposed }
    tread: { value: 0.28, status: proposed }
```
