# Roof (service)

_Grilled 2026-11-23 via `/grill-house roof`. Settled; panel orientation waits for true north._

## Description

A flat **service roof** at **+10.50 m**, following the second floor's L-shape (≈ 159 m²): a front strip at full width plus the rear wing. It is not a terrace. It carries the solar array, Starlink, the per-apartment water tanks and the AC outdoor units, and it is the ceiling of my apartment.

- **Parapet**: solid and rendered to match the façade, **higher than the 1.10 m standard** (**1.30 m**, matching the 1.30 m guards elsewhere). It keeps workers safe and hides the equipment from the street.
- **Solar**: **27 panels** (≈ 12 kWp, ≈ 60 m²) on low-tilt frames (10–15°), raised ~0.30 m so they also shade the roof. Orientation waits for true north.
- **Water tanks**: three separate tanks, **2,000 L each** (parents, brother, me; the guest suite shares mine). They sit over the **stair-core walls** (≈ 6 t of water for the engineer) inside a **bronze louvre enclosure** that matches the pergola. A **booster pump** is in the stair-top room.
- **AC**: **one multi-split outdoor unit per apartment** (3 units: parents, brother, me + guest suite), behind the same louvre screen. Condensate drains to the roof gutters.
- **Cool roof**: rigid insulation under a **white reflective waterproof membrane**. The panels add shade.
- **Rainwater**: collected through a first-flush filter. During rain the downpipe **tees into the planter drip lines first**. The rest goes to a **1,500 L greywater + rain tank** in the pump room (filtered), with **overflow to the sewer**. Not to the cistern.
- **Layout**: the heavy kit (tanks, AC units, louvre enclosure) sits at the **front right around the stair-top room**, over the stair-core walls. The **27 panels** are on the **rear wing + front left**, in rows with 0.60 m service paths.
- **Stair-top room**: the stair box continues up as a 2.50 × 5.00 m room, ~2.40 m tall, with a **lockable door** onto the roof. It houses the **booster pump**, the **Starlink router / network cabinet** (cable risers to every apartment) and a **roof tap** for cleaning panels. The **Starlink dish** is on a short mast on its roof.

```yaml
level: roof
roof_level_above_street: { value: 10.50, status: settled }
use: { value: service, status: settled }
footprint: { value: "L: x 0.00-17.32 for y 0.00-5.32; x 0.00-11.12 for y 5.32-11.32", status: settled }
parapet:
  height: { value: 1.30, status: settled }
  style: { value: "solid, rendered to match the façade", status: settled }
solar:
  panels: { value: 27, status: settled }
  capacity_kwp: { value: 12, status: proposed }   # ~450 W panels
  area_m2: { value: 60, status: proposed }
  mounting: { value: "low tilt 10-15°, raised ~0.30 m", status: settled }
  orientation: { value: null, status: open }      # needs true north
  zones: { value: "rear wing + front left; rows with 0.60 m service paths", status: settled }
water_tanks:
  volumes_l: { value: { parents: 2000, brother: 2000, me: 2000 }, status: settled }
  guest_suite: { value: "shares my tank", status: settled }
  position: { value: "front right around the stair-top room, over the stair-core walls (~6 t)", status: settled }
  enclosure: { value: "bronze louvre screen matching the pergola", status: settled }
  booster_pump: { value: "in the stair-top room", status: settled }
ac_outdoor_units: { value: "one multi-split per apartment (3), behind the louvre screen; condensate to gutters", status: settled }
insulation: { value: "rigid insulation + white reflective waterproof membrane (cool roof)", status: settled }
rainwater: { value: "first-flush filter -> planter drip lines first -> 1,500 L greywater+rain tank -> overflow to sewer", status: settled }
stair_top_room:
  size: { value: [2.50, 5.00], status: settled }
  height: { value: 2.40, status: proposed }
  door: { value: lockable, status: settled }
  houses: { value: ["booster pump", "Starlink router + network cabinet", "roof tap"], status: settled }
  starlink_dish: { value: "short mast on the stair-top room roof", status: settled }
```
