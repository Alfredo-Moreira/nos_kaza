# Roof — the flat roof over the top floor, and the solar canopy

_Redesigned 2026-11-26 (Design 7). Every value is `proposed`._

## Description

Two surfaces carry the house's kit, and between them they shade most of the roof:

- **The solar canopy** over the roof terrace: **24 panels** (about 10.8 kWp at 450 W), flat, in three rows of eight on a teak-tone slatted frame 3.40 m above the terrace. Flat panels lose a little output but work whichever way north turns out to be, and make a clean, level line seen from the garden. They are cleaned from the terrace with the hose and the telescopic brush from the **roof tap**.
- **The flat roof over the top floor** (9.60 × 6.60 m inside a solid 1.10 m parapet), reached by the lockable hatch in the top-floor hall:
  - **12 more panels** in two tilted rows of six at the street end (about 5.4 kWp). With the canopy that makes **36**, as many as fit (the family's need). Our estimate of the peak need is about 16–20 (open question 9).
  - **The stair's roof light** (1.80 × 3.60 m) over the stair: it opens on still nights to let the warm air out (stack ventilation).
  - **Water:** two 1000 L tanks over the top-floor WC's walls, with a booster pump; the top-floor taps are only about 1 m below them.
  - **Hot water:** solar water heating, 2 collectors and a 300 L tank above them (thermosiphon), electric backup.
  - **AC:** two multi-split outdoor units: one for our bedroom, the kids' room and my office (off while we are away), one for the rest of the house. Condensate to the planters.
  - **Starlink:** one dish on a short mast.
  - A second **roof tap**, for the roof's panels.
- **Surface:** rigid insulation and a cool white reflective membrane. Rain runs through a first-flush filter to the greywater tank and the planters.

## Sketch

Facing the house from the street; distances on the right are from the house front.

```
┌──────────────────────────────────────────────────┐  12.40
│  SOLAR CANOPY over the terrace (3.40 m up)       │
│  ▭▭▭▭▭▭▭▭  row 3                                 │
│  ▭▭▭▭▭▭▭▭  row 2           24 panels             │
│  ▭▭▭▭▭▭▭▭  row 1                                 │   7.00
├──────────────────────────────────────────────────┤
│ 300 L tank   [AC] [AC]      ◦Starlink  ( ) ( )   │   6.80
│ ▭▭ ▭▭ collectors                     2 x 1000 L  │
│                                       ┌───────┐  │
│ ▭▭▭▭▭▭  row 2 (tilted)               │ STAIR │  │
│                                       │ ROOF  │  │
│ ▭▭▭▭▭▭  row 1 (tilted)  12 panels    │ LIGHT │  │
│                                       └───────┘  │   0.00
└──────────────── parapet 1.10 ────────────────────┘
```

```yaml
level: roof
name: roof
roof_level_above_street: { value: 9.55, status: proposed }   # top floor +6.55 plus 3.00
use: { value: "service: 12 panels, tanks, solar water heating, AC units, Starlink, the stair's roof light; the other 24 panels are on the terrace canopy", status: proposed }
access: { value: "lockable hatch with a folding ladder from the top-floor hall", status: proposed }
flat_parts: { value: "x 0.00-10.00 for y 0.00-7.00 (over the top floor)", status: proposed }
parapet:
  height: { value: 1.10, status: proposed }
  style: { value: "solid, rendered to match the façade; hides the tanks and AC units from the street", status: proposed }
solar:
  panels: { value: "36: 12 tilted on the flat roof, 24 flat on the terrace canopy", status: proposed }
  mounting: { value: "the canopy's panels flat (0°); the roof's on low tilted frames (about 12°)", status: proposed }
  zones: { value: [{ x: [0.40, 7.30], y: [0.40, 4.50] }], status: proposed }   # two rows of six at the street end, clear of the roof light
  flat_count: { value: 12, status: proposed }
  pergola: { value: "solar canopy over the roof terrace: the panels form its roof", status: proposed }
  pergola_zone: { value: { x: [0.30, 9.70], y: [7.02, 12.38] }, status: proposed }
  pergola_count: { value: 24, status: proposed }
  canopy_on_roof_plan: { value: true, status: proposed }   # the roof plan draws the canopy's 24 panels beside the roof's 12
  orientation: { value: null, status: open }   # needs true north; the canopy's flat panels don't depend on it
water_tanks:
  volumes_l: { value: [1000, 1000], status: proposed }
  position: { value: "over the top-floor WC's walls, at the back of the flat roof", status: proposed }
  booster_pump: { value: "a small lockable pump box beside the tanks", status: proposed }
  centers: { value: [[8.00, 6.10], [9.20, 6.10]], status: proposed }
hot_water:
  system: { value: "solar water heating: 2 collectors + 300 L tank, electric backup; thermosiphon", status: proposed }
  collectors: { value: [[0.40, 4.60, 1.40, 6.20], [1.60, 4.60, 2.60, 6.20]], status: proposed }
  tank: { value: { box: [0.50, 6.28, 2.50, 6.72], litres: 300 }, status: proposed }   # above the collectors
maintenance:
  roof_tap: { value: "one on the roof terrace and one on the flat roof, each with a hose and a telescopic brush for the panels", status: proposed }
ac_outdoor_units: { value: "two multi-split units: the owner's bedroom, kids' room and office on one (off while they are away), the rest of the house on the other; condensate to the planters", status: proposed }
ac_boxes: { value: [[3.00, 6.10, 3.90, 6.50], [4.20, 6.10, 5.10, 6.50]], status: proposed }
starlink:
  dishes: { value: 1, status: proposed }
  position: { value: "short mast on the flat roof", status: proposed }
  masts: { value: [[5.60, 5.30]], status: proposed }
  mast_height: { value: 1.50, status: proposed }
  router: { value: "top-floor hall, by the offices, with a mesh point on each floor", status: proposed }
insulation: { value: "rigid insulation + white reflective waterproof membrane (cool roof)", status: proposed }
rainwater: { value: "first-flush filter -> greywater tank + planters", status: proposed }
```
