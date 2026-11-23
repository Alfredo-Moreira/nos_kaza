---
name: grill-house
description: Grill the user about the Nôs Kaza house design (site, floors, rooms, openings, materials, systems) and record every settled answer in the house spec under docs/house/. Use when the user wants to describe, refine, or discuss any part of the house, or says "grill" about the house.
disable-model-invocation: true
---

Call the Skill tool with "grilling" and follow its method (design tree, rounds, frontier, a recommended answer per question). This skill adds the house domain and the duty to write the spec.

## Scope of a session

The user may name a scope: `overview`, a floor (`floor 1`), a room (`kitchen`), or a topic (`roof`, `stairs`, `materials`). With no scope, read `docs/house/` and start at the shallowest unsettled branch: overview first, then floors, then rooms.

## The design tree (top-down; a child is only asked once its parent is settled)

1. **Site**: lot size and shape, orientation (where north is), slope, street side, setbacks, climate, views to favour or hide.
2. **House massing**: number of floors, footprint outline, overall style, roof type, terraces and balconies, the main entrance.
3. **Per floor**: floor-to-floor height, ceiling height, slab thickness, the list of rooms, circulation (halls, stairs), how the floor relates to the one below.
4. **Per room**: name and purpose, interior dimensions (width × depth, meters), position on the floor (which walls it shares and with which rooms), ceiling height if it differs, doors (wall, offset, width, swing), windows (wall, offset, width, height, sill height), floor/wall/ceiling finishes, fixed furniture and fixtures, and who uses it.
5. **Cross-cutting**: stairs (type, rise/run, location), exterior materials and colours, structure (wall thickness, columns), wet-room stacking, outdoor spaces, lighting mood for the renders.

## Precision rules

- Units: meters with two decimals. Angles in degrees.
- Coordinates follow the conventions in `docs/house/README.md`. Never invent a convention.
- If the user gives something vague ("a big kitchen"), the question offers concrete options with numbers ("4.00 × 3.50 m, about 14 m², or 5.00 × 4.00 m, about 20 m²").
- Check geometry as you go. Rooms on a floor must fit inside the footprint and must not overlap. Stairs must line up across floors. Wet rooms should stack. When something conflicts, ask about it as a question, and never silently "fix" it.
- Think about the people who live there: parents' mobility (steps, stair steepness, a ground-floor bedroom), sun and heat, privacy. Raise these as questions with recommendations.

## Writing the spec

After each round of answers:

1. Update the matching file: `docs/house/00-overview.md`, or `docs/house/floors/<NN>-<slug>.md` (made from `docs/house/floors/_template.md`).
2. Keep the structured `yaml` block in each file in sync with the prose. The renderer builds from the yaml, and the prose explains why.
3. Mark every field `settled`, `proposed` (your recommendation, not yet confirmed), or `open`. Only `settled` values may be treated as final.
4. Add a dated line to `docs/house/decisions.md` for every settled decision. Record who decided ("me", "Mom", "Dad", "family") when the user says so.
5. Move unresolved items and disagreements to `docs/house/open-questions.md` so they can be discussed with the family.

End the session only when the frontier for the chosen scope is empty and the user confirms. Finish with a short summary of what changed in the spec and what is still open.
