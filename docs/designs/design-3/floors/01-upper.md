# Floor 1 — Upper floor (the brother's wing and the owner's wing)

_Proposed 2026-11-24 (Design 3). Every value is `proposed`. "Upper floor" is the floor directly above the main floor (US "second floor")._

## Description

The open stair arrives on a **gallery** that overlooks the double-height living room. The gallery runs east past a sunny **nook** with a low window onto the kintal (a homework or reading corner), and on to the **brother's wing** and the **upper landing** of the outdoor stair.

- **The owner's wing (front left, over the carport):** **one lockable door** off the gallery (solid wood-look, keypad lock) leads to:
  - his **bedroom**, with a sliding door onto the loggia;
  - his **office**, on the street;
  - his **bath**.

  Everything locks behind that one door while he is away. It is easy for a cleaning service to look after: porcelain floors, built-in wardrobes to the ceiling, a wall-hung WC and a curbless shower. "Away mode", as the family chose for Design 1:
  - keypad codes for the family and the cleaners;
  - a remote water shut-off valve for the wing;
  - a dehumidifier schedule;
  - his own split AC, left off;
  - lockable slat screens.
- **The brother's wing (back right):**
  - a **bedroom** on the garden and the kintal (cross-ventilated);
  - a **private entry** off the hall, with the bedroom door: the bedroom is straight ahead, and the **walk-in closet** opens off the entry (revised 2026-11-25: before, the hall door led into the closet and you walked through it to the bedroom);
  - a **bath** stacked over the parents' bath.

  His **office** is at the front, on the street. The **flex room** next to it (3.00 × 4.18 m) is a playroom, gym or guest room today and a child's room later. The **shared bath** serves it, and the **storage** room (shelving and a lockable cabinet, also the owner's store while he is away) is beside it.
- **The loggia:** a 1.44 m deep loggia runs the full width of the street façade, behind a solid 1.30 m kid-safe guard. A **veil of teak-tone slats** stands in front of it from the floor to the loggia roof: fixed in front of the guard, sliding panels above it. It shades every street window whichever way the street faces, and covers the carport below.
- **The outdoor stair:** guests come up from the street gate to the **upper landing** on the east side and carry straight on to the roof terrace. The family steps out onto the same landing through a lockable glass door at the end of the gallery. That is the family's way to the roof.
- **Stacking:** the shared bath sits over the kitchen and the brother's bath over the parents' bath. The owner's bath is over the carport, and its drains run in a boxed soffit above the carport.

## Rooms

- **Owner's wing:** bedroom 3.60 × 4.10 m, office 2.88 × 2.10 m, bath 2.88 × 1.88 m.
- **Brother:** bedroom 4.52 × 3.12 m with a 1.00 × 2.06 m entry off the hall, walk-in closet 1.50 × 2.06 m, bath 1.78 × 2.06 m (shower room, entered from the bedroom), office 4.20 × 2.62 m.
- **Flex room** 3.00 × 4.18 m; **storage** 1.40 × 4.18 m; **shared bath** 2.00 × 1.44 m (shower room); **linen** cupboard 0.96 × 1.44 m.
- **Gallery and hall** 1.20 m wide, widening to 2.30 m at the kintal nook.
- **Open to below:** the living room, 6.60 × 5.42 m.

## Sketch

Facing the house from the street; distances on the right are from the house front.

```
┌──────────────────────┐ ┌────────────┐ ┌──────────────────────┬───┐  11.32
│                      │ │            │ │  BROTHER'S BEDROOM   │ o │
│ S   OPEN TO BELOW    │ │  KINTAL    │ │  4.52 x 3.12         │ u │
│ T   (living room)    │ │  (open to  │ │  (garden + kintal)   │ t │
│ A                    │ │   the sky) │ │    ┌───────┬─────────┤ d │   7.88
│ I   gallery guard    │ │            │ │  ↑ │WALK-IN│BROTHER'S│ o │
│ R ↓ ─ ─ ─ ─ ─ ─ ─ ─ ─│ └────────────┘ │ IN │CLOSET │  BATH   │ o │
│        GALLERY  ·  nook (window to the kintal)  ├─▲──┴───────┴─────────┤ r │   5.70
│ ═ owner's door      ▲                 HALL                ◄ glass door ► │   landing
├────────────┬─────────┤  ┌──────┬───┐  ├────────────┬────────┤ s │   4.38
│  OWNER'S   │ OWNER'S │  │SHARED│ L │  │  FLEX ROOM │STORAGE │ t │
│  BEDROOM   │ BATH    │  │ BATH │ I │  │ 3.00x4.18  │        │ a │
│  3.60x4.10 ├─────────┤  ├──────┴───┤  │ (future    │        │ i │
│            │ OWNER'S │  │BROTHER'S │  │  child)    │        │ r │
│            │ OFFICE  │  │ OFFICE   │  │            │        │ ↑ │
└────────────┴─────────┴──┴──────────┴──┴────────────┴────────┴───┘   0.00
│     LOGGIA 1.44: solid 1.30 guard behind a full-height teak slat veil   │  −1.50
```

```yaml
level: 1
ffl_above_street: { value: 3.35, status: proposed }   # main floor +0.15 plus 3.20
floor_to_floor: { value: 3.20, status: proposed }
ceiling_height: { value: 2.70, status: proposed }
open_to_below: { value: { x: [0.20, 6.80], y: [5.70, 11.12] }, status: proposed }   # the double-height living room
floor_openings: { value: [{ x: [16.12, 17.32], y: [-1.50, 3.46] }], status: proposed }   # where the outdoor stair from the street comes up to the landing
wings:
  owner: { value: "owner_bedroom + owner_office + owner_bath behind one lockable door off the gallery", occupant: owner, status: proposed }
  brother: { value: "brother_entry + brother_bedroom + brother_closet + brother_bath; brother_office at the front; flex room next to it", occupant: brother, status: proposed }
away_mode: { value: "keypad lock (codes for family and cleaners), remote water shut-off for the wing, dehumidifier schedule, own split AC left off, lockable slat screens", status: proposed }
rooms:   # origin = interior SW corner, size = [width_x, depth_y]
  - { id: owner_bedroom, name: "Owner's bedroom (lockable wing)", faces: street, origin: { value: [0.20, 0.20], status: proposed }, size: { value: [3.60, 4.10], status: proposed } }
  - { id: owner_office, name: Owner's office, faces: street, origin: { value: [3.92, 0.20], status: proposed }, size: { value: [2.88, 2.10], status: proposed } }
  - { id: owner_bath, name: Owner's bath, origin: { value: [3.92, 2.42], status: proposed }, size: { value: [2.88, 1.88], status: proposed } }
  - { id: brother_office, name: Brother's office, faces: street, origin: { value: [7.00, 0.20], status: proposed }, size: { value: [4.20, 2.62], status: proposed } }
  - { id: shared_bath, name: "Shared bath (flex room, guests)", origin: { value: [7.00, 2.94], status: proposed }, size: { value: [2.00, 1.44], status: proposed } }
  - { id: flex_room, name: "Flex room (playroom, gym or guest room; a child's room later)", faces: street, origin: { value: [11.40, 0.20], status: proposed }, size: { value: [3.00, 4.18], status: proposed } }
  - { id: storage, name: "Storage (shelving, lockable cabinet)", origin: { value: [14.52, 0.20], status: proposed }, size: { value: [1.40, 4.18], status: proposed } }
  - { id: brother_entry, name: Brother's entry (the bedroom door), origin: { value: [11.40, 5.82], status: proposed }, size: { value: [1.00, 2.06], status: proposed } }   # 2026-11-25: the bedroom is reached straight from the hall, not through the closet
  - { id: brother_closet, name: Brother's walk-in closet, origin: { value: [12.52, 5.82], status: proposed }, size: { value: [1.50, 2.06], status: proposed } }
  - { id: brother_bath, name: Brother's bath, origin: { value: [14.14, 5.82], status: proposed }, size: { value: [1.78, 2.06], status: proposed } }   # still over the parents' bath
  - { id: brother_bedroom, name: Brother's bedroom, faces: [garden, courtyard], origin: { value: [11.40, 8.00], status: proposed }, size: { value: [4.52, 3.12], status: proposed } }
  - { id: hall, name: "Gallery, nook and hall", polygon: { value: "remainder of x 0.20-15.92, y 2.94-6.80", status: proposed } }
  - { id: guest_stair, name: "Outdoor stair and upper landing", outdoor: true, origin: { value: [16.12, -1.50], status: proposed }, size: { value: [1.20, 12.82], status: proposed } }
built_ins: { value: [{ id: linen, box: [10.24, 2.94, 11.20, 4.38], opens: west }], status: proposed }
drains_through_ceiling_below: { value: [owner_bath], status: proposed }   # boxed soffit over the carport, with an access panel
gallery_guard: { value: { along: "the gallery and the nook, over the living room", height: 1.10, style: "solid, kid-safe, wood top rail" }, status: proposed }
balconies:
  depth: { value: 1.44, status: proposed }
  sides: { value: [front], status: proposed }
  front: { value: { x: [0.00, 15.92], y: [-1.44, 0.00] }, status: proposed }   # the loggia; it also covers the front of the carport; the slat veil stands in front of its edge
  guard: { value: "solid, not glass, kid-safe", status: settled }
  guard_height: { value: 1.30, status: settled }
  planters: { value: [[3.40, -0.50, 3.90, -0.10], [6.90, -0.50, 7.50, -0.10], [11.00, -0.50, 11.60, -0.10]], status: proposed }   # between the sliders, on greywater drip
screens:   # vertical teak-tone slats in front of the solid guard, from the floor to the loggia roof
  - { id: loggia_slats, from: [0.12, -1.47], to: [15.80, -1.47], z0: 0.00, z1: 3.00, note: "fixed in front of the solid guard, sliding panels above it; open in the evening, closed against low sun", status: proposed }
  - { id: loggia_end_west, kind: wall, depth: 0.20, from: [0.10, -1.50], to: [0.10, 0.00], z0: 0.00, z1: 3.00, note: "rendered fin closing the loggia frame on the boundary", status: proposed }
  - { id: loggia_end_east, kind: wall, depth: 0.20, from: [16.02, -1.50], to: [16.02, 0.00], z0: 0.00, z1: 3.00, note: "rendered fin between the loggia and the outdoor stair", status: proposed }
doors:   # wall = side of the named room; offset from that wall's west/south end (README)
  defaults: { height: 2.40, width: 0.90, style: "flush, hidden frame, wall colour", status: proposed }
  list:
    - { room: owner_bedroom, wall: north, offset: 2.40, width: 1.00, type: apartment_entry, to: hall, note: "the owner's wing door: solid, keypad lock", status: proposed }
    - { room: owner_bedroom, wall: east, offset: 0.60, type: pocket, to: owner_office, status: proposed }
    - { room: owner_bedroom, wall: east, offset: 2.80, type: pocket, to: owner_bath, status: proposed }
    - { room: brother_office, wall: north, offset: 2.12, type: hinged, swing: in, to: hall, status: proposed }
    - { room: shared_bath, wall: east, offset: 0.50, type: pocket, to: hall, status: proposed }
    - { room: flex_room, wall: north, offset: 0.30, type: hinged, swing: in, to: hall, status: proposed }
    - { room: storage, wall: north, offset: 0.25, type: hinged, swing: in, to: hall, status: proposed }
    - { room: brother_entry, wall: south, offset: 0.05, type: hinged, swing: in, to: hall, note: "the bedroom door", status: proposed }
    - { room: brother_entry, wall: north, offset: 0.00, width: 1.00, height: 2.70, type: opening, to: brother_bedroom, status: proposed }
    - { room: brother_closet, wall: west, offset: 0.60, type: pocket, to: brother_entry, status: proposed }
    - { room: brother_bath, wall: north, offset: 0.10, type: pocket, to: brother_bedroom, status: proposed }
    - { room: hall, wall: east, offset: 1.66, width: 1.00, type: glass_door, to: guest_stair, note: "lockable; the family's way to the roof terrace", status: proposed }
windows:
  front_back: { value: "floor-to-ceiling sliders onto the loggia; slat panels outside", status: proposed }
  list:
    - { room: owner_bedroom, wall: south, offset: 0.60, width: 2.40, height: 2.50, sill: 0.00, type: slider, to: balcony_front, status: proposed }
    - { room: owner_office, wall: south, offset: 0.44, width: 2.00, height: 2.50, sill: 0.00, type: slider, to: balcony_front, status: proposed }
    - { room: brother_office, wall: south, offset: 0.80, width: 2.60, height: 2.50, sill: 0.00, type: slider, to: balcony_front, status: proposed }
    - { room: flex_room, wall: south, offset: 0.40, width: 2.20, height: 2.50, sill: 0.00, type: slider, to: balcony_front, status: proposed }
    - { room: storage, wall: south, offset: 0.30, width: 0.80, height: 0.50, sill: 1.70, type: frosted_strip, status: proposed }
    - { room: brother_bedroom, wall: north, offset: 0.90, width: 2.60, height: 2.50, sill: 0.00, type: slider, guard: french_1.30, note: "French balcony guard over the deck", status: proposed }
    - { room: brother_bedroom, wall: west, offset: 0.50, width: 2.00, height: 1.60, sill: 0.90, type: window, to: courtyard, status: proposed }
    - { room: hall, wall: north, at_x: 7.40, width: 3.40, height: 1.40, sill: 0.90, type: window, to: courtyard, note: "the nook's window onto the kintal", status: proposed }
  mechanical_extract: { value: [owner_bath, shared_bath, brother_bath], status: proposed }
cooling:
  ceiling_fans: { value: [owner_bedroom, brother_bedroom, flex_room], status: proposed }
  split_ac: { value: [owner_bedroom, owner_office, brother_bedroom, brother_office, flex_room], outdoor_units: roof, status: proposed }
stairs:
  - id: main_stair
    arrives: { value: "gallery at y 5.70, x 0.20-1.40", status: proposed }
  - id: guest_stair_upper
    type: { value: "outdoor, straight, continuing along the east boundary from the upper landing to the roof terrace", status: proposed }
    box: { value: { x: [16.12, 17.32], y: [5.86, 10.62] }, status: proposed }   # 18 risers of 0.178, 17 treads of 0.28
    rises: { value: north, status: proposed }
    tread: { value: 0.28, status: proposed }
    goes_to_level: { value: 2, status: proposed }
    landing: { value: { x: [16.12, 17.32], y: [3.46, 5.86] }, status: proposed }   # glass door from the hall here
```
