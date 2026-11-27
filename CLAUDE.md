# Nôs Kaza

An interactive 3D/2D website that shows the house we plan to build, so the family can explore it and discuss it.

## Workflow: spec first, code second

The family compares several **house designs**. Each lives in `docs/designs/<id>/` (e.g. `design-1`), with its own overview, floors, staging, decisions and open questions. Research shared by every design is in `docs/research/`.

1. **Describe**: `/grill-house <design id> [scope]` interviews the user and writes settled answers into `docs/designs/<id>/`.
2. **Discuss**: the family's feedback goes into `docs/designs/<id>/open-questions.md`, and resolutions go into `docs/designs/<id>/decisions.md`.
3. **Build**: `/build-house` validates every design, exports each one to `src/data/designs/<id>.json` (plus `src/data/designs/index.json` for the landing page), and creates or updates the 3D model and the 2D plans.

Rules:
- Never add house geometry to the code that isn't in the spec. If code needs a value the spec lacks, add it to that design's `open-questions.md` instead of guessing.
- `docs/designs/README.md` defines the units, coordinate conventions and design stages. Code and spec must both follow it.
- A design's `stage` (in its overview's `design` block) decides how far the site takes it: `draft` is listed on the landing page only, `plan` gets 2D floor plans only, `ready` gets 3D and 2D. A draft never blocks the other designs.

## Site requirements

- English UI, fully translatable (i18n from day one; Cape Verdean Creole planned). No hard-coded user-facing strings.
- A landing page lists every design (`?design=<id>` opens one). It is written for the owner's parents (65–70) first: large type, plain words, works on a phone.
- 3D view is the primary view, and a 2D floor-plan view is also required, both generated from the same spec data.
- Post-processing (e.g. ambient occlusion, bloom, depth of field) is supported.
- Planned stack (not yet scaffolded): Vite + React + TypeScript, React Three Fiber + drei, @react-three/postprocessing, GSAP for scroll/build animations, react-i18next.

## Deploy

- The site is deployed to the homelab NAS from `deploy/homelab/` (README, "Deploying to the homelab NAS"): `build-and-push.sh` builds a multi-arch nginx image and pushes it to the private registry; deploying is pasting `docker-compose.homelab.yml` into the UGOS Docker UI. The NAS never builds, and nothing is published on it: Zoraxy reaches `nos-kaza:8080` on `internal_public_apps`.
- New third-party origins (fonts, scripts, APIs) must be added to the Content-Security-Policy in `deploy/homelab/nginx.conf`, or the deployed site blocks them.

## Skills

- `grill-me` / `grilling`: generic interview method (from mattpocock/skills, MIT).
- `grill-house`: house-specific grilling that writes the spec.
- `build-house`: validates the designs, exports them to `src/data/designs/`, and builds/updates the site from them.
- 3D and animation references, used by `build-house` while writing site code (vetted 2026-11-23, MIT):
  - From CloudAI-X/threejs-skills (three.js r186, R3F 9.8 / React 19, drei 10.7): `threejs-react-three-fiber`, `threejs-geometry`, `threejs-materials`, `threejs-textures`, `threejs-lighting`, `threejs-postprocessing`, `threejs-interaction`, `threejs-performance`.
  - Official GSAP skills from greensock/gsap-skills (aed9cfd): `gsap-core`, `gsap-timeline`, `gsap-scrolltrigger`, `gsap-react` (useGSAP, cleanup), `gsap-plugins`, `gsap-performance`, `gsap-utils`. These replaced the community `gsap-scrolltrigger` copy.
- Landing page design: `frontend-design` (anthropics/skills, Apache-2.0, vetted 2026-11-23).
- Animation craft (vetted 2026-11-25, MIT, each folder keeps its LICENSE):
  - From emilkowalski/skill (64eb3de), Emil Kowalski's animation philosophy: `emil-design-eng`, `animate`, `choreograph`, `animation-performance`, `review-animations`, `remove-animations`.
  - Motion (formerly Framer Motion) from secondsky/claude-skills (14966c3): `motion`. Only the guidance, references and templates are installed, not its setup scripts.
  - Use: CSS animations for motion that plays while the page is busy loading (the landing page's opening); Motion for springs, gestures, exit and shared-layout animations; GSAP for the 3D viewer's build-up timeline.
- Branding (rampstackco/claude-skills, MIT, vetted 2026-11-23): `brand-ideation` (mood and direction), `brand-identity` (logo, colour, type, imagery, motion system), `logo-design` (logo variants with specs).

## Site v1 decisions (2026-11-23)

- The first `build-house` run scaffolds the site; later runs only update it.
- v1 = full 3D house (all levels, walls with real openings, slabs, stairs, ramp, balconies, pergola, roof kit), orbit controls, isolate-a-floor, a 2D plan toggle, a build-up animation (garage, then each floor, then the roof), and post-processing (soft shadows, AO). The two light presets were later replaced by the real sun over Praia (month and time of day, 2026-11-27).
- `proposed` values render normally, with a **Review mode** switch that highlights them. `open` values are skipped.
- Testing stays light: tests for the bundled scripts plus one end-to-end spec-change test.
