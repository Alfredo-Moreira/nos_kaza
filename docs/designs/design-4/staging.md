# Staging: Design 4 (Ribera)

Illustrative furniture and cars, to help the family picture the spaces. **None of this is a decision.** The spec in `00-overview.md` and `floors/` decides the house; this file only places example items inside it. Items use house coordinates (`docs/designs/README.md`): `box` is `[x0, y0, x1, y1]`, and `facing` is the side the item's front points to.

Furnished room by room on 2026-11-25:
- **Basement:**
  - the den, with a projector wall, a sofa bed and a snack bar;
  - two offices;
  - the flex room as a gym and playroom;
  - storage, the cellar, the shower room, the pump room and the battery room.
- **Main floor** (re-staged 2026-11-25 for the new kitchen):
  - the sofa group facing the garden;
  - the kitchen's fridge and cooktop on the parents' bedroom wall, the sink and three stools at the island;
  - the dining table running north-south where the kitchen was, with the sideboard;
  - the deck table by the kitchen's door, and the parents' corner of the deck outside their bedroom.
- **Upper floor:**
  - the owner's suite with its dressing room;
  - bedroom 3 as a single room for now;
  - bedroom 4 as the guest room;
  - the brother's suite;
  - a console table with a mirror in the nook (2026-11-25: the desk is gone).
- **Roof terrace:**
  - loungers and a table in the roof garden;
  - the bar in the lounge store;
  - the long table for 10 and the sofas under the canopy.

Edit freely.

```yaml
staging:
  "-1":
    - { room: entertainment, type: tv_unit, box: [6.35, 7.60, 6.80, 10.60], facing: west, note: "3 m projector screen on the east wall" }
    - { room: entertainment, type: sofa, box: [2.60, 7.90, 3.50, 10.30], facing: east, size: "sofa bed", note: "doubles as a guest bed" }
    - { room: entertainment, type: rug, box: [3.70, 8.00, 5.80, 10.00], facing: east }
    - { room: entertainment, type: coffee_table, box: [4.30, 8.60, 5.10, 9.40], facing: east }
    - { room: entertainment, type: armchair, box: [3.70, 6.90, 4.50, 7.70], facing: east }
    - { room: entertainment, type: kitchenette, box: [2.40, 4.50, 4.40, 5.10], facing: north, note: "snack bar: sink + bar fridge" }
    - { room: entertainment, type: plant, box: [6.30, 10.65, 6.70, 11.05], facing: west }
    - { room: flex_room, type: rug, box: [8.80, 8.80, 10.80, 10.40], facing: north, note: "exercise mats / play rug" }
    - { room: flex_room, type: shelving, box: [7.00, 9.20, 7.45, 11.12], facing: east, note: "weights, toys" }
    - { room: flex_room, type: armchair, box: [7.60, 10.20, 8.40, 11.00], facing: east }
    - { room: office_1, type: desk, box: [13.60, 9.00, 14.20, 10.60], facing: west }
    - { room: office_1, type: chair, box: [13.00, 9.55, 13.45, 10.00], facing: east }
    - { room: office_1, type: bookshelf, box: [11.40, 8.80, 11.75, 10.60], facing: east }
    - { room: office_2, type: desk, box: [16.52, 9.00, 17.12, 10.60], facing: west }
    - { room: office_2, type: chair, box: [15.92, 9.55, 16.37, 10.00], facing: east }
    - { room: office_2, type: bookshelf, box: [14.32, 8.80, 14.67, 10.60], facing: east }
    - { room: office_2, type: plant, box: [16.60, 8.10, 17.00, 8.50], facing: west }
    - { room: storage, type: shelving, box: [7.00, 3.60, 7.45, 6.00], facing: east }
    - { room: storage, type: shelving, box: [7.60, 5.75, 8.90, 6.20], facing: south }
    - { room: storage, type: cupboard, box: [7.60, 3.42, 8.60, 3.90], facing: north, note: "lockable cabinet" }
    - { room: cellar, type: shelving, box: [11.40, 5.75, 14.20, 6.20], facing: south, note: "drinks" }
    - { room: basement_bath, type: shower, box: [14.32, 3.42, 15.52, 4.62], facing: east, glass: north }
    - { room: basement_bath, type: toilet, box: [16.42, 3.42, 16.82, 4.12], facing: north }
    - { room: basement_bath, type: vanity, box: [14.32, 4.80, 14.82, 5.60], facing: east, basins: 1 }
    - { room: pump_room, type: tank, box: [7.00, 0.20, 8.40, 1.10], facing: north, note: "1500 L greywater tank + filter" }
    - { room: pump_room, type: pump, box: [8.80, 0.20, 9.20, 0.60], facing: north, note: "main pump + booster over the cistern hatch" }
    - { room: pump_room, type: shelving, box: [10.75, 0.20, 11.20, 1.80], facing: west }
    - { room: store, type: shelving, box: [11.40, 0.20, 11.85, 2.20], facing: east }
    - { room: battery_room, type: battery_rack, box: [13.20, 0.20, 15.20, 0.75], facing: north, note: "24 h backup; a dry room above" }
    - { room: battery_room, type: panel, box: [15.67, 0.80, 15.92, 2.40], facing: west, note: "inverter + main electrical panel" }
  "0":
    - { room: living_room, type: console, box: [2.00, 4.50, 3.40, 4.85], facing: north, note: "shoe bench by the front door, under the gallery" }
    - { room: living_room, type: rug, box: [1.60, 7.40, 4.60, 10.20], facing: north }
    - { room: living_room, type: sofa, box: [1.80, 7.60, 4.20, 8.50], facing: north, size: "3-seat", note: "facing the garden" }
    - { room: living_room, type: coffee_table, box: [2.60, 8.90, 3.40, 9.70], facing: north }
    - { room: living_room, type: armchair, box: [4.30, 7.60, 5.10, 8.40], facing: west }
    - { room: living_room, type: tv_unit, box: [2.00, 10.40, 4.00, 10.85], facing: south, note: "freestanding low unit by the garden glass" }
    - { room: living_room, type: plant, box: [4.40, 10.50, 4.80, 10.90], facing: south }
    - { room: living_room, type: armchair, box: [4.80, 9.00, 5.60, 9.80], facing: west }
    - { room: kitchen, type: fridge, box: [10.60, 7.00, 11.20, 7.70], facing: west, note: "in the tall units (spec)" }
    - { room: kitchen, type: cooktop, box: [10.60, 9.60, 11.20, 10.20], facing: west, hood: true, note: "hood ducted up through the flat roof (spec)" }
    - { room: kitchen, type: sink, box: [8.50, 8.80, 9.30, 9.40], facing: west, note: "in the island (spec)" }
    - { room: kitchen, type: stool, box: [7.85, 8.30, 8.25, 8.70], facing: east, note: "at the island" }
    - { room: kitchen, type: stool, box: [7.85, 8.90, 8.25, 9.30], facing: east }
    - { room: kitchen, type: stool, box: [7.85, 9.50, 8.25, 9.90], facing: east }
    - { room: dining, type: plant, box: [10.70, 6.30, 11.10, 6.70], facing: west }
    - { room: guest_wc, type: toilet, box: [11.45, 0.20, 11.85, 0.90], facing: north }
    - { room: guest_wc, type: basin, box: [12.15, 0.30, 12.60, 0.75], facing: west }
    - { room: office, type: desk, box: [15.32, 0.60, 15.92, 2.00], facing: west }
    - { room: office, type: chair, box: [14.70, 1.05, 15.15, 1.50], facing: east }
    - { room: office, type: bookshelf, box: [12.72, 0.30, 13.07, 1.90], facing: east }
    - { room: office, type: armchair, box: [13.90, 2.30, 14.70, 3.10], facing: south, note: "reading chair (hobby room)" }
    - { room: main_closet, type: wardrobe, box: [12.72, 3.42, 13.32, 6.85], facing: east, note: "walk-in closet" }
    - { room: main_closet, type: console, box: [13.95, 3.60, 14.48, 5.60], facing: west, note: "drawers and a bench" }
    - { room: main_bath, type: shower, box: [15.62, 3.66, 17.12, 5.16], facing: north, glass: west, note: "curbless walk-in (accessible)" }
    - { room: main_bath, type: vanity, box: [16.57, 5.30, 17.12, 6.85], facing: west, basins: 2 }
    - { room: main_bath, type: toilet, box: [14.60, 4.20, 15.30, 4.60], facing: east }
    - { room: main_bedroom, type: bed, box: [15.12, 8.62, 17.12, 10.42], facing: west, size: king 1.80 x 2.00 }
    - { room: main_bedroom, type: nightstand, box: [16.67, 8.12, 17.12, 8.57], facing: west }
    - { room: main_bedroom, type: nightstand, box: [16.67, 10.47, 17.12, 10.92], facing: west }
    - { room: main_bedroom, type: rug, box: [13.20, 8.40, 15.40, 10.60], facing: west }
    - { room: main_bedroom, type: armchair, box: [12.00, 10.20, 12.80, 11.00], facing: east }
  "0_outdoor":
    - { room: carport, type: car, box: [0.95, -1.20, 2.95, 3.80], facing: north, z: -0.15, note: "car A; 0.95 m to the boundary for the driver's door" }
    - { room: carport, type: car, box: [4.10, -1.20, 6.10, 3.80], facing: north, z: -0.15, note: "car B; 1.15 m between the cars, no column" }
    - { room: rear_deck, type: outdoor_table, box: [3.00, 11.90, 4.60, 12.70], facing: south, seats: 6 }
    - { room: rear_deck, type: outdoor_table, box: [9.90, 11.70, 10.70, 12.50], facing: south, seats: 2, note: "beside the kitchen's glass doors" }
    - { room: rear_deck, type: outdoor_sofa, box: [12.50, 12.40, 14.90, 13.20], facing: south, note: "the parents' corner of the deck, outside their bedroom" }
  "1":
    - { room: owner_bedroom, type: bed, box: [0.20, 1.40, 2.20, 3.00], facing: east, size: queen 1.60 x 2.00 }
    - { room: owner_bedroom, type: nightstand, box: [0.20, 0.90, 0.60, 1.35], facing: east }
    - { room: owner_bedroom, type: nightstand, box: [0.20, 3.05, 0.60, 3.50], facing: east }
    - { room: owner_bedroom, type: rug, box: [1.40, 1.20, 3.20, 3.20], facing: east }
    - { room: owner_closet, type: wardrobe, box: [6.25, 0.20, 6.80, 2.30], facing: west, note: "built-in to the ceiling; locks while he is away" }
    - { room: owner_closet, type: wardrobe, box: [4.52, 1.75, 6.15, 2.30], facing: south }
    - { room: owner_closet, type: console, box: [4.55, 0.30, 5.60, 0.70], facing: north, note: "small desk by the window" }
    - { room: owner_bath, type: vanity, box: [4.50, 2.42, 5.50, 2.92], facing: north, basins: 1 }
    - { room: owner_bath, type: toilet, box: [6.10, 2.50, 6.80, 2.90], facing: west, note: "wall-hung (easy to clean)" }
    - { room: owner_bath, type: shower, box: [5.60, 3.10, 6.80, 4.30], facing: west, glass: south, note: "curbless" }
    - { room: bedroom_3, type: bed, box: [7.00, 0.75, 9.00, 2.15], facing: east, size: double 1.40 x 2.00 }
    - { room: bedroom_3, type: nightstand, box: [7.00, 0.25, 7.45, 0.70], facing: east }
    - { room: bedroom_3, type: wardrobe, box: [10.60, 0.20, 11.20, 1.80], facing: west }
    - { room: shared_bath, type: shower, box: [7.00, 2.94, 7.90, 4.38], facing: east, glass: east }
    - { room: shared_bath, type: toilet, box: [8.30, 2.94, 9.00, 3.34], facing: west }
    - { room: shared_bath, type: vanity, box: [9.10, 2.94, 10.12, 3.44], facing: north, basins: 2 }
    - { room: bedroom_4, type: bed, box: [12.40, 1.00, 14.40, 2.40], facing: west, size: double 1.40 x 2.00, note: "guest room" }
    - { room: bedroom_4, type: nightstand, box: [13.95, 0.50, 14.40, 0.95], facing: west }
    - { room: bedroom_4, type: desk, box: [11.40, 0.60, 12.00, 1.80], facing: east }
    - { room: bedroom_4, type: chair, box: [12.05, 2.60, 12.50, 3.05], facing: west }
    - { room: bedroom_4, type: wardrobe, box: [12.80, 3.78, 14.40, 4.38], facing: south }
    - { room: storage, type: shelving, box: [15.32, 0.40, 15.92, 3.40], facing: west }
    - { room: storage, type: cupboard, box: [14.52, 0.20, 15.10, 1.40], facing: east, note: "lockable cabinet (the owner's things while he is away)" }
    - { room: storage, type: cupboard, box: [14.52, 1.50, 15.10, 2.90], facing: east, note: "linen" }
    - { room: brother_closet, type: wardrobe, box: [13.42, 5.82, 14.02, 7.88], facing: west }
    - { room: brother_closet, type: wardrobe, box: [12.52, 7.38, 13.42, 7.88], facing: south }
    - { room: brother_bath, type: shower, box: [14.92, 5.82, 15.92, 7.02], facing: north, glass: west }
    - { room: brother_bath, type: vanity, box: [14.14, 5.82, 14.84, 6.32], facing: north, basins: 1 }
    - { room: brother_bath, type: toilet, box: [15.22, 7.20, 15.92, 7.60], facing: west }
    - { room: brother_bedroom, type: bed, box: [13.92, 8.90, 15.92, 10.50], facing: west, size: queen 1.60 x 2.00 }
    - { room: brother_bedroom, type: nightstand, box: [15.47, 8.40, 15.92, 8.85], facing: west }
    - { room: brother_bedroom, type: nightstand, box: [15.47, 10.55, 15.92, 11.00], facing: west }
    - { room: brother_bedroom, type: tv_unit, box: [11.40, 8.80, 11.85, 10.60], facing: east }
    - { room: brother_bedroom, type: armchair, box: [12.20, 10.20, 13.00, 11.00], facing: south }
    - { room: brother_bedroom, type: rug, box: [12.40, 8.80, 14.20, 10.60], facing: west }
    - { room: hall, type: hall_console, box: [7.20, 6.38, 8.80, 6.80], facing: south, note: "long console table with a mirror above it (art: true swaps the mirror for a framed canvas)" }
    - { room: hall, type: plant, box: [10.75, 6.35, 11.15, 6.75], facing: south, note: "by the window onto the kintal" }
  "1_outdoor":
    - { room: balcony_front, type: outdoor_table, box: [1.60, -1.20, 2.30, -0.50], facing: east, seats: 2, note: "coffee on the loggia; a chair each side, along the loggia" }
  "2":
    - { room: roof_garden, type: outdoor_sofa, box: [1.80, 0.20, 3.20, 0.80], facing: north, note: "sun loungers" }
    - { room: roof_garden, type: outdoor_sofa, box: [3.80, 0.20, 5.20, 0.80], facing: north, note: "sun loungers" }
    - { room: roof_garden, type: outdoor_table, box: [4.40, 1.85, 5.20, 2.45], facing: north, seats: 2, note: "by the serving hatch" }
    - { room: lounge_store, type: kitchenette, box: [0.20, 4.90, 2.40, 5.50], facing: south, note: "bar: fridge, ice maker, sink" }
    - { room: lounge_store, type: shelving, box: [3.95, 3.40, 4.40, 5.50], facing: west, note: "cushions and grill tools" }
    - { room: lounge_wc, type: toilet, box: [6.10, 4.90, 6.80, 5.30], facing: west }
    - { room: lounge_wc, type: basin, box: [4.52, 4.60, 4.97, 5.05], facing: east }
    - { room: roof_terrace, type: outdoor_sofa, box: [7.40, 0.60, 9.80, 1.40], facing: north, note: "sun loungers" }
    - { room: roof_terrace, type: outdoor_table, box: [8.40, 2.60, 9.60, 3.40], facing: south, seats: 4 }
    - { room: roof_terrace, type: plant, box: [10.60, 0.40, 11.00, 0.80], facing: west }
    - { room: bbq_lounge, type: outdoor_table, box: [12.60, 3.80, 15.00, 4.80], facing: south, seats: 10, note: "long table for 10 under the canopy" }
    - { room: bbq_lounge, type: outdoor_sofa, box: [12.00, 7.40, 14.40, 8.20], facing: north, note: "facing the garden" }
    - { room: bbq_lounge, type: outdoor_sofa, box: [12.00, 8.60, 12.80, 9.40], facing: east }
    - { room: bbq_lounge, type: grill, box: [16.62, 4.60, 17.20, 5.20], facing: west, note: "portable (spec), beside the counter" }
    - { room: bbq_lounge, type: plant, box: [11.50, 0.40, 11.90, 0.80], facing: east }
    - { room: bbq_lounge, type: plant, box: [15.60, 0.40, 16.00, 0.80], facing: north }
```
