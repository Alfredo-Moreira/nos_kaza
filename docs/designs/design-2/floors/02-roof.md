# Roof

_First pass and details 2026-11-23. Revised 2026-11-24: solar pergola over the BBQ lounge, solar water heating, roof tap for panel cleaning._

## Description

There is no stair from inside the house. The outdoor stair rises from the BBQ lounge along the house wall and arrives through a gap in the parapet on the flat roof over the back suite.

- **Living-room roof**: a single slope **falling toward the garden**, which makes the vaulted ceiling inside: about 7.5 m high at the gallery and 5.9 m at the garden glass. Rain runs to a gutter over the deck and feeds the planters.
- **Flat roof over the street-side rooms**: 16 solar panels in low-tilt rows with 0.60 m cleaning paths, kept clear of the shared-bath skylight, and at its right end the **solar water heating**: two collectors and a 300 L hot-water tank (electric backup), gravity-fed like the cold water.
- **Solar pergola over the BBQ lounge**: 12 panels form the pergola's roof, shading the lounge; the strip over the roof stair stays open. With the front roof that is **28 panels**, meeting the 27 target whichever way north is.
- **Flat roof over the back suite**: the two 2000 L tanks over the suite's walls, a small lockable pump box for the booster pump, two multi-split AC outdoor units behind a bronze louvre screen, the Starlink mast, and the back suite's closet and bath skylights.
- **Sloped roof panels**: up to about 8 more, if it faces the sun (decided once true north is known).
- **Keeping the panels clean**: Saharan dust (*bruma seca*) settles in the dry season, so there is a **roof tap** fed from the tanks with a hose point, and every panel row is reachable along the 0.60 m paths.
- **Starlink**: one dish for now. The family may need more than one, so there is room for a second mast.
- **Edges and surface**: a solid 1.30 m parapet, a cool white reflective membrane over insulation, and roof rain through a first-flush filter to the greywater tank and the planters.

## Sketch

Revised 2026-11-24. Facing the house from the street; numbers on the right are metres from the street line.

```
┌──────────────────────┬─────────────────────┬───┬───────────────────┐  12.82  back wall
│     SLOPED ROOF      │  FLAT ROOF (suite)  │   │   SOLAR PERGOLA   │
│ over the living room │                     │   │over the BBQ lounge│
│                      │ ( ) ( )  2 x 2000 L │ r │                   │
│  falls to a gutter   │ [AC] [AC]  pump box │ o │  ▭▭▭▭ ▭▭▭▭ ▭▭▭▭   │
│    over the deck     │ Starlink · roof tap │ o │                   │
│                      │                     │ f │     12 panels     │
│  ~8 panels if sunny  │   [sky]     [sky]   │   │(stair kept clear) │
│                      │          stair top ◄│   │                   │
├──────────────────────┴────────────────────┬┴───┴─────┬─────────────┘   6.82
│   FLAT ROOF over the street-side rooms    │  SOLAR   │
│                                           │HOT WATER │
│ ▭▭▭▭▭▭▭▭▭▭▭▭▭▭▭▭  16 panels, 0.60 m paths │          │
│    (clear of the shared-bath skylight)    │ 2 panels │
│                                           │ + 300 L  │
└───────────────────────────────────────────┴──────────┘   1.50  house front
```

```yaml
level: roof
name: roof
roof_level_above_street: { value: 6.55, status: proposed }   # upper floor +3.35 plus 3.20
use: { value: "service: solar panels, Starlink, water tanks, AC outdoor units", status: settled }
access: { value: "outdoor stair from the BBQ lounge, through a gap in the parapet onto the flat roof over the back suite; none from inside", status: settled }
flat_parts: { value: "x 0.00-13.82 for y 0.00-5.32 (over the street-side rooms); x 5.70-11.32 for y 5.32-11.32 (over the back suite)", status: settled }   # ~106 m²
sloped_part:
  area: { value: { x: [0.00, 5.70], y: [5.12, 11.32] }, status: settled }   # ~35 m², over the double-height living room
  form: { value: "single slope falling toward the garden (~15°)", status: settled }
  ceiling_inside: { value: "~7.5 m at the gallery, ~5.9 m at the garden glass (above the main floor)", status: proposed }
  gutter: { value: "along the back edge over the deck; downpipe to the planters", status: settled }
  falls_to: { value: north, status: settled }   # toward the garden
  rise: { value: 1.60, status: proposed }       # high edge (gallery side) above the low edge
parapet:
  height: { value: 1.30, status: settled }
  style: { value: "solid, rendered to match the façade", status: settled }
  stair_gap: { value: "opening with a short guard where the roof stair arrives", status: settled }
solar:
  panels: { value: "28 now: 16 on the front flat roof + 12 on the BBQ lounge's solar pergola; up to 8 more on the sloped roof once north is known", status: settled }   # revised 2026-11-24
  flat_roof: { value: "16 panels in rows over the street-side rooms, clear of the shared-bath skylight; solar water heating at the right end", status: settled }
  sloped_roof: { value: "up to ~8 more if it faces the sun", status: settled }
  mounting: { value: "low tilt 10-15°, raised ~0.30 m, 0.60 m service paths", status: settled }
  zones: { value: [{ x: [0.50, 5.10], y: [0.50, 4.80] }, { x: [6.30, 11.00], y: [0.50, 4.80] }], status: proposed }   # front flat roof, either side of the shared-bath skylight
  flat_count: { value: 16, status: proposed }
  pergola: { value: "solar pergola over the BBQ lounge: panels form its roof", status: settled }
  pergola_zone: { value: { x: [12.45, 17.15], y: [5.45, 11.15] }, status: proposed }   # the strip over the roof stair stays open
  pergola_count: { value: 12, status: proposed }
  orientation: { value: null, status: open }   # needs true north
water_tanks:
  volumes_l: { value: [2000, 2000], status: settled }
  position: { value: "flat roof over the back suite, over its walls, beside the stair top", status: settled }
  booster_pump: { value: "small lockable pump box beside the tanks", status: settled }
  centers: { value: [[9.06, 7.70], [9.06, 10.36]], status: proposed }   # revised 2026-11-25: on the wall between the back suite's bedroom and its closet and bath (the first where the closet/bath wall meets it), clear of both skylights and the stair arrival
hot_water:
  system: { value: "solar water heating: 2 collectors + 300 L tank, electric backup; gravity-fed", status: settled }
  collectors: { value: [[11.25, 0.70, 12.25, 2.70], [12.30, 0.70, 13.30, 2.70]], status: proposed }
  tank: { value: { box: [11.30, 2.95, 13.25, 3.55], litres: 300 }, status: proposed }   # above the collectors (thermosiphon)
maintenance:
  roof_tap: { value: "fed from the tanks, with a hose point, for cleaning dust off the panels", status: settled }
  cleaning_paths: { value: "0.60 m between panel rows", status: settled }
ac_outdoor_units: { value: "two multi-split units (one per floor) behind a bronze louvre screen beside the tanks; condensate to the gutters", status: settled }
ac_boxes: { value: [[6.20, 8.60, 7.10, 9.00], [6.20, 9.40, 7.10, 9.80]], status: proposed }
kit_enclosure: { value: [5.95, 6.95, 11.05, 11.08], status: proposed }   # louvre screen around tanks, AC units and the Starlink mast (the bath skylight inside it; the closet skylight just outside)
starlink:
  dishes: { value: 1, status: proposed }   # may need more than one; decide after living with one
  position: { value: "short mast on the flat roof over the back suite, near the tanks; room for a second mast", status: settled }
  masts: { value: [[10.60, 9.80]], status: proposed }
  router: { value: "upstairs hall", status: settled }
skylights: { value: "back-suite closet and bath on the suite roof; shared bath on the front roof", status: settled }
insulation: { value: "rigid insulation + white reflective waterproof membrane (cool roof)", status: settled }
rainwater: { value: "first-flush filter -> greywater tank + planters, as Design 1", status: settled }
```
