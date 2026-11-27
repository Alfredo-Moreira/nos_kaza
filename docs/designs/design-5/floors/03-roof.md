# Roof — the stair-top roof and the solar canopy

_Proposed 2026-11-25 (Design 5). Every value is `proposed`._

## Description

Two things sit above the roof terrace:

- **The solar canopy** over the roof lounge: **32 panels** (about 14.4 kWp at 450 W), laid flat in four rows of eight on a teak-tone frame 3.00 m above the terrace.
  - **Why 32:** it is as many as fit (the family's rule). Two homes, one of them empty most of the year, need fewer: about 20 would cover both homes and charge the batteries. The rest covers the AC in the muggy months and a future electric car.
  - **Why flat:** flat panels lose a little output, but work whichever way north turns out to be, and make a clean, level roof line.
  - **Cleaning:** from the roof tap in the lounge, with a hose and a telescopic brush; a fixed ladder at the north-east post reaches a grating walkway between rows 2 and 3.
- **The stair-top room's flat roof** (2.50 × 5.20 m inside its parapet): a service roof behind a solid **1.20 m parapet**, reached by a fixed ladder with a lockable hatch from the terrace.
  - **Water:** two **1,000 L tanks**, one per home, over the stair's walls (2 t). They are only about 4 m above my floor, so a small **booster pump** beside them serves both homes. A tank only needs a few days of water: the pump refills it from the cistern automatically.
  - **Hot water:** one thermosiphon solar water heater per home (a 2 m² collector and a 150 L tank each, on one frame), with electric backup.
  - **AC:** one multi-split outdoor unit per home. Condensate goes to the planters.
  - **Starlink:** one dish per home on a short mast.
- **Surface:** rigid insulation and a cool white reflective membrane. Rain runs through a first-flush filter to the greywater tank and the planters.

The battery room is in the basement, under my brother's bedroom, so no tank is anywhere near it.

## Sketch

Facing the house from the street; distances on the right are from the house front.

```
┌────────────────────────────────────────┐  13.30
│  ▭▭▭▭▭▭▭▭  row 4                       │
│  ▭▭▭▭▭▭▭▭  row 3    SOLAR CANOPY       │
│  ▭▭▭▭▭▭▭▭  row 2    (3.00 m up,        │
│  ▭▭▭▭▭▭▭▭  row 1     32 panels)        │   5.80
├─────────┐                              │
│ ═150 L═ │ (solar water tanks)          │
│ [col][col] collectors                  │
│ [AC][AC] │                             │
│ (T) (T)  │ 2 x 1,000 L                 │
└─────────┘  stair-top roof, parapet 1.20│   0.00
```

```yaml
level: roof
name: roof
roof_level_above_street: { value: 10.70, status: proposed }   # roof terrace +7.70 plus 3.00
use: { value: "service: tanks, solar water heating, AC units, Starlink; the panels are on the canopy", status: proposed }
access: { value: "fixed ladder with a lockable hatch cover from the sun terrace", status: proposed }
flat_parts: { value: "x 0.00-2.90 for y 0.00-5.60 (over the stair-top room)", status: proposed }
parapet:
  height: { value: 1.20, status: proposed }
  style: { value: "solid, rendered to match the façade; hides the tanks and AC units from the street", status: proposed }
solar:
  panels: { value: "32 on the roof lounge's solar canopy: as many as fit", status: proposed }
  capacity_kwp: { value: 14.4, status: proposed }   # 450 W panels
  mounting: { value: "flat (0°) on the canopy frame; works whichever way north is", status: proposed }
  pergola: { value: "solar canopy over the roof lounge: panels form its roof", status: proposed }
  pergola_zone: { value: { x: [0.30, 9.70], y: [5.80, 13.30] }, status: proposed }
  pergola_count: { value: 32, status: proposed }
  orientation: { value: null, status: open }   # needs true north; flat panels don't depend on it
water_tanks:
  volumes_l: { value: [1000, 1000], status: proposed }   # one per home
  position: { value: "the stair-top room's roof, over the stair walls", status: proposed }
  booster_pump: { value: "small lockable pump box beside the tanks, for both homes", status: proposed }
  centers: { value: [[0.80, 0.85], [1.95, 0.85]], status: proposed }
hot_water:
  system: { value: "one thermosiphon kit per home: a 2 m² collector + 150 L tank each, electric backup", status: proposed }
  collectors: { value: [[0.35, 2.50, 1.35, 4.40], [1.55, 2.50, 2.55, 4.40]], status: proposed }
  tank: { value: { box: [0.40, 4.60, 2.50, 5.10], litres: 300 }, status: proposed }   # the two 150 L tanks, end to end on one frame, above the collectors
maintenance:
  roof_tap: { value: "in the roof lounge, fed from the tanks, with a hose and a telescopic brush for the canopy panels", status: proposed }
  canopy_walkway: { value: "fixed ladder at the north-east post and a grating walkway between rows 2 and 3", status: proposed }
ac_outdoor_units: { value: "one multi-split unit per home, on the stair-top roof behind the parapet; condensate to the planters", status: proposed }
ac_boxes: { value: [[0.40, 1.70, 1.30, 2.10], [1.50, 1.70, 2.40, 2.10]], status: proposed }
starlink:
  dishes: { value: 2, status: proposed }     # one per home
  position: { value: "short masts on the stair-top roof", status: proposed }
  masts: { value: [[0.40, 5.20], [2.50, 5.20]], status: proposed }
  router: { value: "inside each home, cabled down the stair's riser; the owner's on a standby plan while he's away (away-mode controls)", status: proposed }
insulation: { value: "rigid insulation + white reflective waterproof membrane (cool roof)", status: proposed }
rainwater: { value: "first-flush filter -> greywater tank + planters; overflow to the street network", status: proposed }
```
