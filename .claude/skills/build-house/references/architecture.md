# Site architecture

How the Nôs Kaza site turns `src/data/designs/` into the landing page and the 3D and 2D views. Follow this layout when scaffolding, and keep to it when updating, so later runs know where things live.

## Contents
1. Stack and scaffold
2. Folder layout
3. Coordinates and levels
4. Reading spec values
5. Walls and openings
6. Other elements
7. 2D plan
8. Build-up animation, floor isolation, Review mode
9. Look and post-processing
10. Translation
11. Several designs, the landing page and stages

## 1. Stack and scaffold

Vite + React 19 + TypeScript (strict), `three`, `@react-three/fiber` 9, `@react-three/drei` 10, `@react-three/postprocessing`, `gsap`, `i18next` + `react-i18next`. Pin the versions that `npm install` resolves in `package.json` (no `^latest` drift). Scripts: `dev`, `build`, `typecheck` (`tsc --noEmit`), `preview`, and `spec` (runs the two Python scripts: validate, then export; export runs even when a design has errors, so one design never blocks the others).

## 2. Folder layout

```
src/
  data/designs/<id>.json   one per exported design (export_spec.py), never hand-edited
  data/designs/index.json  every design: id, name, summary, stage, exported, counts (whole house + per floor)
  App.tsx                  landing page or viewer, from the ?design= URL parameter
  route.ts                 useDesignParam(), openDesign(), goHome() (pushState + popstate)
  spec/types.ts            TypeScript types for the design JSON and the index
  spec/read.ts             pure helpers: val(), status(), roomBox(), elevation(), proposedItems()
  spec/design.ts           Design object: one design's house + lot, structure, stair, ramp, staging, grid
  spec/designs.ts          designIndex, canOpen(id), loadDesign(id) (lazy import, cached per id)
  spec/DesignContext.tsx   DesignProvider / useDesign() for the viewer's components
  geometry/raster.ts       Grid class: 2 cm occupancy grid sized to one design's lot
  geometry/levelModel.ts   levelModel(design, key), houseModel(design): cached per Design object
  viewer/Viewer.tsx        the viewer for one design (floors, 3D/2D, review, light, furniture)
  scene/HouseScene.tsx     Canvas, camera, controls, lights, effects
  scene/SkyLight.tsx       image-based light from a sky dome made in code (site and lab)
  scene/Level.tsx          one level: slab, walls, openings, fixtures, outdoor
  scene/elements/          Stair, Ramp, RoofKit, Site, Outdoor, Openings, Furniture, Terraces, Screens, SlopedRoof
  scene/textures.ts        procedural canvas textures (render, basalt, tiles, wood, fabric, leaves...), cached
  scene/foliage.ts         banana and mango trees, shrubs (merged geometry, one leaf atlas)
  scene/openingInfo.ts     a door's spec type, swing and hinge end (shared by 3D leaves and 2D swings)
  lab/ + furniture-lab.html   dev-only model lab (gallery and room close-ups); not in the build
  plan2d/PlanView.tsx      LevelDrawing (bare SVG plan, reused by the landing cards) + PlanView
  landing/                 Landing, PlanThumb, BrandMark, landing.css (--brand-* tokens only)
  animation/buildSequence.ts   GSAP timeline for the build-up
  i18n/                    i18next setup, labels.ts (level and design names), locales/en.json
```

Components take data from props, `useDesign()` or `spec/read.ts`. Nothing imports a design's JSON directly: `loadDesign(id)` does, so each design is its own lazy chunk. Geometry literals (metres) belong in the design JSON, not in components. Purely visual constants (a railing's bar spacing, a pergola louvre's thickness) live in one `scene/style.ts`.

## 3. Coordinates and levels

The spec (docs/designs/README.md) uses x east, y north (street at y = 0, garden toward +y), z up, in metres, with the origin at the house's south-west outer corner. In three.js, map **spec x → x, spec y → −z, elevation → y**. Do this in one helper so nothing else thinks about it.

Each level's floor sits at its `ffl_above_street` (roof: `roof_level_above_street`). Walls rise `floor_to_floor − slab` (fall back to `ceiling_height` + slab if needed). The street is y = 0 in three.js.

## 4. Reading spec values

Most fields are `{ value, status }`. `val(field)` returns the value (plain values pass through). `status(field)` returns `settled | proposed | open`, defaulting to `settled`. Skip anything `open`. Render `proposed` normally and tag the mesh with `userData.proposed = true` for Review mode.

## 5. Walls and openings

Implemented in `src/geometry/raster.ts` and `src/geometry/levelModel.ts` as a **2 cm occupancy grid**. Every spec coordinate is a multiple of 0.02 m, so it is exact.
1. **Space**: paint walled rooms. Paint open zones (unwalled boxes, plus "remainder of x…, y…" regions minus the walled rooms grown by an interior wall), and close thin gaps between open zones **of the same unit** (`shared` vs private). So a hall flows into the living room, but the brother's living room and the shared BBQ area stay separated by a wall.
2. **Shell**: indoor space grown by `structure.exterior_wall`. Open-air zones (`OUTDOOR`, currently `bbq_area`) are floor only, with no ring of walls. Below street level, the ramp channel is cut out of the shell.
3. **Walls** = shell minus space. Interior walls come out at 0.12 m and exterior walls at 0.20 m without special cases.
4. **Openings**: each door or window cuts a profile into the wall cells along its wall (`offset` from the room's west/south end, or `at_x` / `at_y`). It measures the wall thickness there and records sill and head heights. Greedy meshing turns the profile grid into wall pieces: full height, sill pieces and lintels.
5. The **2D plan** uses the same grid: full-height cells only, so openings show as gaps.

- **Unwalled zones** (`UNWALLED` in levelModel.ts): `hall`, `aisle*`, `walkway`, `bikes`, `ramp_link`, `ramp_landing`, `turning_area`, `parking_*`, `bbq_area`, plus any `polygon` zone. When a new zone appears, ask whether it is enclosed, and add it to the list or spec it as a room.
- **Rendering** (`scene/elements/Openings.tsx`, in the level's `walls` group): sliders and windows are dark-bronze frames with sliding panels on two tracks (frosted where the type says so). Glass doors are one framed leaf with a pull bar. `apartment_entry` / `front_entry` are closed wood-look leaves in a slim bronze frame (the front door has its frosted insert). `hinged` doors are flush leaves in the wall colour, open 90° on their `swing` side; the spec has no hinge side, so the leaf hangs from the end nearer its room's corner (`scene/openingInfo.ts`, the 2D swing arcs use the same). `pocket` doors show only their edge. `screen: composite_slats` adds a sliding teak-tone slat screen, half drawn, outside the glass. `guard: french_1.30` and balcony guards are vertical bronze bars with gaps of 0.09 m or less, posts, a flat top rail and a bottom rail.

## 6. Other elements

- **Slab** per level from the floor's footprint (overview `footprint`, and the L-shape on level 2), with a 0.20 m thickness.
- **Shared stair**: a U-stair inside the stair's `box_interior` (design-1: the 2.50 × 5.00 box at x 11.12–13.62, y 0.20–5.20), with 1.20 m flights, about 0.18 m risers and 0.28 m treads, rising between consecutive level elevations, continuing to the roof's stair-top room.
- **Ramp**: the overview `ramp` profile and x/y ranges (design-1: along x 13.82–17.32), from the street down to the basement floor. Designs without a `ramp` simply have none.
- **Outdoor**: the ground-floor deck (+0.90), tree planters, front steps and landing, balconies with guards, the BBQ pergola (louvred roof, posts, louvre screen), garden and lot walls.
- **Roof kit**: the parapet, solar rows, water tanks inside a louvre enclosure, AC units, the stair-top room, and the Starlink mast.
- **Fixtures and zones**: kitchen counters, island and dining table use the furniture models (§7d).
- **Finishes**: slab tops take the floor finish and their edges the render; the raised ground floor stands on a thin dark basalt base from the street to its floor (style: "dark basalt stone base"); the deck is outdoor-grade porcelain (finishes.floor_living); gardens are lawn; the roof is the white membrane (roof insulation). Trees in planters alternate banana and mango (overview `fruit_trees`), at indicative positions.

### 6b. Elements added for design-2 (generic, spec-driven)

- **Open straight stair** (`elements/StraightStair.tsx`): when the stair entry with `box_interior` also has `rises` (and `tread`), it renders as floating treads climbing toward `rises`, with a solid guard on the side that isn't against a wall. A `type` containing "open" makes the stair box unwalled (`RoomInfo.kind = "stair"`). `in_room` on a level's stair entry lets it stand inside a room (the validator skips that overlap and counts the room as reached). The stair continues up only if the level above also lists stairs or the roof has a `stair_top_room`.
- **Void** (`open_to_below: { x, y }` on a floor): space with no slab (`kind = "void"`), drawn dashed in 2D. `LevelModel.guards` are the void edges that meet floor (not wall, not the stair's arrival). Those are thick guard lines in 2D and solid guards in 3D (`gallery_guard.height`).
- **Double-height glass**: a window whose sill + height exceeds its level's floor-to-floor height stops at that level's wall top and carries on, on the same wall line, from the floor of the level above (`tallFromBelow`).
- **Terraces** (`elements/Terraces.tsx`):
  - Each floor's `balconies` entries with x/y ranges get a slab.
  - The `bbq_lounge` room (outdoor, unwalled) gets the pergola, the spec's `columns` down to the ground and its `bbq_counter` fixture.
  - Solid guards (`guard_height`) run wherever a terrace edge meets open air.
  - An outdoor stair (`stairs` entry with `box` + `rises`) climbs from the terrace to the roof.
  - The overview's `parking` boxes are paved at street level on level 0.
- **Roof** (`buildRoof`, `elements/SlopedRoof.tsx`, `roofLayout.ts`):
  - The roof covers the top floor's indoor shell only, so open-air terraces stay open.
  - `sloped_part` (area, falls_to, rise) is a tilted slab with gable infills and a face at its high edge.
  - The parapet opens where the outdoor roof stair arrives.
  - The stair-top room is built only when the roof spec has `stair_top_room`.
  - When the roof spec gives `solar.zones` (+ `flat_count`), `water_tanks.centers`, `ac_boxes`, `kit_enclosure` and `starlink.masts`, the kit is placed exactly there. Otherwise design-1's derived layout applies.
  - The top floor's `skylights.rooms` get skylights on the roof.
- **At-grade parking** is drawn in 2D too (`p-drive`), and outdoor items whose id contains "garden" or "planter" are drawn green.
- **Added for design-3** (all generic and opt-in, so designs without these fields render exactly as before):
  - **Open-air rooms** (`outdoor: true` on a room): a courtyard, a roof terrace, an outdoor stair landing.
    - They are floor only, with no walls of their own (`RoomInfo.openAir`), and close gaps only with each other, never with indoor zones.
    - The validator doesn't ask them for a door.
    - Where the floor is ≥ 0.50 m above the ground (CTE art. 131), `Terraces` puts the solid terrace guard on every open edge.
    - A **courtyard open to the sky** is an open-air room on the ground floor, with no room in that area on the floors above. The shell then leaves a hole through every slab and the roof, ringed by exterior walls (and guards on terraces).
  - **Sloped part on a numbered level** (`sloped_part` in a floor file, as on the roof): the sloping roof of the level below, beside a roof terrace.
    - `slopedPart()` reads it, and `SlopedPart` draws it with the same geometry as the roof's (`slopeGeometry` in `elements/SlopedRoof.tsx`).
    - It sits in the level's group, outside `walls`, so it is not cut down when the floor is opened.
    - In 2D it is a light hatched area with a `rooms.sloped_roof` label.
  - **Screens** (a floor's `screens` list: `{id, from, to, z0, z1, kind, depth}`, one axis per run, z above that floor; negative z0 reaches the street):
    - `slats` (default): teak-tone vertical slats in a bronze frame (a loggia's veil, gates);
    - `basalt`: a solid cladding panel (a stone base, cut around windows by listing pieces);
    - `wall`: a rendered fin of `depth` (a loggia's ends).
    - `elements/Screens.tsx` draws them in the level's `walls` group, so they are cut down with the walls. In 2D they are a dashed wood line (`p-screen`) or a solid dark line (`p-stone`).
  - **Overhangs** (a floor's `overhangs`: `[{x, y}]`): thin roof slabs at that floor's height over open space below (a loggia's ceiling). They have no guard of their own, so neighbouring terraces keep their guards at their own edge. 2D: `p-slope`.
  - **Planters** (`outdoor` entries with `type: planter`, `box`, `height`, optional `trees: [banana, mango]`): a basalt-clad raised bed with soil, shrubs and the named trees spaced along it (tinted as indicative in Review mode). They work on any level (courtyard, roof terrace) and are drawn green in 2D.
  - **Deck:** `rear_deck` spans the living and kitchen zones when the floor has them, else its own `from`/`to`. `pergola: { post_spacing }` adds a post every that many metres (`pergola: true` keeps two).
  - **Lounge canopy:**
    - `bbq_lounge.columns_to_ground: false` stands the pergola posts on the terrace slab (a roof-terrace lounge). Posts on the lounge's west edge give it its own beam there.
    - The canopy's panels (`solar.pergola_zone`, `pergola_count`) come from `canopyPanels()` in `roofLayout.ts`. The roof plan shows them when the roof has no flat-roof panel zones.
    - A roof that places its kit by `water_tanks.centers` uses the explicit layout even without `solar.zones`.
  - **Kitchen fixtures** may say which way they face (`facing`), for floors without `living` / `kitchen` zones.
  - **Dev-only screenshot camera:** `?cam=x,y,z&look=x,y,z` in spec coordinates (z up) places the 3D camera in `npm run dev` (ignored in production builds). `route.ts` keeps the opening query string (`initialSearch`), because the viewer rewrites the URL.

- **Added for design-4** (generic and opt-in):
  - **Sunken garden:** an open-air room on a level below the street (`outdoor: true` on level −1). It is floor only, like any open-air room. Its retaining walls are that level's `screens` (`kind: basalt`, `depth: 0.20`, from its floor up to the ground). The guards above the ground are level-0 screens (`kind: wall`). The level-0 lawn leaves every sunken garden open (`sunkenGardens()` in `elements/Outdoor.tsx`).
  - **Outdoor stair guards:** a solid screen (`basalt` or `wall`) counts as a wall when `Terraces` finds an outdoor stair's open side, so a stair along a retaining wall gets its guard on the other side.
  - **`label_at: [x, y]`** on a room or zone puts its name there, in 3D and 2D. Use it for a "remainder of" zone whose centre falls inside another room.
  - **High glass in a double-height room:** a window whose `sill` is at or above its level's wall height is skipped on that level. It is drawn only on the level above, with `sill − floor_to_floor` as its sill (`tallFromBelow`). Example: Ribera's living-room glass above the single-height kitchen's roof.
  - **`hall_console`** (staging type): a slim hall table with a wall mirror above it, or a framed canvas when the item has `art: true`. The mirror and the art are `high` parts, so they hide while a floor is cut down.

- **Added for design-5** (generic and opt-in, so designs without these fields render exactly as before):
  - **A door on a landing** (`sill` on a door): the opening starts that high above its level's floor; its leaf, frame and handles are drawn from there. If it rises past the level's floor-to-floor height, the level above cuts the rest of the opening (`doorsFromBelow` in `levelModel.ts`) and leaves its slab edge and the raised floor's stone base open there (`LevelModel.slabCuts`), so one door is drawn through two levels. Example: Riba ku Baxu's street door on the shared stair's half landing, at street level between the garage and the raised ground floor. Doors without a `sill` start at the floor, as before.
  - **Openings on the shared stair's own walls:** a door or window may name `room: shared_stair` on any level the stair crosses (the validator accepts it there; the renderer finds the stair box as a room).
  - **A drawn garden:** `rear_garden` with `from`/`to` sets the lawn (clamped inside the lot walls), so a design whose ramp ends under the house still gets a full-width garden. Without `from`/`to`, the lawn stops at the ramp as before.
  - **Stone base and ramp:** the raised ground floor's basalt base never runs across a ramp channel (where the floor spans over the ramp there is no ground under it). A base along the ramp's side, on its wall, stays.
  - Starlink masts on a roof without a `stair_top_room` are drawn in 3D only when the roof sets `starlink.mast_height` (added for design-6, below); otherwise they show on the roof plan only.
- **Added for design-6** (generic and opt-in; designs without these fields render exactly as before):
  - **Several sloped parts** (`sloped_parts`: a list on the roof or on a numbered level, each `{ id, area, falls_to, rise, ... }`). `slopedParts()` in `levelModel.ts` returns the single `sloped_part` (drawn exactly as before) followed by the list. `buildRoof` cuts every part out of the flat slab and the parapet. The roof model keeps `slopes` and the top floor's full-height walls (`topWalls`); `sloped` is still the first part.
  - **Listed parts** are drawn by `FittedSlopes` (`elements/SlopedRoof.tsx`). Its slab covers exactly `area` (the single `sloped_part`'s slab runs one interior wall past it). Three options:
    - `infill: walls`: every full-height wall piece of the floor below that stands under the slope rises to meet the slab's underside. Party walls become gables, and partitions reach a vaulted ceiling. For a numbered level's list, `Level` gets the level below (`below`).
    - `clerestory: { sill }`: the face at the high edge (one exterior wall thick, just outside `area`, standing on the flat roof) is glazed from `sill` up to the slab's underside, in bronze frames with mullions about every 1.2 m. The parapet stops there.
    - `solar: { count, rows, margin }`: portrait panels laid flush on the slope on low rails, in rows from `margin` above the low edge, each row centred (`slopePanels()` in `roofLayout.ts`, shared with 2D).
  - **2D:** listed parts are drawn hatched, with fall lines, their panels and a label: `rooms.<id>` plus the panel count, in the widest strip the panels leave free. Numbered levels show them too. The roof plan shows only listed parts: design-2's single roof `sloped_part` is still not drawn there, as before.
  - **Starlink without a stair-top room:** `starlink.mast_height` stands the roof's masts on the flat roof at that height. Without it, masts are drawn only on a stair-top room, as before.
  - **Lab:** `furniture-lab.html?mode=house` now draws the sloped roofs too (it has no orbit limits, so `cam`/`look` can look up at a vaulted ceiling; the site's controls stop the camera from looking upward).

- **Added for design-7** (generic and opt-in; designs without these fields render exactly as before):
  - **A roof light over the shared stair:** the top floor's `skylights.rooms` may name the stair's id (`shared_stair`); the skylight is then centred on the stair's box (`elements/SlopedRoof.tsx`). Other rooms are found in the top floor's room list, as before.
  - **Tall glass on the stair's own walls:** a window on `room: shared_stair` whose sill + height passes its level's floor-to-floor height carries on from the floor of the level above (`tallFromBelow` in `levelModel.ts` now finds the stair's box, as `doorsFromBelow` already did). Example: Djuntu's half-landing windows, 0.90 m above each half landing.
  - **Canopy panels on a roof plan that also has flat-roof panels:** `solar.canopy_on_roof_plan: true` on the roof makes the 2D roof plan draw the canopy's panels (`pergola_zone`, `pergola_count`) with their own count beside the flat roof's. Without it, the canopy shows on the roof plan only when the roof has no flat-roof panel zones, as before.

### 6c. Site walls and gates (all designs)

The overview's `site_walls` block (`src/geometry/siteWalls.ts`, drawn by `elements/SiteWalls.tsx` and on the level-0 plan):
- `street: { height, style }` for the street (south) edge, and `boundary: { height, style }` for the three neighbour edges.
- `thickness`, which defaults to 0.20.
- `gates: [{ id, side: south|north|west|east, from, to, height, type: sliding|swing|hinged, style }]`. `from`/`to` run along the edge in house coordinates: x for south and north, y for west and east.
  - Optional gate fields: `parks: [from, to]` is where a sliding leaf parks behind the wall, drawn dashed with an arrow on the plan. `hinge` (`west`/`east`, or `south`/`north` on side edges) and `swing: in|out` place a swing gate's arc. `wicket: { from, to }` puts a walk-in door in the leaf. A type or style that mentions "telescopic" draws two staggered leaves.
- Edge styles also take `base_height` (the basalt base, 0.60 by default) and `screen: { from }`: solid up to `from`, then open teak-tone slats in a bronze frame up to `height`.
- `segments: [{ side, from, to, height }]` changes the wall's height along part of an edge (e.g. stepping down at the front corners).
- `piers: [{ id, side, from, to, height, style }]` are solid pieces in the wall line (basalt unless the style says otherwise), for the house number, intercom, letterbox and meter niches. They can be taller than the wall.
- Proposed walls, piers and gates are tinted in Review mode, in 3D and on the plan, and listed in the Review panel under the ground level.

Rendering:
- Walls run just inside each lot edge, skip the gate spans, and **stop wherever the ground floor's shell touches the edge** (the house is the boundary there).
- A style mentioning "basalt" gets a 0.60 m basalt base.
- A gate style mentioning "slat" or "teak" gets teak-tone slats in a bronze frame; otherwise it gets a solid bronze leaf.

The validator checks that every gate sits on a real edge, within it, and that gates on one edge don't overlap.

## 7. 2D plan

`PlanView` draws one level as SVG from the same data: the lot dashed, walls dark, rooms labelled with their translated names and `w × d` in metres, doors and windows as coloured gaps, the street at the bottom and the garden at the top. It is the fallback view for weak devices and the printable view. A prototype generator exists in this session's history, and its drawing rules (colours, line styles, label sizes) are the reference.

## 7b. Indicative placements

Some items have counts, sizes and zones in the spec but no exact position: the roof kit layout, the tree-planter block behind the hobby room, the ramp planter wall, and the trees. The site lays these out inside their zones and **tints them in Review mode**, and the Review panel says so. Never present them as decided positions.

## 7c. Shareable URLs

`?design=<id>&floor=<level>&view=2d&review=1&sun=<month>-<HH:MM>&furniture=0&room=<id>` opens the viewer in that state (the old `light=noon` still opens at 12:30) (no `design` shows the landing page), for sharing a floor with the family, and for headless screenshots during verification.

## 7d. Furniture (staging)

Each design's `docs/designs/<id>/staging.md` holds **illustrative** furniture per level (and `<level>_outdoor`): `{room, type, box, facing}`. It is exported as the design JSON's `staging`, drawn by `scene/elements/Furniture.tsx` (models in `scene/furniture.ts`, built facing +z then rotated to `facing`, merged per material) and as symbols on the 2D plan. The **spec's own fixtures** (e.g. the parents' kitchen counters, island and dining table) are drawn with the same models and are always shown. Staging is shown when the **Furniture** toggle is on (`?furniture=0` hides it). It is never a decision, so add or move items freely. Parts name a finish (`FINISH` in `scene/furniture.ts`): a material class plus a vertex colour, so a furnished floor costs about fifteen draw calls. Parts flagged `high` (mirrors, the hood, shower heads, glass above 1.20 m) hide while the floor is cut down. An item may set `z` (metres above its level's floor) to sit lower or higher, e.g. cars at street level. `validate_spec.py` warns if an item leaves its room, overlaps another item or blocks a door swing or opening. Wood-look floors come from the spec finishes (`floor_private.rooms`).

## 8. Build-up animation, floor isolation, Review mode

- **Build-up**: a GSAP timeline that raises the site, the cistern, the basement slab and walls, then each level's slab, walls, openings and fixtures in order, and finally the roof kit. A "Build it" button replays it. Respect `prefers-reduced-motion` by jumping to the end state.
- **Isolate a floor**: picking a level lifts every level above it out of the way, cuts that floor's walls down to a **1.20 m section** (`CUT_HEIGHT`) so the furniture shows (the reference look the owner chose), and moves the camera closer. Under reduced motion everything jumps to its end state. The 2D view shows the same level.
- **Review mode**: a toggle that tints every `userData.proposed` mesh (and 2D shape) amber and lists the proposed items in a side panel, grouped by level.

## 9. Look and post-processing

Warm modern palette from the spec's style: warm off-white render, charcoal basalt base, teak-tone composite, dark-bronze frames and guards, planter greens. Use soft shadows, image-based light from a sky dome made in code (`SkyLight`, `scene/SkyLight.tsx`: blue overhead, a pale horizon, warm sand below; nothing downloaded), and the real sun over Praia (see **Sun** above): warm and soft near the horizon, near white when high (a warm high sun turned every sunlit floor orange). Post-processing: ambient occlusion (N8AO), bloom only on real glints (threshold 2.4 in HDR: a sunlit white wall is well above 1, and a low threshold made the whole house glow milky), and **neutral** tone mapping (`ToneMappingMode.NEUTRAL`; the AgX default greyed the render and the teak). The model lab (`furniture-lab.html`) grades the same way. Surfaces: the render has a sand-float relief (`renderBumpTexture`), porcelain and wood-look floors a soft sheen with their joints a hair lower (their own textures as bump maps), and the wood-look planks are a light natural oak. An opened floor's wall tops take the section colour (`palette.section`, like the plan's ink walls; `mergeSolidsTopSplit` puts the walls' upward faces in their own group, which keeps the wall finish while the floor is whole, so sills stay rendered). Furniture: fabric has a sheen (MeshPhysicalMaterial); mirrors, porcelain, screens and chrome reflect a bright painted room (`roomReflectionTexture`, their own `envMap`), not the sky dome, whose sand below the horizon turned indoor mirrors khaki (mirrors hide while a floor is cut, being above 1.20 m); wood is flat-sawn (calm growth rings in stacked cathedral arches; per-row streaks read as corrugated card); rugs are hand-knotted wool with a wobbly diamond lattice and an alpha-tested fringe; bedding drapes over the bed's edges (`drape` in `furniture.ts`); wardrobes have light oak doors with black pulls and dark shadow gaps. On weak devices or phones, use an adaptive quality setting that drops AO first.

Everything is procedural: geometry in code and textures drawn on a canvas once (`scene/textures.ts`: render, basalt, stone-look tiles, wood-look planks, wood grain, fabric, worktop, concrete, asphalt, paving, lawn, soil, roof membrane, solar cells, rug, book spines, hob, AC grille, the room mirrors reflect, and one alpha-tested leaf atlas). They are drawn on the main thread when the scene mounts, so keep each one cheap: a texture that reads its pixels back (`getImageData`) asks for a `readBack` canvas, since a GPU canvas stalls on readback (the basalt took 640 ms). Boxes get UVs in metres (`scene/boxes.ts`), so a texture's `repeat` is 1 / metres per tile and scales match everywhere. Don't fetch HDRIs, models or textures; image-based light may use three's `RoomEnvironment`. Check close-ups in the dev-only lab, which lights like the site (the same `SkyLight`, `scene/SkyLight.tsx`; `env=studio` for the old studio lights): `furniture-lab.html?mode=gallery&group=living` (add `cam=x,y,z&look=x,y,z` to frame one model), `?mode=level&level=0&cam=x,y,z&look=x,y,z` (spec coordinates), `?mode=house`, `?mode=tris`.

## 10. Translation

All UI text and room names come from `src/i18n/locales/en.json` (`rooms.<id>`, `levelNames.<floor name>`, `designs.<id>.levels.<n>`, `landing.*`, `ui.*`). Never hard-code user-facing strings. Design names and summaries come from the spec's `design` block. A level's label is `designs.<id>.levels.<key>` if present (design-1 keeps its "Ground · Mom & Dad" labels there), else `levelNames.<name>` for its name in the overview's `floors` list (`i18n/labels.ts`). Adding Kriolu later means only adding `kea.json` (or the code the family prefers).

## 11. Several designs, the landing page and stages

- **Data flow**: `export_spec.py` writes `index.json` (bundled with the landing page) and one `<id>.json` per exported design. `spec/designs.ts` loads a design with a dynamic import (`import.meta.glob`), turns it into a `Design` (`spec/design.ts`) and caches the promise per id. Everything derived from a design (lot, raster grid, stair, ramp, level models) hangs off that object or is cached in a `WeakMap` keyed by it, so two designs never share geometry.
- **Routing**: `App` reads `?design=`. No parameter, or a design that cannot be opened (draft, unknown, failed to load), shows the landing page (with a notice). Otherwise it loads the design and mounts `<Viewer key={id}>`, so all viewer state starts fresh per design. "All designs" and the cards use real links with `pushState`; browser Back and Forward work.
- **Stages**: `draft` (index only; the card says "being designed" and has no link), `plan` (exported; the viewer is 2D only: no 3D toggle, no "Whole house" chip, the 3D scene chunk is never loaded), `ready` (everything). Exported means stage `plan`/`ready` **and** no validation errors.
- **Tapping a room** (`viewer/RoomInfo.tsx`): on an opened floor in 3D the room names are buttons (`RoomLabels` with `onPick`) and a tap on the floor picks the room under it (`Level`'s `onClick`, ignored when the pointer moved more than a few pixels, i.e. a drag); in 2D each room has an invisible, focusable target (`p-hit`). The card shows the size, the area (`geometry/roomShape.ts`: a rectangle exactly, a "remainder of" region less the other rooms and walls, as "about"), the room's spec `name` when it says more than its label (English, like summaries), `faces`, and whether its geometry is settled or proposed; the room is tinted sun (`mats.picked`, `.p-picked`). `?room=<id>` opens it.
- **Sun** (`geometry/sun.ts`, `viewer/SunPanel.tsx`): NOAA solar position for Praia (see `docs/designs/README.md`, "True north and the sun"), a month and a time-of-day slider (the whole day, 10-minute steps) with Daytime (16:30) and Night (21:00) shortcuts, `?sun=<month>-<HH:MM>`. `HouseScene`'s `sunLight` turns azimuth + `north_angle` into the directional light, sky, fog and hemisphere light (warm and soft low, white and strong high); `HouseContent` is memoised so moving the sun never re-renders the house. After dusk (`dark`, 0 to 1 between 1° and −7° of altitude) a dim, cool moon high in the south-east replaces the sun (they swap while both are dark), the sky turns night blue and the lights come on (`scene/night.ts`): no real lamps, but a shared warm "indoor light" uniform adds a share of each surface's own colour to its emission on furniture, floors and doors (`litIndoors`), and on walls only while a floor is opened (`litWalls`; walls are render on both faces); window glass and lamp shades glow (`glowsAtNight`). A north arrow lies on the ground west of the lot while the panel is open. The room card and the sun panel share the bottom sheet slot, one at a time.
- **Guided tour** (`viewer/tour.ts`, `viewer/TourPanel.tsx`): stops made from the spec, so every 3D design has one: the whole house, then each floor bottom to top (its overview, then the rooms `index.json` lists in `counts.floors[].tour`, in walking order: the living space first, then the nearest room not yet seen), then the house again. While it runs, the stop decides the floor (`selected` is derived from it), the room is tinted, and `HouseScene`'s `focus` closes the camera in on the room's rectangle (steeper than the floor view, to see over the cut walls); `drift` turns the camera slowly while it plays (not with reduced motion). One clock fills the panel's bar and moves on (a stop's time grows with its caption's words); Back / Pause / Next, the arrow keys, Escape to end. A floor button jumps to that floor's stops; tapping a room the tour visits jumps there, paused; any other room, the Plan view, or "Tour" again ends it, leaving the view where it was. The sun panel pauses it. `?tour=1` (the landing card's "Take the tour") starts it.
- **Landing cards** draw the design's ground floor (else its lowest floor above ground) with `LevelDrawing`, after the page has painted, with no animation: the landing page never animates. When the site is first loaded there, the opening (`landing/Opening.tsx`, CSS keyframes) builds the brand in front of it and hands the lockup to the header; the cards' plans are computed once its build is over (`PlansGate`). Counts come from `index.json` (`levels` excludes a floor named `roof`; bedrooms, full bathrooms, half baths and parking spaces come from room ids and the overview's `parking.cars`, see `docs/designs/README.md`; half baths and parking show only when there are some). The viewer's room counts (`viewer/RoomCounts.tsx`) read the same entry's `counts.floors` (each with its `other_rooms`, named after the counts): totals then floor by floor for "Whole house", one floor's counts and rooms otherwise; a card over the 3D model, a sheet above the plan. Both use the `counts.*` strings.
- **Brand**: the landing page is styled only through `--brand-*` custom properties (an interim block at the top of `landing/landing.css`, to be replaced by `src/brand/tokens.css`), and the logo spot is `landing/BrandMark.tsx`.

## Neighbourhood

`scene/elements/Neighbourhood.tsx`, in the **whole-house view only** (an opened floor is seen on its own): placeholder houses on the lots beside, behind and across the street, drawn like a skeleton loading screen (pale, slightly see-through rounded blocks with a slow highlight sweeping across; still under reduced motion), so they give the street life without passing for real buildings. They are not in the spec and carry no measurements: a seeded block per lot (2 to 4 storeys, the ones next door lower so they do not hide the house, sometimes a stepped-back top floor, a stair room and a low street wall). Plus the far sidewalk, the street and sidewalks beyond Site.tsx's ±30 m, ground all round, street lamps on both kerbs, and mango trees along the far kerb. At night the neighbours darken, about half their street windows light up, and the lamps glow over soft pools of light.
