---
name: grill-house
description: Grill the user about one Nôs Kaza house design (site, floors, rooms, openings, materials, systems) and record every settled answer in that design's spec under docs/designs/<id>/. Use when the user wants to describe, refine, or discuss any part of a house design, start a new design, or says "grill" about the house.
disable-model-invocation: true
---

Call the Skill tool with "grilling" and follow its method (design tree, rounds, frontier, a recommended answer per question). This skill adds the house domain and the duty to write the spec.

## Scope of a session

The scope names **the design first**, then optionally a part of it: `/grill-house design-2`, `/grill-house design-1 floor 1`, `/grill-house design-2 kitchen`. Parts are `overview`, a floor (`floor 1`), a room (`kitchen`), or a topic (`roof`, `stairs`, `materials`).

- If no design is named and more than one exists in `docs/designs/`, ask which one (or whether to start a new one). Never write into a design the user didn't pick.
- With no part named, read `docs/designs/<id>/` and start at the shallowest unsettled branch: overview first, then floors, then rooms.
- **A new design** gets the next free id (`design-3`, ...) unless the user names one. Create `docs/designs/<id>/` with `00-overview.md` (its yaml starts with the `design` block from `docs/designs/README.md`, at `stage: draft`), `decisions.md` and `open-questions.md`. Designs are independent: when the user says "same as design 1", copy the values into this design's files rather than referring to the other design.
- **Stage**: keep the design at `draft` while it is being described. When every floor has its rooms, ask whether to move it to `plan` (the family reviews 2D floor plans), and later to `ready` (3D too). Record the change in `decisions.md`.

## The design tree (top-down; a child is only asked once its parent is settled)

1. **Site**: lot size and shape, orientation (where north is), slope, street side, setbacks, climate, views to favour or hide.
2. **House massing**: number of floors, footprint outline, overall style, roof type, terraces and balconies, the main entrance.
3. **Per floor**: floor-to-floor height, ceiling height, slab thickness, the list of rooms, circulation (halls, stairs), how the floor relates to the one below.
4. **Per room**: name and purpose, interior dimensions (width × depth, meters), position on the floor (which walls it shares and with which rooms), ceiling height if it differs, doors (wall, offset, width, swing), windows (wall, offset, width, height, sill height), floor/wall/ceiling finishes, fixed furniture and fixtures, and who uses it.
5. **Cross-cutting**: stairs (type, rise/run, location), exterior materials and colours, structure (wall thickness, columns), wet-room stacking, outdoor spaces, lighting mood for the renders.

## Precision rules

- Units: meters with two decimals. Angles in degrees.
- Coordinates follow the conventions in `docs/designs/README.md`. Never invent a convention.
- Room ids follow the README's patterns (`bedroom_2`, `main_bath`, `guest_wc`, ...) so the landing page counts bedrooms and bathrooms correctly.
- If the user gives something vague ("a big kitchen"), the question offers concrete options with numbers ("4.00 × 3.50 m, about 14 m², or 5.00 × 4.00 m, about 20 m²").
- Check geometry as you go. Rooms on a floor must fit inside the footprint and must not overlap. Stairs must line up across floors. Wet rooms should stack. When something conflicts, ask about it as a question, and never silently "fix" it.
- Think about the people who live there: parents' mobility (steps, stair steepness, a ground-floor bedroom), sun and heat, privacy. Raise these as questions with recommendations.

## Writing the spec

After each round of answers:

1. Update the matching file in the chosen design: `docs/designs/<id>/00-overview.md`, or `docs/designs/<id>/floors/<NN>-<slug>.md` (made from `docs/designs/_template.md`). Keep the overview's `floors` list in step with the floor files, with a `name` per level (`ground`, `main`, `upper`, `roof`, ...).
2. Keep the structured `yaml` block in each file in sync with the prose. The renderer builds from the yaml, and the prose explains why.
3. Mark every field `settled`, `proposed` (your recommendation, not yet confirmed), or `open`. Only `settled` values may be treated as final.
4. Add a dated line to `docs/designs/<id>/decisions.md` for every settled decision. Record who decided ("me", "Mom", "Dad", "family") when the user says so.
5. Move unresolved items and disagreements to `docs/designs/<id>/open-questions.md` so they can be discussed with the family. Background research that applies to every design goes in `docs/research/`.
6. Run `python3 .claude/skills/build-house/scripts/validate_spec.py . --design <id>` and fix or ask about any `ERROR` in what you wrote.

End the session only when the frontier for the chosen scope is empty and the user confirms. Finish with a short summary of what changed in the spec and what is still open.
