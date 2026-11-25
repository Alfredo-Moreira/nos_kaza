# Staging: Design 3 (Kintal)

Illustrative furniture and cars, to help the family picture the spaces. **None of this is a decision.** The spec in `00-overview.md` and `floors/` decides the house; this file only places example items inside it. Items use house coordinates (`docs/designs/README.md`): `box` is `[x0, y0, x1, y1]`, and `facing` is the side the item's front points to.

Furnished room by room on 2026-11-24:
- **Main floor:** the parents' accessible suite (king bed, curbless shower, two basins), a sofa group facing the garden with a low freestanding TV unit by the glass, a bench and table in the kintal, the pantry, and the utility room with the washer, the pump and the greywater tank.
- **Upper floor:** the owner's wing as a compact hotel-like suite; the brother's suite and office; the flex room as a guest room for now; the reading nook by the kintal window.
- **Roof terrace:** a long table for 10 and sofas under the canopy, the portable grill beside the counter, the entertainment room with its projector wall and sofa bed, and the battery room.

Edit freely.

```yaml
staging:
  "0":
    - { room: living, type: console, box: [2.00, 4.50, 3.40, 4.85], facing: north, note: "shoe bench by the front door, under the gallery" }
    - { room: living, type: rug, box: [1.80, 7.40, 5.00, 10.20], facing: north }
    - { room: living, type: sofa, box: [2.00, 7.60, 4.40, 8.50], facing: north, size: "3-seat", note: "facing the garden" }
    - { room: living, type: coffee_table, box: [2.80, 8.90, 3.60, 9.70], facing: north }
    - { room: living, type: armchair, box: [4.80, 8.00, 5.60, 8.80], facing: west }
    - { room: living, type: armchair, box: [4.80, 9.20, 5.60, 10.00], facing: west }
    - { room: living, type: tv_unit, box: [2.20, 10.40, 4.20, 10.85], facing: south, note: "freestanding low unit by the garden glass" }
    - { room: living, type: plant, box: [6.20, 10.50, 6.60, 10.90], facing: south }
    - { room: kitchen, type: fridge, box: [10.55, 2.52, 11.20, 3.22], facing: west }
    - { room: kitchen, type: sink, box: [9.40, 6.20, 10.20, 6.80], facing: south, note: "under the kintal window (spec)" }
    - { room: kitchen, type: cooktop, box: [10.30, 6.20, 10.90, 6.80], facing: south, hood: true, note: "hood ducted up to the roof (spec)" }
    - { room: kitchen, type: stool, box: [8.00, 3.50, 8.40, 3.90], facing: north }
    - { room: kitchen, type: stool, box: [8.60, 3.50, 9.00, 3.90], facing: north }
    - { room: kitchen, type: stool, box: [9.20, 3.50, 9.60, 3.90], facing: north }
    - { room: pantry, type: shelving, box: [7.00, 0.20, 8.80, 0.65], facing: north }
    - { room: pantry, type: shelving, box: [7.00, 0.70, 7.45, 1.80], facing: east }
    - { room: pantry, type: fridge, box: [8.20, 0.75, 8.80, 1.45], facing: west, note: "second fridge / freezer" }
    - { room: utility, type: washer_dryer, box: [10.60, 0.20, 11.20, 0.80], facing: west, note: "stacked" }
    - { room: utility, type: utility_counter, box: [10.62, 0.85, 11.20, 1.85], facing: west, sink: true }
    - { room: utility, type: pump, box: [8.92, 0.20, 9.32, 0.60], facing: north, note: "transfer pump over the cistern hatch" }
    - { room: utility, type: tank, box: [8.92, 0.75, 9.62, 1.45], facing: east, note: "300 L greywater surge tank + filter" }
    - { room: courtyard, type: outdoor_sofa, box: [7.10, 8.40, 7.90, 10.20], facing: east, note: "bench under the bananas" }
    - { room: courtyard, type: outdoor_table, box: [8.20, 9.00, 8.90, 9.70], facing: west, seats: 2 }
    - { room: courtyard, type: plant, box: [7.20, 7.20, 7.60, 7.60], facing: north }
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
    - { room: main_bedroom, type: plant, box: [11.50, 8.10, 11.90, 8.50], facing: east }
  "0_outdoor":
    - { room: carport, type: car, box: [0.95, -1.20, 2.95, 3.80], facing: north, z: -0.15, note: "car A; 0.95 m to the boundary for the driver's door" }
    - { room: carport, type: car, box: [4.10, -1.20, 6.10, 3.80], facing: north, z: -0.15, note: "car B; 1.15 m between the cars, no column" }
    - { room: rear_deck, type: outdoor_table, box: [3.00, 11.90, 4.60, 12.70], facing: south, seats: 6 }
    - { room: rear_deck, type: outdoor_sofa, box: [12.50, 12.40, 14.90, 13.20], facing: south, note: "the parents' corner of the deck" }
  "1":
    - { room: owner_bedroom, type: bed, box: [0.20, 1.40, 2.20, 3.00], facing: east, size: queen 1.60 x 2.00 }
    - { room: owner_bedroom, type: nightstand, box: [0.20, 0.90, 0.60, 1.35], facing: east }
    - { room: owner_bedroom, type: nightstand, box: [0.20, 3.05, 0.60, 3.50], facing: east }
    - { room: owner_bedroom, type: wardrobe, box: [0.80, 3.70, 2.50, 4.30], facing: south, note: "built-in to the ceiling; locks while he is away" }
    - { room: owner_bedroom, type: rug, box: [1.40, 1.20, 3.20, 3.20], facing: east }
    - { room: owner_office, type: desk, box: [6.20, 0.60, 6.80, 1.90], facing: west }
    - { room: owner_office, type: chair, box: [5.60, 1.00, 6.05, 1.45], facing: east }
    - { room: owner_office, type: bookshelf, box: [4.45, 1.95, 5.90, 2.30], facing: south }
    - { room: owner_bath, type: vanity, box: [4.50, 2.42, 5.50, 2.92], facing: north, basins: 1 }
    - { room: owner_bath, type: toilet, box: [6.10, 2.50, 6.80, 2.90], facing: west, note: "wall-hung (easy to clean)" }
    - { room: owner_bath, type: shower, box: [5.60, 3.10, 6.80, 4.30], facing: west, glass: south, note: "curbless" }
    - { room: brother_office, type: desk, box: [7.20, 2.22, 8.80, 2.82], facing: south }
    - { room: brother_office, type: chair, box: [7.80, 1.60, 8.25, 2.05], facing: north }
    - { room: brother_office, type: bookshelf, box: [10.85, 0.40, 11.20, 2.40], facing: west }
    - { room: brother_office, type: plant, box: [7.10, 0.30, 7.50, 0.70], facing: north }
    - { room: shared_bath, type: shower, box: [7.00, 2.94, 7.90, 4.38], facing: east, glass: east }
    - { room: shared_bath, type: toilet, box: [8.30, 2.94, 9.00, 3.34], facing: west }
    - { room: shared_bath, type: basin, box: [7.95, 3.93, 8.40, 4.38], facing: south }
    - { room: flex_room, type: bed, box: [12.40, 1.00, 14.40, 2.40], facing: west, size: double 1.40 x 2.00, note: "guest bed for now" }
    - { room: flex_room, type: nightstand, box: [13.95, 0.50, 14.40, 0.95], facing: west }
    - { room: flex_room, type: desk, box: [11.40, 0.60, 12.00, 1.80], facing: east }
    - { room: flex_room, type: chair, box: [12.05, 2.60, 12.50, 3.05], facing: west }
    - { room: flex_room, type: wardrobe, box: [12.80, 3.78, 14.40, 4.38], facing: south }
    - { room: storage, type: shelving, box: [15.32, 0.40, 15.92, 3.40], facing: west }
    - { room: storage, type: cupboard, box: [14.52, 0.20, 15.10, 1.40], facing: east, note: "lockable cabinet (the owner's things while he is away)" }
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
    - { room: hall, type: desk, box: [7.60, 6.20, 9.20, 6.80], facing: south, note: "homework / reading nook at the kintal window" }
    - { room: hall, type: chair, box: [8.20, 5.60, 8.65, 6.05], facing: north }
    - { room: hall, type: armchair, box: [9.80, 5.70, 10.60, 6.50], facing: west }
  "1_outdoor":
    - { room: balcony_front, type: outdoor_table, box: [1.00, -1.20, 1.70, -0.50], facing: north, seats: 2, note: "coffee on the loggia" }
  "2":
    - { room: entertainment, type: tv_unit, box: [0.20, 0.80, 0.65, 3.20], facing: east, note: "3 m projector screen on the blind west wall" }
    - { room: entertainment, type: rug, box: [1.20, 0.90, 3.80, 3.00], facing: west }
    - { room: entertainment, type: coffee_table, box: [1.80, 1.60, 2.60, 2.40], facing: west }
    - { room: entertainment, type: sofa, box: [3.00, 0.90, 3.90, 3.10], facing: west, size: "sofa bed", note: "doubles as a guest bed" }
    - { room: entertainment, type: armchair, box: [4.40, 1.00, 5.20, 1.80], facing: west }
    - { room: entertainment, type: kitchenette, box: [3.60, 3.28, 5.40, 3.88], facing: south, note: "snack bar: sink + bar fridge" }
    - { room: battery_room, type: battery_rack, box: [0.20, 4.95, 2.20, 5.50], facing: south, note: "24 h backup; only the roof slab above" }
    - { room: battery_room, type: panel, box: [3.15, 4.60, 3.40, 5.40], facing: west, note: "inverter + main electrical panel" }
    - { room: lounge_wc, type: toilet, box: [3.52, 4.90, 4.22, 5.30], facing: east }
    - { room: lounge_wc, type: basin, box: [5.00, 5.05, 5.45, 5.50], facing: south }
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
