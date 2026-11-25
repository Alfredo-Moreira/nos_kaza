# Floor 2 — Roof terrace (BBQ lounge, sun terrace, sky room)

_Proposed 2026-11-24 (Design 3). Every value is `proposed`._

## Description

The whole top of the house is for gatherings. Guests come up the **outdoor stair** from the street gate and arrive at the back of the **BBQ lounge**. The family joins the same stair from the upper landing. Nobody passes through the house.

- **BBQ lounge (east half):** 6.12 × 11.32 m of shaded terrace under the **solar canopy**: 30 panels on a teak-tone slatted frame 3.00 m up, carried by six slim bronze-finished posts that stand on the roof slab. The panels make the shade and the power. The canopy also shades the roof slab, which keeps the brother's rooms below cool.
  - **Kit:** a built-in counter with a sink along the east boundary guard, a weatherproof cupboard for cushions and grill tools, space for a portable grill, power and lighting under the canopy, a **roof tap with a hose** for cleaning the panels.
  - **Seating:** a long table for 10 and outdoor sofas facing the garden.
- **Sun terrace (middle):** an open terrace over the kitchen and the brother's office, with a planter bench set back from its courtyard edge. You look down into the kintal from here, over a solid guard.
- **The sky room (west):** a small rendered pavilion.
  - **Entertainment room** (6.60 × 3.68 m): a 3 m projector screen on the blind west wall, sofas, a snack bar, a wide sliding wall onto the sun terrace and a slat-screened window to the street. It doubles as a guest room with a sofa bed.
  - **Lounge WC**, opening straight onto the terrace, for guests.
  - **Battery room**: batteries, inverter and main panel; dry, with only the roof slab above it, and no tanks over it.

  The water tanks, the solar water heater, the AC units and Starlink sit on its roof, behind a parapet.
- **The living room's roof:** behind the sky room, the roof over the double-height living room slopes down toward the garden. A solid guard keeps everyone off it.
- **Edges:** a solid, rendered **1.30 m guard** all round (kid-safe, not glass), including around the kintal opening and the stair arrival. Along the street it stands 1.50 m back, behind the loggia's roof, so from the street the house reads as thin white slab edges and the slat veil rather than heavy parapets.

## Rooms

- **BBQ lounge** 6.12 × 11.32 m (outdoor, under the solar canopy).
- **Sun terrace** 4.20 × 6.80 m (outdoor).
- **Loggia roof:** a thin slab over the upper-floor loggia, 1.50 m deep across the whole front; not walkable, so the terrace guards stand back from the street face and the façade stays light.
- **Entertainment room** 6.60 × 3.68 m; **lounge WC** 3.28 × 1.50 m; **battery room** 3.20 × 1.50 m.

## Sketch

Facing the house from the street; distances on the right are from the house front.

```
┌───────────────────────┐ ┌────────────┐ ┌──────────────────────┬───┐  11.32
│                       │ │            │ │    BBQ LOUNGE        │ ↑ │
│  SLOPING ROOF over    │ │   KINTAL   │ │  under the SOLAR     │ s │
│  the living room      │ │  (open)    │ │  CANOPY (30 panels)  │ t │
│  (falls to the garden)│ │            │ │                      │ a │
│                       │ └────────────┘ │   table for 10       │ i │   7.00
│                       │ ▒ planters ▒   │   sofas              │ r │
├───────────┬───────────┤                │                      │   │   5.70
│  BATTERY  │LOUNGE WC  ◄   SUN TERRACE  │                      ├───┤
├───────────┴───────────┤   (open)       │               counter│   │
│   ENTERTAINMENT ROOM  ◄►  sliding wall │               + sink │   │
│   3 m screen on the   │                │              cupboard│   │
│   west wall           │                │                      │   │
└───────────────────────┘                │                      │   │   0.00
│ ─ ─ ─ ─ ─ ─ ─ ─ ─ loggia roof (thin slab, not walkable) ─ ─ ─ ─ ─ ─ ─│  −1.50
```

```yaml
level: 2
ffl_above_street: { value: 6.55, status: proposed }   # upper floor +3.35 plus 3.20
floor_to_floor: { value: 3.00, status: proposed }     # the sky room: 2.80 m walls, ~2.70 m clear
ceiling_height: { value: 2.70, status: proposed }
floor_openings: { value: [{ x: [16.12, 17.32], y: [5.86, 10.62] }], status: proposed }   # the outdoor stair arrives through the lounge floor at its north end
sloped_part:   # the roof over the double-height living room, starting at this level's floor
  area: { value: { x: [0.00, 6.88], y: [5.70, 11.32] }, status: proposed }
  form: { value: "single slope falling toward the garden (~16°)", status: proposed }
  falls_to: { value: north, status: proposed }
  rise: { value: 1.60, status: proposed }    # high edge against the sky room's back wall
  gutter: { value: "along the back edge over the deck; downpipe to the tree planter", status: proposed }
rooms:   # origin = interior SW corner, size = [width_x, depth_y]
  - { id: entertainment, name: "Entertainment room (projector, snack bar, sofa bed)", faces: [street, terrace], origin: { value: [0.20, 0.20], status: proposed }, size: { value: [6.60, 3.68], status: proposed } }
  - { id: battery_room, name: "Battery room (batteries, inverter, main panel; dry, nothing wet above)", origin: { value: [0.20, 4.00], status: proposed }, size: { value: [3.20, 1.50], status: proposed } }
  - { id: lounge_wc, name: Lounge WC (for guests), origin: { value: [3.52, 4.00], status: proposed }, size: { value: [3.28, 1.50], status: proposed } }
  - { id: roof_terrace, name: Sun terrace, outdoor: true, origin: { value: [7.00, 0.00], status: proposed }, size: { value: [4.20, 6.80], status: proposed } }
  - { id: bbq_lounge, name: BBQ lounge (under the solar canopy), origin: { value: [11.20, 0.00], status: proposed }, size: { value: [6.12, 11.32], status: proposed } }
overhangs: { value: [{ x: [0.00, 17.32], y: [-1.50, 0.00] }], status: proposed }   # the loggia's ceiling: a thin roof slab, not walkable; the terrace guards stand 1.50 m back from the street face
bbq_lounge:
  cover: { value: "solar canopy: 30 panels on a teak-tone slatted frame, 3.00 m up, on six posts standing on the roof slab", status: proposed }
  guard: { value: "solid, not glass, kid-safe", status: settled }
  guard_height: { value: 1.30, status: settled }
  pergola_height: { value: 3.00, status: proposed }
  columns: { value: [[11.20, 0.00, 11.40, 0.20], [17.12, 0.00, 17.32, 0.20], [11.20, 5.56, 11.40, 5.76], [17.12, 5.56, 17.32, 5.76], [11.20, 11.12, 11.40, 11.32], [17.12, 11.12, 17.32, 11.32]], status: proposed }
  columns_to_ground: { value: false, status: proposed }   # the posts stand on the roof slab (the house carries them)
  access: { value: "the outdoor stair arrives at its north end; the sun terrace and the sky room open off its west side", status: proposed }
  kit: { value: "built-in counter with a sink along the east guard; weatherproof cupboard; space for a portable grill; power and lighting under the canopy; roof tap with a hose and a telescopic brush for the panels", status: proposed }
fixtures:
  - { type: bbq_counter, from: [16.60, 0.40], to: [17.20, 3.40], sink: true, note: "along the east boundary guard", status: proposed }
  - { type: bbq_cupboard, from: [16.60, 3.50], to: [17.20, 4.40], note: "weatherproof: cushions and grill tools", status: proposed }
doors:   # wall = side of the named room; offset from that wall's west/south end (README)
  defaults: { height: 2.40, width: 0.90, style: "flush, hidden frame, wall colour", status: proposed }
  list:
    - { room: battery_room, wall: south, offset: 1.10, type: fire_door, swing: out, to: entertainment, note: "fire-rated, self-closing", status: proposed }
    - { room: lounge_wc, wall: east, offset: 0.30, type: hinged, swing: out, to: roof_terrace, status: proposed }
windows:
  list:
    - { room: entertainment, wall: east, offset: 0.40, width: 2.80, height: 2.50, sill: 0.00, type: slider_wall, to: roof_terrace, note: "sliding wall onto the sun terrace", status: proposed }
    - { room: entertainment, wall: south, offset: 0.80, width: 4.80, height: 1.20, sill: 0.90, type: window, screen: composite_slats, note: "blackout blinds for the projector", status: proposed }
  mechanical_extract: { value: [lounge_wc, battery_room], status: proposed }
cooling:
  split_ac: { value: [entertainment], outdoor_units: roof, status: proposed }
outdoor:
  - { id: terrace_planter, type: planter, box: [7.40, 5.20, 10.80, 5.80], height: 0.60, note: "planter bench 1.0 m back from the kintal guard (children can't use it to climb); greywater drip", status: proposed }
  - { id: lounge_planter, type: planter, box: [11.60, 9.60, 15.60, 10.20], height: 0.60, note: "1.0 m back from the garden guard; herbs and bougainvillea", status: proposed }
```
