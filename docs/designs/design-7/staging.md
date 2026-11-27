# Staging: Design 7 (Djuntu)

Illustrative furniture and cars, to help the family picture the spaces. **None of this is a decision.** The spec in `00-overview.md` and `floors/` decides the house; this file only places example items inside it. Items use house coordinates (`docs/designs/README.md`): `box` is `[x0, y0, x1, y1]`, and `facing` is the side the item's front points to.

Furnished room by room on 2026-11-26, for the redesigned house:
- **Ground floor:**
  - the hall with a console and a mirror;
  - the foyer where the utility and battery rooms were (a shoe bench by the garage door, a coat cupboard), the guest WC and the pantry;
  - the living room (sofa facing the TV on the party wall, an armchair, a reading corner), the kitchen (counters, island and dining table are in the spec);
  - the two cars in the garage, one behind the other; a table for 4 on the deck; a bench in the covered front court.
- **Upper floor:** our queen bed, two single beds in the kids' room, the homework nook (a desk for two and shelves, where the lockable store was), the shared bath with its tub, my brother's queen bed, bath and walk-in closet, bedroom 2 as a guest room with a desk; a table for two on the loggia, facing along it.
- **Top floor:** each office with a desk along a party wall, an office chair and a bookshelf; the laundry; the terrace store; the WC; on the roof terrace, a long table for 10 and two sofas, all at least 1.0 m back from the guards.

Edit freely.

```yaml
staging:
  "-1":
    - { room: entertainment, type: tv_unit, box: [5.40, 11.75, 7.80, 12.20], facing: south, note: "projector screen above a low unit on the end wall" }
    - { room: entertainment, type: sofa, box: [5.20, 9.30, 8.00, 10.20], facing: north, size: "4-seat sofa bed", note: "for films, and a spare bed when both families are home" }
    - { room: entertainment, type: rug, box: [5.20, 10.30, 8.00, 11.50], facing: north }
    - { room: entertainment, type: coffee_table, box: [6.20, 10.60, 7.00, 11.20], facing: north }
    - { room: entertainment, type: rug, box: [3.70, 8.30, 4.90, 11.80], facing: east, note: "the children's play corner, or an exercise mat" }
    - { room: entertainment, type: shelving, box: [9.35, 8.30, 9.80, 11.00], facing: west, note: "games, toys, weights" }
    - { room: storage, type: shelving, box: [3.60, 5.56, 4.05, 7.98], facing: east, note: "our clothes and the children's things while we are away" }
    - { room: storage, type: shelving, box: [4.10, 7.53, 5.96, 7.98], facing: south, note: "beach gear, suitcases" }
    - { room: store, type: shelving, box: [9.35, 5.56, 9.80, 7.45], facing: west, note: "pantry overflow, drinks" }
    - { room: store, type: shelving, box: [7.40, 7.53, 9.30, 7.98], facing: south, note: "garden tools, beach chairs" }
    - { room: pump_room, type: pump, box: [3.60, 2.52, 4.00, 2.92], facing: east, note: "cistern pump + booster; the tank is beside, under the garage" }
    - { room: pump_room, type: tank, box: [3.60, 4.24, 4.80, 5.44], facing: east, note: "greywater tank + filter, with its pump to the garden" }
    - { room: battery_room, type: battery_rack, box: [3.60, 0.20, 5.96, 0.70], facing: north, note: "20 kWh on a 0.30 m plinth; the foyer is above (dry)" }
    - { room: battery_room, type: panel, box: [3.60, 1.20, 3.85, 2.20], facing: east, note: "inverter + main board" }
  "0":
    - { room: foyer, type: console, box: [3.60, 2.75, 4.00, 3.82], facing: east, note: "shoe bench by the garage door" }
    - { room: foyer, type: cupboard, box: [4.20, 3.37, 5.96, 3.82], facing: south, note: "coats, bags, the beach umbrella" }
    - { room: foyer, type: plant, box: [3.70, 0.30, 4.10, 0.70], facing: north, note: "by the street window" }
    - { room: guest_wc, type: toilet, box: [3.60, 4.40, 4.30, 4.80], facing: east }
    - { room: guest_wc, type: basin, box: [4.40, 4.99, 4.85, 5.44], facing: south }
    - { room: pantry, type: shelving, box: [3.60, 5.56, 4.05, 7.86], facing: east }
    - { room: pantry, type: shelving, box: [4.10, 7.41, 5.10, 7.86], facing: south }
    - { room: kitchen, type: sink, box: [8.20, 5.56, 9.00, 6.16], facing: north }
    - { room: kitchen, type: cooktop, box: [9.20, 6.50, 9.80, 7.10], facing: west, hood: true, note: "hood ducted up to the flat roof (spec)" }
    - { room: kitchen, type: fridge, box: [9.20, 8.10, 9.80, 8.80], facing: west }
    - { room: kitchen, type: stool, box: [6.55, 8.40, 6.95, 8.80], facing: south, note: "island stools on the garden side" }
    - { room: kitchen, type: stool, box: [7.00, 8.40, 7.40, 8.80], facing: south }
    - { room: kitchen, type: stool, box: [7.45, 8.40, 7.85, 8.80], facing: south }
    - { room: living_room, type: rug, box: [1.00, 9.80, 3.00, 11.80], facing: east }
    - { room: living_room, type: sofa, box: [3.10, 9.60, 4.00, 11.80], facing: west, size: "3-seat", note: "facing the TV on the party wall; the garden to its right" }
    - { room: living_room, type: coffee_table, box: [1.80, 10.40, 2.60, 11.00], facing: west }
    - { room: living_room, type: tv_unit, box: [0.20, 10.00, 0.65, 11.60], facing: east, note: "on the west party wall" }
    - { room: living_room, type: armchair, box: [1.20, 9.10, 2.00, 9.90], facing: north, note: "reading corner behind the garage" }
    - { room: living_room, type: plant, box: [0.25, 11.70, 0.65, 12.10], facing: east }
    - { room: dining, type: plant, box: [9.38, 11.75, 9.78, 12.15], facing: west }
  "0_outdoor":
    - { room: garage, type: car, box: [0.88, -1.10, 2.72, 3.60], facing: north, z: -0.15, note: "car A, my brother's daily car, at the gate: about 0.65 m each side" }
    - { room: garage, type: car, box: [0.88, 4.00, 2.72, 8.70], facing: north, z: -0.15, note: "car B, ours, stored at the back while we are away; 0.40 m behind car A" }
    - { room: rear_deck, type: outdoor_table, box: [4.30, 12.80, 5.10, 14.00], facing: east, seats: 4, note: "chairs along the deck, clear of the pergola posts" }
    - { room: front_court, type: outdoor_sofa, box: [3.80, -0.70, 5.40, -0.05], facing: south, note: "a bench in the covered front court, for shoes and waiting" }
  "1":
    - { room: owner_bedroom, type: bed, box: [0.20, 1.20, 2.20, 2.80], facing: east, size: queen 1.60 x 2.00 }
    - { room: owner_bedroom, type: nightstand, box: [0.20, 0.70, 0.60, 1.15], facing: east }
    - { room: owner_bedroom, type: nightstand, box: [0.20, 2.85, 0.60, 3.30], facing: east }
    - { room: owner_bedroom, type: wardrobe, box: [3.16, 0.40, 3.76, 2.70], facing: west, note: "built-in to the ceiling" }
    - { room: kids_bedroom, type: bed, box: [3.88, 1.80, 4.78, 3.80], facing: south, size: "single 0.90 x 2.00" }
    - { room: kids_bedroom, type: bed, box: [6.38, 1.80, 7.28, 3.80], facing: south, size: "single 0.90 x 2.00" }
    - { room: kids_bedroom, type: rug, box: [4.98, 1.40, 6.18, 3.00], facing: south }
    - { room: kids_bedroom, type: shelving, box: [6.50, 0.20, 7.28, 0.60], facing: north, note: "toys and books" }
    - { room: owner_bath, type: shower, box: [0.20, 5.42, 1.20, 6.42], facing: south, glass: east, note: "curbless" }
    - { room: owner_bath, type: toilet, box: [0.20, 4.40, 0.90, 4.80], facing: east, note: "wall-hung" }
    - { room: owner_bath, type: vanity, box: [2.20, 4.60, 2.68, 5.40], facing: west, basins: 1 }
    - { room: hall, type: desk, box: [2.80, 5.30, 3.40, 6.90], facing: east, note: "the homework nook: a built-in desk for two, where the lockable store was" }
    - { room: hall, type: chair, box: [3.55, 5.55, 4.00, 6.00], facing: west }
    - { room: hall, type: chair, box: [3.55, 6.10, 4.00, 6.55], facing: west }
    - { room: hall, type: bookshelf, box: [3.50, 6.63, 4.62, 6.98], facing: south, note: "the children's books and games" }
    - { room: linen, type: shelving, box: [4.74, 5.26, 5.19, 7.62], facing: east }
    - { room: shared_bath, type: bathtub, box: [7.40, 8.24, 9.10, 8.94], facing: south, note: "for the children" }
    - { room: shared_bath, type: toilet, box: [9.10, 6.60, 9.80, 7.00], facing: west }
    - { room: shared_bath, type: vanity, box: [8.20, 5.56, 9.40, 6.06], facing: north, basins: 2 }
    - { room: brother_bath, type: shower, box: [0.20, 6.54, 1.40, 7.74], facing: north, glass: east, note: "curbless" }
    - { room: brother_bath, type: vanity, box: [1.60, 6.54, 2.68, 7.04], facing: north, basins: 2 }
    - { room: brother_bath, type: toilet, box: [1.98, 7.60, 2.68, 8.00], facing: west }
    - { room: brother_closet, type: wardrobe, box: [2.80, 7.10, 3.40, 8.40], facing: east }
    - { room: brother_closet, type: wardrobe, box: [4.02, 7.10, 4.62, 8.40], facing: west }
    - { room: brother_bedroom, type: bed, box: [0.20, 9.90, 2.20, 11.50], facing: east, size: queen 1.60 x 2.00 }
    - { room: brother_bedroom, type: nightstand, box: [0.20, 9.40, 0.60, 9.85], facing: east }
    - { room: brother_bedroom, type: nightstand, box: [0.20, 11.55, 0.60, 12.00], facing: east }
    - { room: brother_bedroom, type: rug, box: [2.40, 9.90, 4.40, 11.70], facing: east }
    - { room: brother_bedroom, type: armchair, box: [4.60, 10.80, 5.40, 11.60], facing: west }
    - { room: bedroom_2, type: bed, box: [7.80, 9.90, 9.80, 11.30], facing: west, size: double 1.40 x 2.00, note: "guest bed for now; a child's room later" }
    - { room: bedroom_2, type: nightstand, box: [9.35, 9.40, 9.80, 9.85], facing: west }
    - { room: bedroom_2, type: nightstand, box: [9.35, 11.35, 9.80, 11.80], facing: west }
    - { room: bedroom_2, type: wardrobe, box: [5.72, 9.96, 6.32, 10.90], facing: east }
    - { room: bedroom_2, type: desk, box: [5.72, 11.00, 6.32, 12.20], facing: east, note: "study for now" }
    - { room: bedroom_2, type: chair, box: [6.37, 11.35, 6.82, 11.80], facing: west }
  "1_outdoor":
    - { room: balcony_front, type: outdoor_table, box: [1.30, -1.00, 2.00, -0.30], facing: east, seats: 2, note: "breakfast on the loggia; centred in its depth, a chair at each end along the loggia" }
    - { room: balcony_front, type: plant, box: [6.60, -1.20, 7.00, -0.80], facing: north }
  "2":
    - { room: owner_office, type: desk, box: [0.20, 0.70, 0.80, 2.10], facing: east, note: "along the party wall: the window light falls from the side" }
    - { room: owner_office, type: chair, box: [0.85, 1.18, 1.30, 1.63], facing: west }
    - { room: owner_office, type: bookshelf, box: [3.27, 0.40, 3.62, 2.00], facing: west, note: "the video call's background" }
    - { room: owner_office, type: plant, box: [0.25, 2.55, 0.65, 2.95], facing: east }
    - { room: brother_office, type: desk, box: [6.68, 0.70, 7.28, 2.10], facing: west, note: "along the stair wall: the window light falls from the side" }
    - { room: brother_office, type: chair, box: [6.18, 1.18, 6.63, 1.63], facing: east }
    - { room: brother_office, type: bookshelf, box: [3.74, 0.40, 4.09, 2.00], facing: east, note: "the video call's background" }
    - { room: brother_office, type: plant, box: [6.80, 2.55, 7.20, 2.95], facing: west }
    - { room: laundry, type: washer_dryer, box: [0.20, 3.40, 0.80, 4.00], facing: east, note: "stacked" }
    - { room: laundry, type: utility_counter, box: [0.20, 4.10, 0.80, 5.40], facing: east, sink: true }
    - { room: laundry, type: shelving, box: [1.78, 4.40, 2.38, 6.00], facing: west, note: "baskets, ironing" }
    - { room: lounge_store, type: shelving, box: [2.50, 4.54, 5.96, 5.00], facing: north, note: "cushions, folding chairs" }
    - { room: lounge_store, type: shelving, box: [5.50, 5.00, 5.96, 6.80], facing: west, note: "grill tools, the panel brush" }
    - { room: lounge_wc, type: toilet, box: [9.10, 6.00, 9.80, 6.40], facing: west }
    - { room: lounge_wc, type: basin, box: [8.20, 6.35, 8.65, 6.80], facing: south }
  "2_outdoor":
    - { room: bbq_lounge, type: outdoor_table, box: [2.60, 9.40, 5.60, 10.40], facing: south, seats: 10, note: "long table for 10 under the canopy" }
    - { room: bbq_lounge, type: outdoor_sofa, box: [6.60, 8.90, 8.80, 9.60], facing: north, note: "1.0 m or more from the guards" }
    - { room: bbq_lounge, type: outdoor_sofa, box: [6.60, 10.60, 8.80, 11.28], facing: south, note: "1.0 m from the garden guard" }
    - { room: bbq_lounge, type: coffee_table, box: [7.30, 9.80, 8.10, 10.40], facing: south }
    - { room: bbq_lounge, type: plant, box: [1.80, 7.10, 2.20, 7.50], facing: north }
```
