# Staging: Design 6 (Dôs Aza)

Illustrative furniture and cars, to help the family picture the spaces. **None of this is a decision.** The spec in `00-overview.md` and `floors/` decides the house; this file only places example items inside it. Items use house coordinates (`docs/designs/README.md`): `box` is `[x0, y0, x1, y1]`, and `facing` is the side the item's front points to.

Furnished on 2026-11-26:
- **Ground floor:**
  - the sofa group in the tall part of the living room, facing the garden, with a low TV unit by the glass;
  - the table for 8 under the gallery (a spec fixture) and a sideboard on the carport wall;
  - stools at the island, the fridge and cooktop on the right-hand wall, the sink under the garden window;
  - a shoe bench in the wide foyer and shelves in the closet for coats, shoes and beach bags (2026-11-26, where the utility and battery rooms were);
  - two cars in the carport.
- **Upper floor** (re-furnished 2026-11-26 for the new plan):
  - the owner's bedroom and the kids' room (two single beds), the shared bath with its tub, and the store's shelves;
  - the brother's bedroom with a built-in wardrobe, and his bath;
  - the two offices: in each, a desk against the side wall by the window, an office chair, a tall bookshelf on the opposite wall and a plant;
  - a console on the gallery and a shared bookshelf with the printer on the offices' landing;
  - the reading corner where the store was: a low bookshelf, a reading chair and a rug (2026-11-26).
- **Basement** (furnished 2026-11-26):
  - the den: a projector screen over a low unit on the end wall, a big sofa (a sofa bed) facing it, a rug and a coffee table, clear of the stair's foot;
  - the gym: exercise mats and a weights rack;
  - the laundry: washer and dryer, a sink and ironing counter, and the basket under the chute;
  - shelves in the store that locks and the house store;
  - the pumps and the greywater tank in the pump room; the batteries on their plinth and the main panel in the battery room.
- **Garden:** a table for 6 across the west end of the deck, a sofa under the kitchen window facing the trees, and the grill at the deck's edge by the kitchen door (moved 2026-11-26 so the chairs stay clear of the glass and the pergola posts).

Edit freely.

```yaml
staging:
  "-1":
    - { room: entertainment, type: tv_unit, box: [2.20, 12.85, 4.60, 13.30], facing: south, note: "projector screen above a low unit on the end wall" }
    - { room: entertainment, type: sofa, box: [2.00, 9.60, 4.80, 10.50], facing: north, size: "4-seat sofa bed", note: "for films, and a spare bed when both families are home" }
    - { room: entertainment, type: rug, box: [2.00, 10.60, 4.80, 12.40], facing: north, note: "the children's play rug" }
    - { room: entertainment, type: coffee_table, box: [3.00, 11.00, 3.80, 11.60], facing: north }
    - { room: entertainment, type: plant, box: [4.85, 12.80, 5.25, 13.20], facing: south }
    - { room: flex_room, type: rug, box: [7.00, 11.20, 9.20, 12.90], facing: north, note: "exercise mats" }
    - { room: flex_room, type: shelving, box: [9.35, 10.60, 9.80, 12.80], facing: west, note: "weights rack" }
    - { room: laundry, type: washer_dryer, box: [9.20, 9.10, 9.80, 9.70], facing: west, note: "washer" }
    - { room: laundry, type: washer_dryer, box: [9.20, 9.70, 9.80, 10.30], facing: west, note: "heat-pump dryer" }
    - { room: laundry, type: utility_counter, box: [7.32, 9.70, 9.10, 10.30], facing: south, note: "sink and ironing counter" }
    - { room: laundry, type: cupboard, box: [9.30, 7.50, 9.80, 8.20], facing: west, note: "the basket under the chute from the linen cupboard" }
    - { room: storage, type: shelving, box: [0.20, 4.50, 0.65, 7.38], facing: east, note: "suitcases, beach things, toys" }
    - { room: storage, type: shelving, box: [0.70, 4.50, 2.60, 4.95], facing: north, note: "clothes left behind, in boxes" }
    - { room: store, type: shelving, box: [2.72, 4.50, 5.40, 4.95], facing: north, note: "pantry overflow, drinks" }
    - { room: store, type: shelving, box: [4.95, 5.10, 5.40, 6.40], facing: west, note: "tools, beach chairs" }
    - { room: pump_room, type: pump, box: [5.52, 4.50, 5.92, 4.90], facing: north, note: "cistern pump + booster; the tank is 2 m away, under the carport" }
    - { room: pump_room, type: tank, box: [6.84, 4.50, 7.84, 5.40], facing: north, note: "greywater tank + filter, with its pump to the garden" }
    - { room: battery_room, type: battery_rack, box: [8.10, 4.50, 9.80, 5.00], facing: north, note: "about 15 kWh, on a 0.30 m plinth; the ground-floor hall is above (dry)" }
    - { room: battery_room, type: panel, box: [9.55, 5.40, 9.80, 6.40], facing: west, note: "inverter + main electrical panel" }
  "0":
    - { room: living_room, type: rug, box: [1.70, 8.40, 4.70, 11.40], facing: north }
    - { room: living_room, type: sofa, box: [1.70, 8.50, 4.10, 9.40], facing: north, size: "3-seat", note: "facing the garden, under the vault" }
    - { room: living_room, type: coffee_table, box: [2.40, 10.00, 3.20, 10.80], facing: north }
    - { room: living_room, type: armchair, box: [3.90, 10.00, 4.70, 10.80], facing: west }
    - { room: living_room, type: tv_unit, box: [1.90, 12.70, 3.90, 13.15], facing: south, note: "freestanding low unit by the garden glass" }
    - { room: living_room, type: plant, box: [4.20, 12.70, 4.60, 13.10], facing: south }
    - { room: dining, type: console, box: [0.60, 4.50, 2.00, 4.95], facing: north, note: "sideboard on the carport wall" }
    - { room: dining, type: plant, box: [5.70, 4.60, 6.10, 5.00], facing: west }
    - { room: kitchen, type: fridge, box: [9.20, 8.70, 9.80, 9.40], facing: west, note: "in the tall units (spec)" }
    - { room: kitchen, type: cooktop, box: [9.20, 10.40, 9.80, 11.00], facing: west, hood: true, note: "hood ducted up to the valley (spec)" }
    - { room: kitchen, type: sink, box: [8.40, 12.70, 9.20, 13.30], facing: south, note: "under the garden window (spec)" }
    - { room: kitchen, type: stool, box: [6.30, 9.50, 6.70, 9.90], facing: east, note: "at the island" }
    - { room: kitchen, type: stool, box: [6.30, 10.10, 6.70, 10.50], facing: east }
    - { room: kitchen, type: stool, box: [6.30, 10.70, 6.70, 11.10], facing: east }
    - { room: hall, type: hall_console, box: [9.35, 5.10, 9.80, 6.50], facing: west, note: "keys, post and a mirror" }
    - { room: foyer, type: console, box: [9.40, 2.20, 9.80, 3.60], facing: west, note: "shoe bench" }
    - { room: guest_wc, type: toilet, box: [6.52, 4.90, 7.22, 5.30], facing: east }
    - { room: guest_wc, type: basin, box: [7.30, 4.50, 7.75, 4.95], facing: north }
    - { room: pantry, type: shelving, box: [7.39, 6.02, 7.84, 7.38], facing: west }
    - { room: pantry, type: shelving, box: [6.52, 6.02, 7.30, 6.40], facing: north }
    - { room: store, type: shelving, box: [6.20, 0.20, 7.92, 0.60], facing: north, note: "coats, shoes, beach bags" }
    - { room: foyer, type: plant, box: [7.60, 1.62, 8.00, 2.02], facing: north, note: "beside the closet door" }
  "0_outdoor":
    - { room: carport, type: car, box: [0.80, -1.10, 2.70, 3.80], facing: north, z: -0.15, note: "car A; 0.60 m to the party wall for the driver's door" }
    - { room: carport, type: car, box: [3.60, -1.10, 5.50, 3.80], facing: north, z: -0.15, note: "car B; 0.90 m between the cars, no column" }
    - { room: rear_deck, type: outdoor_table, box: [0.85, 13.75, 1.75, 15.35], facing: east, seats: 6, note: "across the deck at its west end, clear of the living room's glass and the pergola posts" }
    - { room: rear_deck, type: outdoor_sofa, box: [7.60, 13.60, 9.80, 14.30], facing: north, note: "under the kitchen window, facing the fruit trees" }
    - { room: rear_deck, type: grill, box: [5.40, 14.85, 6.00, 15.35], facing: south, note: "at the deck's edge by the kitchen's glass doors, so the smoke goes to the garden" }
  "1":
    - { room: owner_bedroom, type: bed, box: [0.20, 1.20, 2.20, 2.80], facing: east, size: queen 1.60 x 2.00 }
    - { room: owner_bedroom, type: nightstand, box: [0.20, 0.70, 0.60, 1.15], facing: east }
    - { room: owner_bedroom, type: nightstand, box: [0.20, 2.85, 0.60, 3.30], facing: east }
    - { room: owner_bedroom, type: wardrobe, box: [0.20, 3.70, 2.50, 4.30], facing: south, note: "built in to the ceiling; it locks, for the clothes they leave behind" }
    - { room: owner_bedroom, type: rug, box: [1.40, 1.00, 3.20, 3.00], facing: east }
    - { room: kids_bedroom, type: bed, box: [3.72, 0.70, 4.62, 2.70], facing: east, size: single 0.90 x 2.00 }
    - { room: kids_bedroom, type: bed, box: [5.62, 0.70, 6.52, 2.70], facing: west, size: single 0.90 x 2.00 }
    - { room: kids_bedroom, type: nightstand, box: [4.90, 0.25, 5.35, 0.70], facing: north }
    - { room: kids_bedroom, type: wardrobe, box: [5.40, 3.70, 6.52, 4.30], facing: south }
    - { room: kids_bedroom, type: rug, box: [4.70, 1.20, 5.50, 3.00], facing: north }
    - { room: brother_bedroom, type: bed, box: [7.80, 1.10, 9.80, 2.70], facing: west, size: queen 1.60 x 2.00, note: "head against the east party wall" }
    - { room: brother_bedroom, type: nightstand, box: [9.35, 0.60, 9.80, 1.05], facing: west }
    - { room: brother_bedroom, type: nightstand, box: [9.35, 2.75, 9.80, 3.20], facing: west }
    - { room: brother_bedroom, type: wardrobe, box: [6.64, 3.70, 8.54, 4.30], facing: south, note: "built in along the back wall, to the ceiling" }
    - { room: brother_bedroom, type: armchair, box: [6.74, 0.40, 7.54, 1.20], facing: east, note: "by the street window" }
    - { room: brother_bedroom, type: rug, box: [7.00, 0.90, 8.40, 2.90], facing: west }
    - { room: shared_bath, type: bathtub, box: [0.20, 4.42, 1.90, 5.12], facing: north, note: "with a shower over it, for the children" }
    - { room: shared_bath, type: toilet, box: [0.20, 5.40, 0.90, 5.80], facing: east, note: "wall-hung (easy to clean)" }
    - { room: shared_bath, type: vanity, box: [1.00, 5.80, 1.90, 6.28], facing: south, basins: 1 }
    - { room: hall, type: bookshelf, box: [5.97, 4.50, 6.40, 6.20], facing: west, note: "the reading corner, where the store was: low shelves for the children" }
    - { room: hall, type: armchair, box: [5.00, 4.50, 5.80, 5.30], facing: north, note: "reading chair" }
    - { room: hall, type: rug, box: [4.95, 5.35, 5.90, 6.20], facing: north }
    - { room: brother_bath, type: shower, box: [6.52, 4.42, 7.42, 5.62], facing: east, glass: east, note: "curbless" }
    - { room: brother_bath, type: toilet, box: [6.52, 5.76, 7.22, 6.16], facing: east }
    - { room: brother_bath, type: vanity, box: [7.50, 5.80, 8.40, 6.28], facing: south, basins: 1 }
    - { room: hall, type: hall_console, box: [1.50, 6.40, 2.40, 6.80], facing: north, art: true, note: "a framed canvas over a console on the gallery" }
    - { room: hall, type: bookshelf, box: [5.62, 8.73, 6.50, 9.08], facing: south, note: "the offices' shared shelf and printer, on the landing" }
    - { room: owner_office, type: desk, box: [7.00, 11.60, 7.60, 13.00], facing: west, note: "beside the window: daylight from the side, no glare on the screen" }
    - { room: owner_office, type: chair, box: [6.40, 12.08, 6.85, 12.53], facing: east }
    - { room: owner_office, type: bookshelf, box: [5.52, 10.30, 5.87, 12.10], facing: east, note: "behind you on a video call" }
    - { room: owner_office, type: plant, box: [5.62, 12.75, 6.02, 13.15], facing: east }
    - { room: brother_office, type: desk, box: [9.20, 11.60, 9.80, 13.00], facing: west, note: "beside the window: daylight from the side, no glare on the screen" }
    - { room: brother_office, type: chair, box: [8.60, 12.08, 9.05, 12.53], facing: east }
    - { room: brother_office, type: bookshelf, box: [7.72, 10.30, 8.07, 12.10], facing: east, note: "behind him on a video call" }
    - { room: brother_office, type: plant, box: [7.82, 12.75, 8.22, 13.15], facing: east }
```
