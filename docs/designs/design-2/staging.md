# Staging: Design 2

Illustrative furniture and cars, to help the family picture the spaces. **None of this is a decision.** The spec in `00-overview.md` and `floors/` decides the house; this file only places example items inside it. Items use house coordinates (`docs/designs/README.md`): `box` is `[x0, y0, x1, y1]`, and `facing` is the side the item's front points to.

Furnished room by room on 2026-11-23 and updated 2026-11-24 for the carport, walk-in closet and back-right rooms, following the spec: the parents' accessible suite (curbless shower, double basins), the freestanding TV unit in the living room, the kitchen L and island from the spec fixtures, a tub in the shared bath for kids, and the BBQ lounge with a portable grill beside the built-in counter. Edit freely.

```yaml
staging:
  "-1":
    - { room: office_1, type: desk, box: [0.30, 0.20, 2.10, 0.80], facing: north, note: "facing the light well glass" }
    - { room: office_1, type: chair, box: [0.95, 0.95, 1.45, 1.45], facing: south }
    - { room: office_1, type: bookshelf, box: [0.20, 3.85, 1.90, 4.20], facing: south }
    - { room: office_1, type: armchair, box: [2.60, 1.60, 3.40, 2.40], facing: west }
    - { room: office_2, type: desk, box: [4.80, 0.20, 6.60, 0.80], facing: north, note: "facing the light well glass" }
    - { room: office_2, type: chair, box: [5.45, 0.95, 5.95, 1.45], facing: south }
    - { room: office_2, type: bookshelf, box: [5.30, 3.85, 7.12, 4.20], facing: south }
    - { room: office_2, type: plant, box: [6.60, 0.90, 7.00, 1.30], facing: west }
    - { room: entertainment, type: tv_unit, box: [5.90, 7.00, 6.40, 10.00], facing: west, note: "projector screen wall, 3 m (~130\")" }
    - { room: entertainment, type: sofa, box: [2.10, 7.40, 3.00, 9.60], facing: east, size: "sofa bed", note: "doubles as a guest bed" }
    - { room: entertainment, type: armchair, box: [3.40, 9.90, 4.20, 10.70], facing: south }
    - { room: entertainment, type: coffee_table, box: [3.40, 8.10, 4.20, 8.90], facing: east }
    - { room: entertainment, type: rug, box: [2.00, 7.00, 5.20, 10.20], facing: east }
    - { room: entertainment, type: kitchenette, box: [5.80, 5.54, 6.40, 6.90], facing: west, note: "snack bar: sink + bar fridge" }
    - { room: basement_wc, type: toilet, box: [7.80, 7.20, 8.50, 7.60], facing: west }
    - { room: basement_wc, type: basin, box: [6.52, 7.30, 6.97, 7.80], facing: east }
    - { room: pump_room, type: pump, box: [8.62, 6.70, 9.02, 7.30], facing: east, note: "main pump, beside the cistern hatch" }
    - { room: pump_room, type: tank, box: [10.00, 6.70, 11.10, 7.80], facing: west, note: "1500 L greywater + rain tank" }
    - { room: store, type: shelving, box: [7.24, 0.20, 9.24, 0.80], facing: north, note: "cleaning things and linen" }
    - { room: battery_room, type: battery_rack, box: [9.36, 0.20, 11.12, 0.80], facing: north, note: "24 h backup; under the main-floor office (dry)" }
    - { room: battery_room, type: panel, box: [10.87, 1.20, 11.12, 2.40], facing: west, note: "inverter + main electrical panel" }
    - { room: storage, type: shelving, box: [11.44, 10.52, 15.92, 11.12], facing: south }
    - { room: storage, type: shelving, box: [15.32, 5.60, 15.92, 10.40], facing: west }
    - { room: storage, type: cupboard, box: [12.60, 4.50, 14.20, 5.15], facing: north, note: "cool cupboard + lockable cabinet" }
    - { room: storage, type: bikes, box: [12.20, 7.00, 14.20, 8.00], facing: south, note: "bikes and beach gear" }
  "0":
    - { room: main_bedroom, type: bed, box: [0.20, 0.95, 2.20, 2.75], facing: east, size: king 1.80 x 2.00 }
    - { room: main_bedroom, type: nightstand, box: [0.20, 0.45, 0.60, 0.90], facing: east }
    - { room: main_bedroom, type: nightstand, box: [0.20, 2.80, 0.60, 3.25], facing: east }
    - { room: main_bedroom, type: rug, box: [1.40, 0.75, 3.20, 2.95], facing: east }
    - { room: main_bedroom, type: tv_unit, box: [3.75, 0.90, 4.20, 2.50], facing: west }
    - { room: main_bedroom, type: plant, box: [3.70, 0.25, 4.10, 0.65], facing: west }
    - { room: main_closet, type: wardrobe, box: [4.32, 0.20, 4.92, 2.70], facing: east, note: "walk-in closet" }
    - { room: main_closet, type: wardrobe, box: [4.92, 0.20, 6.12, 0.80], facing: north }
    - { room: main_closet, type: console, box: [5.67, 1.00, 6.12, 2.40], facing: west, note: "drawers / bench" }
    - { room: main_bath, type: shower, box: [7.44, 0.20, 8.94, 1.40], facing: south, glass: west, note: "curbless walk-in (accessible)" }
    - { room: main_bath, type: vanity, box: [8.39, 1.70, 8.94, 3.10], facing: west, basins: 2 }
    - { room: main_bath, type: toilet, box: [7.32, 3.20, 7.72, 3.90], facing: south }
    - { room: office, type: desk, box: [10.47, 0.80, 11.12, 2.20], facing: west }
    - { room: office, type: chair, box: [9.90, 1.25, 10.35, 1.70], facing: east }
    - { room: office, type: bookshelf, box: [10.40, 3.55, 11.12, 3.90], facing: south }
    - { room: foyer, type: console, box: [11.44, 7.00, 11.79, 8.40], facing: east, note: shoe bench }
    - { room: foyer, type: plant, box: [13.20, 4.60, 13.60, 5.00], facing: west }
    - { room: guest_wc, type: toilet, box: [15.22, 5.20, 15.92, 5.60], facing: west }
    - { room: guest_wc, type: basin, box: [15.47, 4.60, 15.92, 5.05], facing: west }
    - { room: laundry, type: washer_dryer, box: [15.32, 6.72, 15.92, 7.32], facing: west, note: "stacked" }
    - { room: laundry, type: utility_counter, box: [15.34, 7.40, 15.92, 8.40], facing: west, sink: true }
    - { room: laundry, type: cupboard, box: [13.80, 8.30, 14.40, 8.90], facing: east }
    - { room: pantry, type: shelving, box: [11.60, 10.52, 15.80, 11.12], facing: south }
    - { room: pantry, type: fridge, box: [15.27, 9.10, 15.92, 9.80], facing: west, note: "second fridge / freezer" }
    - { room: living_kitchen, type: fridge, box: [10.47, 7.50, 11.12, 8.20], facing: west }
    - { room: living_kitchen, type: cooktop, box: [10.52, 9.70, 11.12, 10.30], facing: west, hood: true, note: "short duct out through the back wall (spec)" }
    - { room: living_kitchen, type: sink, box: [9.00, 10.52, 9.80, 11.12], facing: south, note: "under the garden window (spec)" }
    - { room: living_kitchen, type: stool, box: [7.80, 7.80, 8.20, 8.20], facing: north }
    - { room: living_kitchen, type: stool, box: [8.40, 7.80, 8.80, 8.20], facing: north }
    - { room: living_kitchen, type: stool, box: [9.00, 7.80, 9.40, 8.20], facing: north }
    - { room: living_kitchen, type: sofa, box: [1.60, 7.20, 2.50, 9.40], facing: east, size: "3-seat", note: "back to the stair's railing" }
    - { room: living_kitchen, type: coffee_table, box: [2.90, 7.90, 3.70, 8.70], facing: east }
    - { room: living_kitchen, type: rug, box: [2.40, 6.90, 4.80, 9.70], facing: east }
    - { room: living_kitchen, type: tv_unit, box: [5.15, 7.40, 5.60, 9.20], facing: west, note: "freestanding low unit (spec), no wall" }
    - { room: living_kitchen, type: armchair, box: [3.10, 10.10, 3.90, 10.90], facing: south }
    - { room: living_kitchen, type: plant, box: [1.60, 10.50, 2.00, 10.90], facing: south }
  "0_outdoor":
    - { room: carport, type: car, box: [12.20, -1.10, 14.20, 3.90], facing: north, z: -0.15, note: "car A; 0.88 m to the house wall for the driver's door" }
    - { room: carport, type: car, box: [14.90, -1.10, 16.90, 3.90], facing: north, z: -0.15, note: "car B; the column stands between the cars at the back of the bay" }
    - { room: rear_deck, type: outdoor_sofa, box: [2.00, 12.90, 4.40, 13.70], facing: south }
    - { room: rear_deck, type: outdoor_table, box: [6.50, 12.20, 7.70, 12.90], facing: south, seats: 4 }
  "1":
    - { room: bedroom_2, type: bed, box: [0.20, 1.20, 2.20, 2.80], facing: east, size: queen 1.60 x 2.00 }
    - { room: bedroom_2, type: nightstand, box: [0.20, 0.70, 0.60, 1.15], facing: east }
    - { room: bedroom_2, type: nightstand, box: [0.20, 2.85, 0.60, 3.25], facing: east }
    - { room: bedroom_2, type: wardrobe, box: [0.20, 3.30, 2.80, 3.90], facing: south }
    - { room: bedroom_2, type: desk, box: [3.70, 1.80, 4.20, 2.90], facing: west }
    - { room: bedroom_2, type: chair, box: [3.15, 2.10, 3.60, 2.55], facing: east }
    - { room: bedroom_2, type: rug, box: [1.40, 0.90, 3.00, 3.10], facing: east }
    - { room: bedroom_2_bath, type: shower, box: [5.82, 0.20, 7.02, 1.40], facing: south, glass: west }
    - { room: bedroom_2_bath, type: toilet, box: [6.32, 1.60, 7.02, 2.00], facing: west }
    - { room: bedroom_2_bath, type: vanity, box: [4.95, 1.55, 5.95, 2.05], facing: south, basins: 1 }
    - { room: shared_bath, type: bathtub, box: [5.30, 2.17, 7.02, 2.92], facing: north, note: "for kids" }
    - { room: shared_bath, type: toilet, box: [6.32, 3.05, 7.02, 3.45], facing: west }
    - { room: shared_bath, type: vanity, box: [4.32, 2.25, 4.82, 3.25], facing: east, basins: 1 }
    - { room: bedroom_3, type: bed, box: [8.30, 1.20, 10.30, 2.60], facing: west, size: double 1.40 x 2.00 }
    - { room: bedroom_3, type: nightstand, box: [9.85, 0.70, 10.30, 1.15], facing: west }
    - { room: bedroom_3, type: wardrobe, box: [9.50, 3.30, 10.30, 3.90], facing: south, note: "beside the door; the linen cupboard takes the other corner" }
    - { room: bedroom_3, type: desk, box: [7.14, 0.60, 7.74, 1.80], facing: east }
    - { room: bedroom_3, type: chair, box: [7.85, 1.00, 8.25, 1.40], facing: west }
    - { room: bedroom_4, type: bed, box: [10.42, 1.10, 12.42, 2.50], facing: east, size: double 1.40 x 2.00 }
    - { room: bedroom_4, type: nightstand, box: [10.42, 0.60, 10.82, 1.05], facing: east }
    - { room: bedroom_4, type: wardrobe, box: [11.80, 3.30, 13.62, 3.90], facing: south }
    - { room: bedroom_4, type: plant, box: [13.10, 0.30, 13.50, 0.70], facing: west }
    - { room: main_closet, type: wardrobe, box: [10.52, 5.24, 11.12, 7.64], facing: west, note: "walk-in closet" }
    - { room: main_closet, type: wardrobe, box: [9.12, 5.24, 10.52, 5.84], facing: north }
    - { room: main_closet, type: wardrobe, box: [9.12, 7.04, 10.52, 7.64], facing: south }
    - { room: main_bath, type: vanity, box: [10.57, 7.86, 11.12, 9.26], facing: west, basins: 2 }
    - { room: main_bath, type: shower, box: [9.92, 9.82, 11.12, 11.12], facing: west, glass: south }
    - { room: main_bath, type: toilet, box: [9.22, 7.76, 9.62, 8.46], facing: north }
    - { room: main_bedroom, type: bed, box: [6.90, 7.80, 9.00, 9.60], facing: west, size: king 1.80 x 2.00 }
    - { room: main_bedroom, type: nightstand, box: [8.60, 7.35, 9.00, 7.75], facing: west }
    - { room: main_bedroom, type: nightstand, box: [8.60, 9.65, 9.00, 10.05], facing: west }
    - { room: main_bedroom, type: tv_unit, box: [5.82, 7.90, 6.27, 9.50], facing: east }
    - { room: main_bedroom, type: rug, box: [6.50, 7.50, 8.20, 9.90], facing: west }
    - { room: main_bedroom, type: plant, box: [5.85, 10.65, 6.20, 11.05], facing: east }
    - { room: bbq_lounge, type: outdoor_table, box: [13.20, 7.40, 15.60, 8.40], facing: south, seats: 8 }
    - { room: bbq_lounge, type: grill, box: [13.30, 10.72, 13.90, 11.32], facing: south, note: "portable (spec), beside the counter" }
    - { room: bbq_lounge, type: outdoor_sofa, box: [12.50, 9.40, 14.90, 10.20], facing: south }
    - { room: bbq_lounge, type: plant, box: [15.55, 9.40, 15.95, 9.80], facing: west }
```
