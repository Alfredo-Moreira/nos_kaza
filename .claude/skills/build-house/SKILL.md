---
name: build-house
description: Turn the Nôs Kaza house designs (docs/designs/<id>/) into the website's landing page, 3D models and 2D floor plans, and keep the site in sync after the spec changes. Validates each design, exports it to src/data/designs/<id>.json plus an index for the landing page, scaffolds the Vite + React Three Fiber site on first run, then builds or updates walls, openings, stairs, ramp, balconies, pergola, roof kit, the 2D plan, the build-up animation and Review mode. Use whenever the user asks to build, render, regenerate or update the house, the 3D model, a floor, a room or the floor plans, or after a /grill-house session changed the spec, even if they don't say "build-house".
---

# Build the house from the spec

The family describes one or more house designs in `docs/designs/<id>/` (through `/grill-house`). This skill makes the website show exactly that, no more and no less. The spec is the single source of truth: if the site and the spec disagree, the site is wrong.

Each design has a `stage` (its overview's `design` block, see `docs/designs/README.md`): `draft` designs are listed on the landing page only, `plan` designs get 2D floor plans only, and `ready` designs get the 3D model and 2D plans. Never build 3D for a `plan` design; never fail the build because of a draft.

## Ground rules

- **Never invent geometry.** Every measurement on screen comes from the design's `src/data/designs/<id>.json`, which is generated from its spec. If the code needs a number the spec doesn't have, stop and ask the user (or add it to that design's `open-questions.md`) instead of guessing. Don't assume one design's features exist in another (a ramp, a shared stair, a garage level): read them from the design and skip what it lacks. A guessed wall shown to the parents becomes a "decision" nobody made.
- **Don't edit the spec to make the code easier.** Spec changes go through the user. If you find a real conflict (two rooms overlap, a door runs past its wall), report it and suggest `/grill-house` for that floor.
- **Respect status.** `open` is skipped. `proposed` renders normally but is tagged for Review mode. Only `settled` is final.
- **English UI, translated into Kriolu.** Every user-facing string goes through i18n (see the architecture reference). Room names come from `rooms.<id>` keys. Every key in `src/i18n/locales/en.json` must also exist in `kea.json` (Kriolu, Santiago variety, ALUPEC spelling); new Kriolu words are drafts, so add them to `docs/i18n/kriolu-glossary.md` for the parents to confirm.

## Workflow

1. **Validate.** Run `python3 .claude/skills/build-house/scripts/validate_spec.py .` (every design, one report each) or add `--design <id>` for one.
   - `ERROR` lines in a `plan` or `ready` design stop that design's build. Show them to the user in plain words and suggest how to resolve them. A draft's errors are reported but don't block anything (it is still being described).
   - One design's errors never stop another design from being built.
   - `WARNING` lines (e.g. a bathroom that doesn't stack over a wet room below) don't block. Mention them once.
   - Note the settled / proposed / open counts for your summary.
2. **Export.** Run `python3 .claude/skills/build-house/scripts/export_spec.py .` (or `npm run spec` for both steps). It writes `src/data/designs/<id>.json` for each valid `plan` or `ready` design and `src/data/designs/index.json` listing every design. Check `git diff --stat src/data/designs/` to see what the spec change actually touched, and scope your code work to that.
3. **Scaffold (first run only).** If there is no `package.json`, create the site exactly as laid out in `references/architecture.md` (stack, folders, scripts). Read that file before writing any site code on every run. It holds the coordinate mapping, the wall-merging approach, unwalled zones, and the animation and Review-mode design.
4. **Build or update.** Implement what the changed data needs, following the architecture reference. For three.js, React Three Fiber, materials, lighting, post-processing, interaction and performance questions, consult the installed `threejs-*` skills. For animation, consult the official GSAP skills: `gsap-react` (useGSAP and cleanup), `gsap-timeline`, `gsap-scrolltrigger` and `gsap-performance`. Prefer extending a generic element (walls from any room list) over special-casing one room. The next spec change should "just work".
5. **Verify.** Run `npm test`, `npm run typecheck` and `npm run build`. All must pass. Then look at it, using the `run` skill or Chrome. If the Chrome extension isn't connected, use `scripts/screenshot.sh` against `npx vite preview` (the production build) with URL options such as `?design=design-1&floor=1&review=1` (no `design` shows the landing page):
   - Check the console for errors.
   - Screenshot the landing page, the full house, one isolated floor, and the 2D plan of a changed floor.
   - Headless Chrome will not make a window narrower than 500 px. For phone widths, load the page in a 390 px wide `<iframe>` and screenshot that.
   - Compare against the spec numbers for anything that changed. For example, measure a changed room in the 2D plan.

   Report what you checked and what you couldn't check.
6. **Summarize** for the user in plain language: what changed on screen, anything the spec left `open` that the site therefore skips, and the warnings. Commit only when the user asks.

## When the spec gains something new

New concepts appear as the family keeps grilling (a new fixture type, a new outdoor element, a new field). Handle them in this order:
1. Add the type to `src/spec/types.ts`.
2. Render it generically from its data.
3. Add its translation keys to `en.json` **and** `kea.json` (plus a glossary line for each new Kriolu word). `npm test` fails if any room or level has no English name, or if any English key has no Kriolu one.
4. Show it in the 2D plan if it has a footprint.

If the new concept's meaning is unclear from the spec text, ask. Don't interpret creatively.

## Files in this skill

- `scripts/validate_spec.py [root] [--design <id>]`: per design: the `design` block, overlaps, lot bounds (from each design's own lot), openings vs wall length, yaml parse errors, wet-room stacking warnings, status counts. Exit 1 when a `plan`/`ready` design (or the one picked with `--design`) has errors.
- `scripts/export_spec.py [root] [out_dir]`: each valid `plan`/`ready` design to `src/data/designs/<id>.json`, and `index.json` with every design's id, name, summary, stage, `exported` flag and room counts for the whole house and each floor (deterministic, levels ordered bottom to top, `{value, status}` kept). Drafts and invalid designs are index-only; stale files are removed. Exit 1 when a `plan`/`ready` design was skipped.
- `scripts/spec_lib.py`: shared loading helpers.
- `scripts/screenshot.sh`: headless Chrome screenshot + console errors (fallback for verification).
- `references/architecture.md`: site layout and rendering rules. **Read before writing site code.**
- `docs/designs/<id>/staging.md` (in the repo, not the skill): illustrative furniture. Not decisions. Keep it consistent with the spec, and re-run the validator after editing it.
- `tests/test_scripts.py`: tests for the two scripts, including multi-design, draft and plan-stage handling. `npm test` runs them together with the site's own tests (`tests/*.test.ts`, e.g. the spec text parsers). Run it after changing the scripts or `src/spec/`.
