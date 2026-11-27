# Floor 1 — Upper floor (bedrooms and the two offices)

_Proposed 2026-11-26 (Design 6), re-planned the same day for the two offices and the shared house (`decisions.md`), and again when the basement took the store that locks. Every value is `proposed`. "Upper floor" is the floor directly above the ground floor (US "second floor")._

## Description

The open stair arrives on a **gallery** that runs along the top of the double-height living room, behind a solid kid-safe guard. From it you look down into the living room and out through the tall glass to the garden, with the back vault's ceiling rising above you to the clerestory.

The whole floor is shared: every room opens off the gallery and the hall, as in any family house. There is no locked wing.

- **The bedrooms (at the front, on the street, under the front vault).** Their ceilings rise from 3.0 m at the back to 4.4 m at the street windows, behind teak-tone slat screens.
  - **The owner's family** (left, over the carport): their **bedroom** and the **kids' room** next to it (two single beds, or a bunk bed). Both open off a short branch of the hall, beside the **shared bath** (with a bath tub, for the children and guests). Their **store that locks** is now in the basement, bigger.
- **The reading corner:** where the store was, the hall opens into a corner with low bookshelves and a reading chair, outside the kids' room.
  - **The brother** (right): his **bedroom**, through a short **entry** with his own **bath**. His wardrobe is built in along the bedroom's back wall.
- **The two offices (at the back, on the garden, under the back vault).** They sit side by side at the end of a landing off the gallery: **the owner's** on the left, **the brother's** on the right.
  - **Closed rooms for video calls:** each has a solid door with seals, and the wall between them rises to the vault.
  - **Daylight:** each has a tall window onto the garden, with the clerestory above it. The ceilings rise from 3.5 m to 4.8 m.
  - **Furniture:** the desk stands against the side wall, so the window lights it from the side and the screen has no glare. The shelves are on the opposite wall, behind you on a call.
  - **Below:** they sit over the kitchen, away from the bedrooms.
- **The landing** in front of the offices looks into the living room over the same guard. A linen cupboard is at its end, with the kitchen hood's duct rising at its back and the **laundry chute** to the basement laundry beside it.
- **Light in the middle:** the two baths have skylights in the valley roof. The gallery and the landing take their light from the living room's clerestory.
- **While the owner's family is away**, their things stay in the locked store in the basement and their wardrobe, which locks. The rest of the house is in use: guests can sleep in their bedroom and the kids' room.

## Rooms

- **Owner's family:** bedroom 3.40 × 4.10 m; kids' room 2.80 × 4.10 m. (Their store that locks is in the basement.)
- **Brother:** bedroom 3.16 × 4.10 m; entry 1.20 × 1.86 m; bath 1.96 × 1.86 m.
- **Offices:** owner's 2.08 × 4.10 m (8.5 m²); brother's 2.08 × 4.10 m (8.5 m²).
- **Shared bath** 2.28 × 1.86 m.
- **Gallery, hall and landing:** the gallery is 1.10 m wide along the living room, with a branch to the owner's family's rooms that opens into a 1.48 × 1.86 m reading corner, and a 1.58 m landing in front of the offices.
- **Open to below:** the living room, 5.20 × 5.80 m.

## Sketch

Facing the house from the street; numbers on the right are metres from the house front.

```
┌───────────────────────────┬────────────┬────────────┐  13.30
│ s                         │ OWNER'S    │ BROTHER'S  │
│ t   OPEN TO BELOW         │ OFFICE     │ OFFICE     │
│ a   (living room)         │ desk ▐     │ desk ▐     │
│ i                         │            │            │
│ r                         ├─────▲──────┴──▲─────────┤   9.20
│ ↓                         ┊   LANDING          linen│
│   ─ ─ gallery guard ─ ─ ─ ┊                         │   7.50
│   GALLERY · HALL                                    │
├──────────┬────────┬───────┬────────────┬────▲───────┤   6.28
│ SHARED   │ hall   reading │ BROTHER'S  │ BRO│THER'S │
│ BATH     │ ▼    ▼ corner  │ BATH       │ ENTRY      │
├──────────┴┬───────┴───────┴┬───────────┴──▼─────────┤   4.30
│ OWNER'S   │ KIDS' ROOM     │ BROTHER'S BEDROOM      │
│ BEDROOM   │                │                        │
│ (vaulted) │ (vaulted)      │ (vaulted)              │
└───────────┴────────────────┴────────────────────────┘   0.00
```

```yaml
level: 1
ffl_above_street: { value: 3.35, status: proposed }   # ground floor +0.15 plus 3.20
floor_to_floor: { value: 3.20, status: proposed }
ceiling_height: { value: 2.70, status: proposed }     # the minimum: every room here is higher, under the vaults or the valley
open_to_below: { value: { x: [0.20, 5.40], y: [7.50, 13.30] }, status: proposed }   # the double-height living room
shared_house: { value: "one shared house: every room opens off the shared gallery and hall; no locked wing, no separate entry, no wing-only AC or water shut-off", status: settled }   # the owner's decision of 2026-11-26
offices: { value: "two closed offices side by side on the garden, under the back vault: the owner's (west) and the brother's (east), each with a garden window, a solid-core door with seals, a desk beside the window and shelves; the wall between them rises to the vault", status: proposed }
lockable_store: { value: "in the basement since 2026-11-26 (floors/-1-basement.md): the owner's family's luggage, beach things, toys and the clothes they leave behind stay there while they are away; their wardrobe up here locks too", status: proposed }
reading_corner: { value: "where the upstairs store was: low bookshelves and a reading chair, open to the hall outside the kids' room", status: proposed }
house_security: { value: "ordinary security for the whole house: a smart lock on the front door (codes for the family and the cleaners), the video intercom at the gate, lockable slat screens on the street windows", status: proposed }
rooms:   # origin = interior SW corner, size = [width_x, depth_y]
  - { id: owner_bedroom, name: "Owner's bedroom (vaulted)", faces: street, origin: { value: [0.20, 0.20], status: proposed }, size: { value: [3.40, 4.10], status: proposed } }
  - { id: kids_bedroom, name: "Kids' room (the owner's children; vaulted)", faces: street, origin: { value: [3.72, 0.20], status: proposed }, size: { value: [2.80, 4.10], status: proposed } }
  - { id: brother_bedroom, name: "Brother's bedroom (vaulted, on the street)", faces: street, origin: { value: [6.64, 0.20], status: proposed }, size: { value: [3.16, 4.10], status: proposed } }
  - { id: shared_bath, name: "Shared bath (the owner's family and guests; bath tub; skylight)", origin: { value: [0.20, 4.42], status: proposed }, size: { value: [2.28, 1.86], status: proposed } }
  - { id: brother_bath, name: "Brother's bath (over the guest WC; skylight)", origin: { value: [6.52, 4.42], status: proposed }, size: { value: [1.96, 1.86], status: proposed } }
  - { id: brother_entry, name: "Brother's entry (to his bedroom and bath)", origin: { value: [8.60, 4.42], status: proposed }, size: { value: [1.20, 1.86], status: proposed } }
  - { id: hall, name: "Gallery, hall and the offices' landing", polygon: { value: "remainder of x 0.20-9.80, y 4.42-9.08", status: proposed }, label_at: [3.00, 6.95] }
  - { id: owner_office, name: "Owner's office (on the garden, vaulted)", faces: garden, origin: { value: [5.52, 9.20], status: proposed }, size: { value: [2.08, 4.10], status: proposed } }
  - { id: brother_office, name: "Brother's office (on the garden, vaulted)", faces: garden, origin: { value: [7.72, 9.20], status: proposed }, size: { value: [2.08, 4.10], status: proposed } }
built_ins: { value: [{ id: linen, box: [9.20, 7.62, 9.80, 9.08], opens: west }], status: proposed }   # linen cupboard at the end of the landing; the kitchen hood's duct rises at its back
laundry_chute: { value: "a hatch in the linen cupboard into a 0.40 m chute down the back of the kitchen's tall units to the basement laundry", status: proposed }
drains_through_ceiling_below: { value: [shared_bath], status: proposed }   # a boxed drop down the west party wall into a corner of the dining room's ceiling, with an access panel
gallery_guard: { value: { along: "the gallery over the living room (x 1.40-5.40) and the end of the offices' landing (y 7.50-9.08)", height: 1.10, style: "solid, kid-safe, wood top rail" }, status: proposed }   # as Morabeza's gallery
skylights: { value: { rooms: [shared_bath, brother_bath], size: [0.80, 0.80] }, status: proposed }   # in the valley roof; they open for air
roof_hatch: { value: "lockable hatch with a folding ladder in the gallery ceiling at its east end, into the valley", status: proposed }
doors:   # wall = side of the named room; offset from that wall's west/south end (README)
  defaults: { height: 2.40, width: 0.90, style: "flush, hidden frame, wall colour", status: proposed }
  list:
    - { room: owner_bedroom, wall: north, offset: 2.50, type: hinged, swing: in, to: hall, status: proposed }
    - { room: kids_bedroom, wall: north, offset: 0.10, type: hinged, swing: in, to: hall, status: proposed }
    - { room: shared_bath, wall: east, offset: 0.70, width: 0.80, type: pocket, to: hall, status: proposed }
    - { room: brother_entry, wall: north, offset: 0.15, type: hinged, swing: in, to: hall, status: proposed }
    - { room: brother_bedroom, wall: north, offset: 2.06, type: hinged, swing: in, to: brother_entry, status: proposed }
    - { room: brother_bath, wall: east, offset: 0.20, width: 0.80, type: pocket, to: brother_entry, status: proposed }
    - { room: owner_office, wall: south, offset: 1.08, type: hinged, swing: in, to: hall, note: "solid core with seals, for video calls", status: proposed }
    - { room: brother_office, wall: south, offset: 0.10, type: hinged, swing: in, to: hall, note: "solid core with seals, for video calls", status: proposed }
windows:
  street: { value: "full-height sliders with a kid-safe French guard at 1.30 m, behind lockable teak-tone slat screens", status: proposed }
  list:
    - { room: owner_bedroom, wall: south, offset: 0.60, width: 2.20, height: 2.40, sill: 0.00, type: slider, guard: french_1.30, screen: composite_slats, status: proposed }
    - { room: kids_bedroom, wall: south, offset: 0.50, width: 1.80, height: 1.50, sill: 0.90, type: window, screen: composite_slats, note: "sill at 0.90 m in the children's room", status: proposed }
    - { room: brother_bedroom, wall: south, offset: 0.58, width: 2.00, height: 2.40, sill: 0.00, type: slider, guard: french_1.30, screen: composite_slats, status: proposed }
    - { room: owner_office, wall: north, offset: 0.34, width: 1.40, height: 2.40, sill: 0.00, type: slider, guard: french_1.30, to: rear_deck, note: "over the deck; the clerestory runs above it", status: proposed }
    - { room: brother_office, wall: north, offset: 0.34, width: 1.40, height: 2.40, sill: 0.00, type: slider, guard: french_1.30, to: rear_deck, note: "over the deck; the clerestory runs above it", status: proposed }
  mechanical_extract: { value: [shared_bath, brother_bath], status: proposed }
cooling:
  ceiling_fans: { value: [owner_bedroom, kids_bedroom, brother_bedroom, owner_office, brother_office], status: proposed }
  split_ac: { value: [owner_bedroom, kids_bedroom, brother_bedroom, owner_office, brother_office], outdoor_units: valley_roof, note: "each indoor unit is switched on its own, so empty rooms stay off", status: proposed }
stairs:
  - id: main_stair
    arrives: { value: "gallery at y 7.50, x 0.20-1.40", status: proposed }
```
