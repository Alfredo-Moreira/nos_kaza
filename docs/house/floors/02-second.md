# Floor 02 — Second (Me)

_Grilled 2026-11-23 via `/grill-house second floor`. Settled._

## Description

My apartment, used on vacations from the US. Floor level is **+7.30 m**. By default it is **locked and empty** while I'm away. It can serve as a **family guest apartment if necessary**. It is **L-shaped**: it covers the front strip of the BBQ support rooms but **not the BBQ area**, which stays open to the sky beside the rear wing. It uses the **same zoning and stacking** as the floors below: bedrooms at the front, living at the back, wet rooms above the brother's. The rear wing's **east wall faces the open BBQ area** and gets **side windows** over the pergola.

Sea view: unknown. We **don't plan around it**; we'll see on site. Living stays at the back.

Area: main part x 0.20 → 11.00 (≈ 118 m², like the brother's), plus a piece over the BBQ support rooms (x 13.74 → 17.12, y 0.20 → 5.20, ≈ 17 m²) on the other side of the stairwell.

## Rooms

The main apartment **copies the brother's floor room for room** (x 0.20 → 11.00). Every wet room is stacked above his.

- **Main bedroom** (4.00 × 3.80, front, onto the balcony) with a walk-in closet and en-suite.
- **Bedroom 2** (3.00 × 3.80, front, onto the balcony).
- **Office** at the rear left (3.20 × 2.70), with a garden view.
- **Shared bathroom** with **two doors** (a pocket door straight from **bedroom 2**, and one from the linen passage), **laundry**, and **linen passage** to the front balcony, as on the brother's floor. **No guest WC**: the shared bathroom serves guests. Its space goes to the living area.
- **Open living / dining / kitchen** at the back. The **kitchen is the same design**, stacked. **Dining for 6.** A **side window over the BBQ area** (1.30 m French guard).
- **Main door** from the stair landing into the hall.
- **Guest suite** across the landing, over the BBQ support rooms (3.38 × 5.00 ≈ 17 m²), with its **own keypad door off the landing**. Family or friends can stay there while my apartment stays locked.
  - **Bedroom** at the front: 3.38 × 3.08, with a **built-in wardrobe** (0.60 deep along the east wall). A **queen bed (1.60 × 2.00)** fits comfortably, with about 0.74 m on each side and 0.78 m at the foot. Street window.
  - **Small entry** (1.50 × 1.80) from the landing, with a **kitchenette niche**: about 0.90 m of counter with a mini fridge, coffee machine and small sink. No entry wardrobe.
  - **Bathroom** at the back: 1.76 × 1.80, shower + WC + sink, frosted window over the BBQ area. Its drain drops through a boxed corner of the BBQ storage below.

**Balconies**: a **front balcony** of 1.50 m, the same as the brother's (1.30 m vertical bronze guard, planters inside). **No rear balcony**: the rear sliders get 1.30 m French-balcony guards.

**Finishes, doors, glass, cooling**: the same as the brother's floor.

## Away mode (locked for long periods)

- **Keypad smart locks** on the apartment door and the guest suite, so codes can be issued remotely to family or a **cleaning service** (scheduled codes).
- **Motorised water shut-off valve** on the apartment supply, controlled remotely, to protect the brother's floor from leaks.
- **Air-conditioning on a remote dehumidify schedule** (a few hours a week, over Starlink), against mould and salt-air damp.
- **Lockable street-side slat screens** for security.

```yaml
level: 2
ffl_above_street: { value: 7.30, status: settled }
floor_to_floor: { value: 3.20, status: settled }
ceiling_height: { value: 2.70, status: settled }
footprint: { value: "L: x 0.20-17.12 for y 0.20-5.20; x 0.20-11.00 for y 5.32-11.12; BBQ area open to sky", status: settled }
zoning:
  same_as_first_floor: { value: true, status: settled }
  stack_wet_rooms_over_first: { value: true, status: settled }
  side_windows_over_bbq: { value: true, status: settled }
  sea_view: { value: "not planned for; check on site", status: settled }
program:
  bedrooms: { value: 2, status: settled }
  office: { value: true, status: settled }
occupancy:
  default: { value: "locked and empty while away", status: settled }
  fallback: { value: "family guest apartment if necessary", status: settled }
front_balcony: { depth: 1.50, status: settled }
rear_balcony: { value: false, status: settled }
kitchen: { value: "same as floors/01-first.md (stacked)", dining_seats: 6, status: settled }
finishes: { value: "same as floors/01-first.md", status: settled }
away_mode:
  smart_locks: { value: [apartment_door, landing_suite], remote_codes: "family, cleaning service (scheduled)", status: settled }
  water_shutoff: { value: "motorised valve on apartment supply, remote", status: settled }
  dehumidify: { value: "split AC remote dehumidify schedule over Starlink", status: settled }
  street_screens_lockable: { value: true, status: settled }
rooms:   # main apartment copies floors/01-first.md (x 0.20-11.00); wet rooms stacked
  - { id: main_bedroom, name: Main bedroom, faces: street, origin: { value: [0.20, 0.20], status: settled }, size: { value: [4.00, 3.80], status: settled } }
  - { id: main_closet, name: Main walk-in closet, origin: { value: [0.20, 4.12], status: settled }, size: { value: [2.70, 1.50], status: settled } }
  - { id: main_bath, name: Main en-suite, origin: { value: [0.20, 5.74], status: settled }, size: { value: [3.20, 2.56], status: settled } }
  - { id: bedroom_2, name: Second bedroom, faces: street, origin: { value: [4.32, 0.20], status: settled }, size: { value: [3.00, 3.80], status: settled } }
  - { id: shared_bath, name: Shared bathroom, origin: { value: [7.44, 0.20], status: settled }, size: { value: [2.14, 2.20], status: settled } }
  - { id: laundry, name: Laundry, origin: { value: [7.44, 2.52], status: settled }, size: { value: [2.14, 1.48], status: settled } }
  - { id: linen, name: Linen passage (hall -> front balcony; shared bath door; linen cupboard), origin: { value: [9.70, 0.20], status: settled }, size: { value: [1.30, 3.80], status: settled } }
  - { id: hall, name: Hall (open to living; main door from stair landing), origin: { value: [3.02, 4.12], status: settled }, size: { value: [7.98, 1.10], status: settled } }
  - { id: office, name: Office, faces: garden, origin: { value: [0.20, 8.42], status: settled }, size: { value: [3.20, 2.70], status: settled } }
  - { id: living_kitchen, name: Open living / dining / kitchen, faces: garden, polygon: { value: "remainder of x 3.02-11.00, y 5.22-11.12 (~42 m2 + hall)", status: settled } }
  - { id: suite_bedroom, name: Guest suite bedroom (built-in wardrobe, queen bed), faces: street, origin: { value: [13.74, 0.20], status: settled }, size: { value: [3.38, 3.08], status: settled }, wardrobe: { wall: east, depth: 0.60, status: settled }, bed: { size: [1.60, 2.00], status: settled } }
  - { id: suite_entry, name: Guest suite entry + kitchenette niche, origin: { value: [13.74, 3.40], status: settled }, size: { value: [1.50, 1.80], status: settled }, kitchenette: { counter: 0.90, items: [mini_fridge, coffee_machine, small_sink], status: settled } }
  - { id: suite_bath, name: Guest suite bathroom (shower, WC, sink), origin: { value: [15.36, 3.40], status: settled }, size: { value: [1.76, 1.80], status: settled }, drain: "boxed corner of BBQ storage below" }
landing_suite: { value: "guest suite with its own keypad door off the landing; usable while the apartment is locked", status: settled }
doors:
  defaults: { height: 2.40, width: 0.90, style: "flush, hidden frame, wall colour", status: settled }
  list:
    - { room: hall, wall: east, offset: 0.05, width: 1.00, type: apartment_entry, to: shared_stair, status: settled }
    - { room: main_bedroom, wall: north, offset: 2.90, type: hinged, swing: in, to: hall, status: settled }
    - { room: main_bedroom, wall: north, offset: 1.00, type: pocket, to: main_closet, status: settled }
    - { room: main_closet, wall: north, offset: 0.90, type: pocket, to: main_bath, status: settled }
    - { room: bedroom_2, wall: north, offset: 1.90, type: hinged, swing: in, to: hall, status: settled }
    - { room: bedroom_2, wall: east, offset: 0.50, type: pocket, to: shared_bath, note: "same as the brother's floor below", status: settled }
    - { room: linen, wall: north, offset: 0.00, width: 1.30, type: opening, to: hall, status: settled }
    - { room: linen, wall: west, offset: 0.60, type: pocket, to: shared_bath, status: settled }
    - { room: linen, wall: south, offset: 0.20, type: glass_door, to: front_balcony, status: settled }
    - { room: laundry, wall: north, offset: 0.55, type: hinged, swing: in, to: hall, status: settled }
    - { room: office, wall: east, offset: 0.30, type: hinged, swing: in, to: living, status: settled }
    - { room: suite_entry, wall: west, offset: 0.45, type: hinged, swing: in, to: shared_stair, lock: keypad, status: settled }
    - { room: suite_entry, wall: south, offset: 0.30, type: hinged, swing: in, to: suite_bedroom, status: settled }
    - { room: suite_entry, wall: east, offset: 0.45, type: pocket, to: suite_bath, status: settled }
windows:
  glass: { value: "laminated, solar-control coating, dark bronze frames", status: settled }
  list:
    - { room: office, wall: north, offset: 0.40, width: 2.40, height: 2.50, sill: 0.00, type: slider, guard: french_1.30, status: settled }
    - { room: living_kitchen, wall: north, at_x: 3.66, width: 4.00, height: 2.50, sill: 0.00, type: slider, guard: french_1.30, status: settled }
    - { room: living_kitchen, wall: north, at_x: 8.40, width: 1.60, height: 1.20, sill: 1.05, type: kitchen_window, status: settled }
    - { room: main_bedroom, wall: south, offset: 0.80, width: 2.40, height: 2.50, sill: 0.00, type: slider, to: front_balcony, screen: composite_slats, status: settled }
    - { room: bedroom_2, wall: south, offset: 0.60, width: 1.80, height: 2.50, sill: 0.00, type: slider, to: front_balcony, screen: composite_slats, status: settled }
    - { room: shared_bath, wall: south, offset: 0.27, width: 1.60, height: 0.60, sill: 1.60, type: frosted_strip, status: settled }
    - { room: living_kitchen, wall: east, at_y: 5.80, width: 2.00, height: 2.50, sill: 0.00, type: fixed_or_slider, guard: french_1.30, faces: bbq_area_below, status: settled }
    - { room: suite_bedroom, wall: south, offset: 0.49, width: 2.40, height: 2.50, sill: 0.00, type: slider, guard: french_1.30, screen: composite_slats, status: settled }
    - { room: suite_bath, wall: north, offset: 0.40, width: 1.00, height: 0.60, sill: 1.60, type: frosted_strip, faces: bbq_area_below, status: settled }
  mechanical_extract: { value: [laundry], status: settled }

stairs:
  - { id: shared_stair, ref: "floors/00-ground.md#shared_stair", landing_level: 7.30, continues_to: roof, status: settled }
outdoor:
  - { id: front_balcony, from: [0.20, -1.50], to: [11.00, 0.00], guard: "1.30 m vertical bronze", planters: "inside, off the guard, greywater drip", status: settled }
```
