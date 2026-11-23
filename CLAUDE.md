# Nôs Kaza

An interactive 3D/2D website that shows the house we plan to build, so the family can explore it and discuss it.

## Workflow: spec first, code second

1. **Describe**: `/grill-house [scope]` interviews the user and writes settled answers into `docs/house/`.
2. **Discuss**: the family's feedback goes into `docs/house/open-questions.md`, and resolutions go into `docs/house/decisions.md`.
3. **Build**: a planned `build-house` skill (not written yet; it will be created once the site is scaffolded) reads the yaml blocks in `docs/house/` and creates or updates the 3D model and the 2D plan.

Rules:
- Never add house geometry to the code that isn't in the spec. If code needs a value the spec lacks, add it to `open-questions.md` instead of guessing.
- `docs/house/README.md` defines the units and coordinate conventions. Code and spec must both follow it.

## Site requirements

- English UI, fully translatable (i18n from day one; Cape Verdean Creole planned). No hard-coded user-facing strings.
- 3D view is the primary view, and a 2D floor-plan view is also required, both generated from the same spec data.
- Post-processing (e.g. ambient occlusion, bloom, depth of field) is supported.
- Planned stack (not yet scaffolded): Vite + React + TypeScript, React Three Fiber + drei, @react-three/postprocessing, GSAP for scroll/build animations, react-i18next.

## Skills

- `grill-me` / `grilling`: generic interview method (from mattpocock/skills, MIT).
- `grill-house`: house-specific grilling that writes the spec.
