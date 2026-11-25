# Roof — the pavilion's roof and the solar canopy

_Proposed 2026-11-25 (Design 4). Every value is `proposed`._

## Description

Two things sit above the roof terrace:

- **The solar canopy** over the BBQ lounge: **30 panels** (about 13.5 kWp at 450 W), laid flat in six rows of five on a teak-tone slatted frame 3.00 m above the terrace.
  - **Why flat:** flat panels lose a little output, but work whichever way north turns out to be and make a clean, level roof line.
  - **Why 30:** more than the 27 asked for, so they carry the AC through the muggy months as well as the 24 h battery backup.
  - **Cleaning:** bruma seca dust comes off with a hose and a telescopic brush from the **roof tap** in the lounge. A fixed ladder at the north-east post reaches a grating walkway between two rows.
- **The pavilion's flat roof** (over the lounge store and WC): a service roof behind a solid 1.40 m parapet, which hides the kit from the street.
  - **Water:** two 2000 L tanks about 3 m above a normal roof, which gives the upper floor's showers better pressure, with a small lockable booster pump.
  - **Hot water:** solar water heating, 2 collectors plus a 300 L tank, with electric backup.
  - **AC:** two multi-split outdoor units behind the tanks.
  - **Starlink:** one dish on a short mast, with room for a second.
  - **Access:** a fixed ladder with a lockable hatch cover from the sun terrace.
- **Surface:** rigid insulation and a cool white reflective membrane. Rain runs through a first-flush filter to the greywater tank and the planters.

The battery room is in the basement, under a dry room, so no tank sits anywhere near it.

## Sketch

Facing the house from the street; distances on the right are from the house front.

```
                                            ┌────────────────────────────┐  11.32
                                            │  SOLAR CANOPY (3.00 m up)  │
                                            │  ▭▭▭▭▭  row 6              │
┌───────────────────────────┐               │  ▭▭▭▭▭  row 5              │   5.70
│ [AC] [AC]  ◦ Starlink 300 L│               │  ▭▭▭▭▭  row 4              │
│  ( )  ( )       ▭▭collectors               │  ▭▭▭▭▭  row 3              │
│ 2 x 2000 L                │               │  ▭▭▭▭▭  row 2              │
└───────────────────────────┘               │  ▭▭▭▭▭  row 1   30 panels  │   2.60
      pavilion roof (parapet 1.40)          └────────────────────────────┘   0.00
```

```yaml
level: roof
name: roof
roof_level_above_street: { value: 9.55, status: proposed }   # roof terrace +6.55 plus 3.00
use: { value: "service: tanks, solar water heating, AC units, Starlink; the panels are on the canopy", status: proposed }
access: { value: "fixed ladder with a lockable hatch cover from the sun terrace", status: proposed }
flat_parts: { value: "x 0.00-7.00 for y 2.60-5.70 (over the pavilion)", status: proposed }
parapet:
  height: { value: 1.40, status: proposed }
  style: { value: "solid, rendered to match the façade; hides the tanks and AC units from the street", status: proposed }
solar:
  panels: { value: "30 on the BBQ lounge's solar canopy; none on the pavilion roof", status: proposed }
  mounting: { value: "flat (0°) on the canopy frame; works whichever way north is", status: proposed }
  pergola: { value: "solar canopy over the BBQ lounge: panels form its roof", status: proposed }
  pergola_zone: { value: { x: [11.30, 17.22], y: [0.10, 11.22] }, status: proposed }
  pergola_count: { value: 30, status: proposed }
  orientation: { value: null, status: open }   # needs true north; flat panels don't depend on it
water_tanks:
  volumes_l: { value: [2000, 2000], status: proposed }
  position: { value: "pavilion roof, west half", status: proposed }
  booster_pump: { value: "small lockable pump box beside the tanks", status: proposed }
  centers: { value: [[1.30, 4.15], [3.00, 4.15]], status: proposed }
hot_water:
  system: { value: "solar water heating: 2 collectors + 300 L tank, electric backup; gravity-fed", status: proposed }
  collectors: { value: [[4.10, 3.10, 5.10, 5.10], [5.30, 3.10, 6.30, 5.10]], status: proposed }
  tank: { value: { box: [4.45, 5.15, 5.95, 5.45], litres: 300 }, status: proposed }   # above the collectors (thermosiphon)
maintenance:
  roof_tap: { value: "in the BBQ lounge, fed from the tanks, with a hose and a telescopic brush for the canopy panels", status: proposed }
  canopy_walkway: { value: "fixed ladder at the north-east post and a grating walkway between rows 3 and 4", status: proposed }
ac_outdoor_units: { value: "two multi-split units (basement + main floor; upper floor) behind the tanks, hidden by the parapet; condensate to the planters", status: proposed }
ac_boxes: { value: [[0.60, 5.00, 1.50, 5.40], [2.20, 5.00, 3.10, 5.40]], status: proposed }
starlink:
  dishes: { value: 1, status: proposed }
  position: { value: "short mast on the pavilion roof; room for a second", status: proposed }
  masts: { value: [[3.90, 5.20]], status: proposed }
  router: { value: "upper-floor gallery, with a mesh point in the basement hall", status: proposed }
insulation: { value: "rigid insulation + white reflective waterproof membrane (cool roof)", status: proposed }
rainwater: { value: "first-flush filter -> greywater tank + planters", status: proposed }
```
