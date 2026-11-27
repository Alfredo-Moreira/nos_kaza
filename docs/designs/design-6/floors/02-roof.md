# Roof — two vaults and the valley

_Proposed 2026-11-26 (Design 6). Every value is `proposed`._

## Description

The roof is two sloping concrete roofs (the "vaults") with a flat strip, the **valley**, between them over the middle of the house. Nobody sits up here: it is a service roof, reached by a locked hatch from the upstairs gallery.

- **The front vault** rises from the valley to the street, 1.40 m higher at the street edge. It covers the three bedrooms: the owner's, the kids' room and the brother's.
- **The back vault** rises from the valley to the garden, 1.80 m higher at the garden edge. It covers the living room and the two offices.
- **Clerestories:** the top edge of each vault, on the street front and on the garden front, is a band of high windows instead of a wall. The panes are top-hung and motorised: they open on still nights and close for rain, dust storms (*bruma seca*) and when nobody is home.
- **Solar panels: 28 laid flat on the vaults, 14 on each** (two rows of seven), about 12.6 kWp. Panels on a gentle slope work well at Praia's latitude whichever way they face: one vault will face the sun, and the other loses only a little. Once true north is known, more can go on the sunnier vault (a third row of 7 fits on the back one).
- **The valley** (flat, behind a 1.10 m parapet at each party wall) holds the service kit. Seen from the street or the garden, it is hidden by the two vaults:
  - **Water:** two 1000 L tanks, filled from the cistern, with a small booster pump for the upstairs showers.
  - **Hot water:** the solar water heater, 2 collectors and a 300 L tank, with electric backup.
  - **AC:** two outdoor units, one for the living room and the two offices, one for the bedrooms. Each room's indoor unit is switched on its own.
  - **Starlink:** one dish on a 1.80 m mast, so it sees over the vaults.
  - **Skylights:** the two baths' skylights.
  - **Roof tap:** a tap with a hose and a telescopic brush to wash the dust off the panels. The lower rows are reached from the valley.
- **Rain:** both vaults drain into the valley, which falls 2 % to two outlets. From there it goes through a first-flush filter to the greywater tank and the garden planters, with the overflow to the street drain.
- **Safety:** anchor points for a safety harness along the top of each vault, for whoever cleans the upper panels.

## Sketch

Facing the house from the street; numbers on the right are metres from the house front.

```
┌──────────────────────────────────────────────┐  13.50  garden edge (clerestory)
│        BACK VAULT (rises toward the garden)  │
│                                              │
│   ▭▭▭▭▭▭▭  row 2      14 panels              │
│   ▭▭▭▭▭▭▭  row 1                             │
├──────────────────────────────────────────────┤   7.50
│ VALLEY ◦Starlink ( )( ) tanks  ▤▤ solar hot  [AC]│
│ [sky]        2 x 1000 L       water   [sky]  [AC]│
├──────────────────────────────────────────────┤   4.42
│   ▭▭▭▭▭▭▭  row 1      14 panels              │
│   ▭▭▭▭▭▭▭  row 2                             │
│        FRONT VAULT (rises toward the street) │
└──────────────────────────────────────────────┘   0.00  street edge (clerestory)
```

```yaml
level: roof
name: roof
roof_level_above_street: { value: 6.55, status: proposed }   # upper floor +3.35 plus 3.20
use: { value: "service: solar panels on the vaults; tanks, solar water heater, AC units and Starlink in the valley", status: proposed }
access: { value: "lockable hatch with a folding ladder from the east end of the upstairs gallery into the valley", status: proposed }
flat_parts: { value: "x 0.00-10.00 for y 4.42-7.50 (the valley)", status: proposed }
parapet:
  height: { value: 1.10, status: proposed }   # at the valley's two ends, on the party walls
  style: { value: "solid, rendered to match the façade", status: proposed }
sloped_parts:
  - id: front_vault
    area: { value: { x: [0.00, 10.00], y: [0.20, 4.42] }, status: proposed }   # its high edge stands on the street wall
    form: { value: "single slope rising toward the street (~18°)", status: proposed }
    falls_to: { value: north, status: proposed }   # toward the valley
    rise: { value: 1.40, status: proposed }
    infill: walls   # the party walls and the bedroom walls below rise to meet it
    clerestory: { value: { sill: 0.15 }, status: proposed }   # high windows along the street edge
    solar: { value: { count: 14, rows: 2, margin: 0.30 }, status: proposed }
    ceiling_inside: { value: "3.0 m at the back of the bedrooms, 4.4 m at the street windows", status: proposed }
  - id: back_vault
    area: { value: { x: [0.00, 10.00], y: [7.50, 13.30] }, status: proposed }   # its high edge stands on the garden wall
    form: { value: "single slope rising toward the garden (~17°)", status: proposed }
    falls_to: { value: south, status: proposed }   # toward the valley
    rise: { value: 1.80, status: proposed }
    infill: walls
    clerestory: { value: { sill: 0.15 }, status: proposed }   # high windows along the garden edge
    solar: { value: { count: 14, rows: 2, margin: 0.40 }, status: proposed }
    ceiling_inside: { value: "living room 6.2 m at the gallery to 8.0 m at the garden glass; the two offices 3.5 to 4.8 m", status: proposed }
gutters: { value: "no gutters at the façades: both vaults drain into the valley; two outlets with a second overflow outlet each", status: proposed }
solar:
  panels: { value: "28 laid flat on the two vaults (14 on each), about 12.6 kWp at 450 W; a third row of 7 fits on the back vault", status: proposed }
  mounting: { value: "flush on the slopes, on low aluminium rails ~0.10 m above the waterproofing", status: proposed }
  sizing: { value: "the household needs about 20 panels in the muggy months (AC at night, Starlink, fridge, pumps); the rest covers the owner's visits, cloudy days and recharging the 24 h battery", status: proposed }
  orientation: { value: null, status: open }   # needs true north: which vault gets more panels
water_tanks:
  volumes_l: { value: [1000, 1000], status: proposed }
  position: { value: "in the valley, over the walls of the upstairs hall's branch and the store", status: proposed }
  booster_pump: { value: "small lockable pump box beside the tanks", status: proposed }
  centers: { value: [[3.10, 6.34], [4.30, 6.34]], status: proposed }
hot_water:
  system: { value: "solar water heater: 2 collectors + 300 L tank, electric backup; gravity-fed", status: settled }
  collectors: { value: [[4.95, 4.62, 5.85, 6.42], [5.95, 4.62, 6.85, 6.42]], status: proposed }
  tank: { value: { box: [5.00, 6.55, 6.80, 7.05], litres: 300 }, status: proposed }   # above the collectors (thermosiphon)
maintenance:
  roof_tap: { value: "in the valley, fed from the tanks, with a hose and a telescopic brush for the panels", status: settled }
  safety: { value: "harness anchor points along the top of each vault", status: proposed }
ac_outdoor_units: { value: "two multi-split units: the living room and the two offices on one, the bedrooms on the other; each indoor unit switches on its own; condensate to the planters", status: proposed }
ac_boxes: { value: [[8.40, 4.62, 9.30, 5.02], [8.40, 5.40, 9.30, 5.80]], status: proposed }
starlink:
  dishes: { value: 1, status: settled }
  position: { value: "short mast at the west end of the valley, tall enough to see over both vaults", status: proposed }
  masts: { value: [[1.20, 6.90]], status: proposed }
  mast_height: { value: 1.80, status: proposed }
  router: { value: "upstairs hall, with a mesh point on the ground floor", status: proposed }
insulation: { value: "rigid insulation under a cool white reflective membrane on the valley; insulated vault slabs under the panels", status: proposed }
rainwater: { value: "both vaults -> valley -> first-flush filter -> greywater tank + planters; overflow to the street drain", status: settled }
```
