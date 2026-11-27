# Staging: Design 5 (Riba ku Baxu)

Illustrative furniture and cars, to help the family picture the spaces. **None of this is a decision.** The spec in `00-overview.md` and `floors/` decides the house; this file only places example items inside it. Items use house coordinates (`docs/designs/README.md`): `box` is `[x0, y0, x1, y1]`, and `facing` is the side the item's front points to.

Furnished room by room on 2026-11-25:
- **Garage:** two cars nose-in toward the street, a cupboard per home in the storage lobby, the pumps and the greywater tank, the battery rack and the panels.
- **My brother's home:** a queen bed in his street bedroom, wardrobes in the walk-in closet, the kitchen's fridge and hob on the L (the counters and peninsula are the spec's), a sofa facing a TV on the office wall by the garden glass, bedroom 2 as a guest room for now, the deck table and a grill outside.
- **My home:** a queen bed in my room, two single beds in the kids' room, a bath for the kids in the family bathroom, wardrobes and shelves in the lock-up dressing room, a living room laid out as my brother's was before his office (the TV on the party wall), coffee for two on the balcony.
- **The two offices** (re-staged 2026-11-26, when the owner asked for them): my brother's has a desk under its window onto the deck, a desk chair and a bookshelf on the party wall; mine (where bedroom 3 was) has a desk on the party wall beside the garden glass, a desk chair, a bookshelf and a sofa bed for a guest. The deck table now runs out from the house wall, so its chairs stay on the deck; the balcony table is centred in the balcony's depth, with a chair at each end along the balcony.
- **Roof terrace:** a table for ten and sofas under the canopy, a portable grill by the counter, day beds on the sun terrace.

Edit freely.

```yaml
staging:
  "-1":
    - { room: parking_1, type: car, box: [0.80, 6.35, 2.80, 11.15], facing: south, note: "nose-in toward the street; 0.60 m to the party wall, 0.60 m to the next space" }
    - { room: parking_2, type: car, box: [4.00, 6.35, 6.00, 11.15], facing: south, note: "nose-in; 0.60 m to the ramp wall" }
    - { room: storage, type: cupboard, box: [2.90, 4.90, 3.95, 5.40], facing: south, note: "my brother's lockable cupboard" }
    - { room: storage, type: cupboard, box: [5.50, 4.90, 6.60, 5.40], facing: south, note: "my lockable cupboard" }
    - { room: pump_room, type: tank, box: [2.90, 0.20, 3.70, 1.00], facing: north, note: "500 L greywater tank + filter" }
    - { room: pump_room, type: pump, box: [3.90, 0.30, 4.50, 0.80], facing: north, note: "main pump to the roof tanks, over the cistern hatch" }
    - { room: pump_room, type: shelving, box: [4.15, 1.20, 4.60, 3.00], facing: west }
    - { room: battery_room, type: battery_rack, box: [4.72, 0.40, 5.32, 2.20], facing: east, note: "about 20 kWh; my brother's bedroom above (dry)" }
    - { room: battery_room, type: panel, box: [6.35, 0.60, 6.60, 2.00], facing: west, note: "inverter + the main panels, one per home" }
  "0":
    - { room: brother_bedroom, type: bed, box: [4.60, 1.20, 6.60, 2.80], facing: west, size: queen 1.60 x 2.00 }
    - { room: brother_bedroom, type: nightstand, box: [6.15, 0.70, 6.60, 1.15], facing: west }
    - { room: brother_bedroom, type: nightstand, box: [6.15, 2.85, 6.60, 3.30], facing: west }
    - { room: brother_bedroom, type: armchair, box: [2.95, 0.35, 3.75, 1.15], facing: east, note: "by the window" }
    - { room: brother_bedroom, type: rug, box: [3.40, 1.30, 4.50, 2.70], facing: west }
    - { room: brother_closet, type: wardrobe, box: [4.22, 5.00, 6.60, 5.60], facing: south }
    - { room: brother_bath, type: vanity, box: [0.20, 5.60, 1.10, 6.10], facing: north, basins: 1 }
    - { room: brother_bath, type: toilet, box: [1.40, 5.60, 1.80, 6.30], facing: north }
    - { room: brother_bath, type: shower, box: [0.20, 6.50, 1.60, 7.40], facing: south, glass: south }
    - { room: laundry, type: washer_dryer, box: [6.00, 5.72, 6.60, 6.32], facing: west, note: "stacked" }
    - { room: laundry, type: utility_counter, box: [6.00, 6.40, 6.60, 7.40], facing: west, note: "sink and folding counter" }
    - { room: living_kitchen, type: fridge, box: [2.10, 7.52, 2.75, 8.17], facing: north }
    - { room: living_kitchen, type: sink, box: [0.90, 7.52, 1.50, 8.10], facing: north }
    - { room: living_kitchen, type: cooktop, box: [0.20, 8.90, 0.80, 9.50], facing: east, hood: true, note: "hood ducted out the back wall (spec)" }
    - { room: living_kitchen, type: tv_unit, box: [3.02, 11.70, 3.47, 13.00], facing: east, note: "on the office wall, north of its door" }
    - { room: living_kitchen, type: rug, box: [3.80, 11.20, 5.60, 13.00], facing: west }
    - { room: living_kitchen, type: coffee_table, box: [4.30, 11.75, 5.00, 12.45], facing: west }
    - { room: living_kitchen, type: sofa, box: [5.70, 11.30, 6.60, 12.90], facing: west, note: "its back to bedroom 2" }
    - { room: living_kitchen, type: plant, box: [6.20, 10.80, 6.60, 11.20], facing: west }
    - { room: brother_office, type: desk, box: [0.75, 12.70, 2.35, 13.30], facing: south, note: "under the window" }
    - { room: brother_office, type: chair, box: [1.33, 12.10, 1.78, 12.55], facing: north }
    - { room: brother_office, type: bookshelf, box: [0.20, 10.70, 0.55, 12.30], facing: east, note: "on the party wall" }
    - { room: brother_office, type: plant, box: [2.45, 12.85, 2.85, 13.25], facing: west }
    - { room: bath_2, type: shower, box: [8.80, 7.40, 9.80, 8.40], facing: west, glass: west }
    - { room: bath_2, type: toilet, box: [9.20, 8.60, 9.60, 9.30], facing: south }
    - { room: bath_2, type: vanity, box: [7.80, 8.80, 8.80, 9.30], facing: south, basins: 1 }
    - { room: bedroom_2, type: bed, box: [7.80, 10.90, 9.80, 12.30], facing: west, size: double 1.40 x 2.00, note: "guest bed now; a child's bed later" }
    - { room: bedroom_2, type: nightstand, box: [9.35, 12.35, 9.80, 12.80], facing: west }
    - { room: bedroom_2, type: wardrobe, box: [6.80, 11.20, 7.40, 13.00], facing: east }
  "0_outdoor":
    - { room: rear_deck, type: outdoor_table, box: [1.15, 13.70, 1.95, 15.30], facing: east, seats: 6, note: "runs out from the house wall, so its chairs stay on the deck" }
    - { room: rear_deck, type: outdoor_sofa, box: [3.60, 14.60, 6.00, 15.40], facing: south }
    - { room: rear_deck, type: grill, box: [6.15, 14.55, 6.75, 15.15], facing: west, note: "portable, clear of the living-room glass" }
  "1":
    - { room: kids_bedroom, type: bed, box: [4.08, 0.50, 6.08, 1.40], facing: west, size: single 0.90 x 2.00 }
    - { room: kids_bedroom, type: bed, box: [4.08, 2.20, 6.08, 3.10], facing: west, size: single 0.90 x 2.00 }
    - { room: kids_bedroom, type: nightstand, box: [5.63, 1.55, 6.08, 2.05], facing: west }
    - { room: kids_bedroom, type: wardrobe, box: [2.90, 0.80, 3.50, 3.00], facing: east }
    - { room: kids_bedroom, type: rug, box: [3.60, 1.50, 4.00, 2.10], facing: west }
    - { room: owner_bedroom, type: bed, box: [7.80, 1.20, 9.80, 2.80], facing: west, size: queen 1.60 x 2.00 }
    - { room: owner_bedroom, type: nightstand, box: [9.35, 0.70, 9.80, 1.15], facing: west }
    - { room: owner_bedroom, type: nightstand, box: [9.35, 2.85, 9.80, 3.30], facing: west }
    - { room: owner_bedroom, type: console, box: [6.20, 1.20, 6.65, 2.60], facing: east, note: "dresser" }
    - { room: owner_bedroom, type: armchair, box: [6.35, 0.30, 7.15, 1.05], facing: east }
    - { room: owner_closet, type: wardrobe, box: [6.60, 6.80, 9.80, 7.40], facing: south }
    - { room: owner_closet, type: shelving, box: [9.35, 5.44, 9.80, 6.70], facing: west, note: "suitcases and beach things, locked while we're away" }
    - { room: owner_bath, type: vanity, box: [4.22, 5.50, 4.72, 6.40], facing: east, basins: 1 }
    - { room: owner_bath, type: shower, box: [4.22, 6.50, 5.60, 7.40], facing: south, glass: south }
    - { room: owner_bath, type: toilet, box: [6.00, 6.70, 6.40, 7.40], facing: south }
    - { room: shared_bath, type: bathtub, box: [0.20, 6.65, 1.90, 7.40], facing: south, note: "for the kids" }
    - { room: shared_bath, type: vanity, box: [0.20, 5.60, 1.10, 6.10], facing: north, basins: 1 }
    - { room: shared_bath, type: toilet, box: [1.40, 5.60, 1.80, 6.30], facing: north }
    - { room: laundry, type: washer_dryer, box: [9.20, 7.52, 9.80, 8.12], facing: west, note: "stacked" }
    - { room: laundry, type: utility_counter, box: [9.20, 8.20, 9.80, 9.30], facing: west }
    - { room: living_kitchen, type: fridge, box: [2.10, 7.52, 2.75, 8.17], facing: north }
    - { room: living_kitchen, type: sink, box: [0.90, 7.52, 1.50, 8.10], facing: north }
    - { room: living_kitchen, type: cooktop, box: [0.20, 8.90, 0.80, 9.50], facing: east, hood: true, note: "hood ducted out the back wall (spec)" }
    - { room: living_kitchen, type: tv_unit, box: [0.20, 11.00, 0.65, 12.80], facing: east }
    - { room: living_kitchen, type: rug, box: [1.20, 11.10, 3.10, 12.90], facing: east }
    - { room: living_kitchen, type: coffee_table, box: [1.70, 11.60, 2.50, 12.40], facing: east }
    - { room: living_kitchen, type: sofa, box: [3.30, 10.90, 4.20, 13.00], facing: west }
    - { room: living_kitchen, type: armchair, box: [4.90, 11.40, 5.70, 12.20], facing: west }
    - { room: owner_office, type: desk, box: [9.20, 11.30, 9.80, 12.90], facing: west, note: "on the party wall, lit from the side by the garden glass" }
    - { room: owner_office, type: chair, box: [8.60, 11.88, 9.05, 12.33], facing: east }
    - { room: owner_office, type: bookshelf, box: [7.95, 9.42, 9.75, 9.77], facing: north }
    - { room: owner_office, type: sofa, box: [6.80, 10.90, 7.70, 12.90], facing: east, note: "a sofa bed for a guest" }
  "1_outdoor":
    - { room: balcony_front, type: outdoor_table, box: [7.60, -0.84, 8.20, -0.24], facing: east, seats: 2, note: "coffee on the balcony, outside my bedroom; centred in the balcony's clear depth (house wall to the guard's inner face at -1.08); a chair at each end, along the balcony, clear of the planters" }
  "2":
    - { room: bbq_lounge, type: outdoor_table, box: [2.00, 7.20, 5.00, 8.20], facing: south, seats: 10 }
    - { room: bbq_lounge, type: outdoor_sofa, box: [1.40, 10.20, 3.80, 11.00], facing: south }
    - { room: bbq_lounge, type: outdoor_sofa, box: [4.60, 10.20, 7.00, 11.00], facing: south }
    - { room: bbq_lounge, type: grill, box: [8.50, 9.30, 9.10, 9.90], facing: east, note: "portable, beside the counter" }
    - { room: roof_terrace, type: outdoor_sofa, box: [4.00, 2.60, 6.40, 3.40], facing: south, note: "day bed" }
    - { room: roof_terrace, type: outdoor_table, box: [7.20, 2.60, 7.90, 3.30], facing: south, seats: 2 }
    - { room: roof_terrace, type: plant, box: [9.20, 4.80, 9.60, 5.20], facing: west }
```
