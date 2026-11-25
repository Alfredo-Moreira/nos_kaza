# Nôs Kaza brand

_Proposed 2026-11-23. Every decision on this page is **proposed** until the owner confirms it (see the last section)._

- **Brand board:** [`board.html`](board.html). Open it in a browser and show it to the family.
- **Logo files:** [`logo/`](logo/).
- **Code:** `src/brand/tokens.css` (CSS custom properties) and `src/brand/Logo.tsx` (React component).
- **Favicon:** `public/brand/favicon.svg`.

## Positioning

> **Our house in Cidadela, Praia, before the first block is laid: one place where the whole family can walk through it and talk it over, wherever we are.**

The brand serves a family split between Praia and the US. The parents (65–70) read it first, so plain words, large type and strong contrast are requirements, not style choices. The name is fixed: *Nôs Kaza*, Cape Verdean Creole for "our house".

## Three directions, and why one won

| | Direction | Feel | Colour and type | What it rejects | Why not (or why) |
|---|---|---|---|---|---|
| **A** | **Stone, lime and sun** (chosen) | Warm modern, calm, solid | Basalt ink, limewash white, one sun-yellow accent; a wide sturdy grotesque with a hyperlegible text face | Glossy real-estate marketing, kitsch | **Won.** It is the house itself: the same materials as the 3D model and the real building, so the brand and the model look like one thing. Basalt on lime gives 13.5:1 contrast for the parents. It will still be true once the house is built. |
| B | Morabeza (festive welcome) | Warm, loud, a family party | Praia's painted façades (ochre, sea blue, bougainvillea pink), rounded hand-lettered display | Architectural restraint | Charming, but it drifts into souvenir kitsch. Many saturated colours fight the house's own materials in the 3D view and lower text contrast. |
| C | Planta (the architect's sheet) | Precise, technical | Drafting white or blueprint blue, hairline rules, monospace labels | Sentiment | Reads like a contractor's PDF, not a family home. Thin lines and small labels are hard for the parents to read. |

A borrows from the others: B's warmth survives in the sun accent and the bougainvillea used for Review mode, and C's plan logic survives in the icon style.

## Logo

### The idea

The circumflex on the ô is drawn as a **roof**. The circle is us, and the accent that the name carries becomes a roof over all of us. In the tile, the three parts are the house's materials: a **basalt** block, a **lime-white** ô and a **sun** roof.

### Variants explored (`logo/variants/`)

| # | File | Architecture | Notes |
|---|---|---|---|
| 01 | `01-roof-accent-wordmark.svg` | Wordmark | Hand-built geometric lowercase, roof circumflex. Becomes the wordmark of 03. |
| 02 | `02-plaque-wordmark.svg` | Wordmark | Wide caps NÔS KAZA between two rules, like a cast address plaque. Formal; weak at small sizes. |
| **03** | **`03-tile-lockup.svg`** | **Lockup (letterform-as-symbol + wordmark)** | **Recommended.** The ô as a tile, next to the wordmark. |
| 04 | `04-sun-under-roof-symbol.svg` | Letterform-as-symbol | A solid sun disc under a basalt roof. Warm, but reads as a picture of the sun more than as the letter ô. |
| 05 | `05-nk-shared-stair-monogram.svg` | Monogram | N and K share one stem (the shared stairwell) in sun yellow. The gold stem reads as "I", giving "NIK". |
| 06 | `06-sun-over-flat-roof-lockup.svg` | Symbol + wordmark | The real flat-roofed block with the sun rising behind it. Honest to the building, but the three bands read as a "stack" or menu icon at small sizes. |
| 07 | `07-creole-k-symbol.svg` | Letterform-as-symbol | The Creole K (Portuguese writes *casa*) on a sun tile. Bold, but it loses the meaning of *nôs*. |

**Why 03:** it is the only option that carries the meaning ("our" plus "house"), reads at 16 px, survives one-colour reproduction, and has a natural animation (walls rise, roof lands). The letters are hand-built from circles, straight strokes and one stroked path, so there is no font dependency.

### Production set (`logo/`)

| File | Use |
|---|---|
| `nos-kaza-primary.svg` | Main lockup on light grounds (basalt tile, lime ô, sun roof, basalt name) |
| `nos-kaza-primary-reversed.svg` | On basalt or dark grounds (sun tile, basalt ô, lime name, sun roof). Transparent background. |
| `nos-kaza-primary-one-colour.svg` | One ink (black). The tile is knocked out. |
| `nos-kaza-stacked.svg`, `nos-kaza-stacked-reversed.svg` | Square places: avatars, the gate plaque |
| `nos-kaza-wordmark.svg`, `nos-kaza-wordmark-reversed.svg` | Name only. On light grounds the roof is basalt; on dark grounds it is sun. |
| `nos-kaza-mark.svg`, `nos-kaza-mark-reversed.svg`, `nos-kaza-mark-one-colour.svg` | The tile alone (app icon, avatar) |
| `nos-kaza-favicon.svg` (and `public/brand/favicon.svg`) | Drawn on the 16 px grid. Its built-in `prefers-color-scheme: dark` rule swaps to the sun tile on dark browser chrome. |

The files are drawn with SVG fills plus one stroke (the s, 22 units wide). Before sending to a sign maker or an embroiderer, convert the stroke to outlines (Inkscape or Illustrator: "Stroke to path").

### Usage

- **Clear space:** the height of the roof over the ô, on every side.
- **Minimum size:** main lockup 24 px tall on screen and 12 mm in print; tile 16 px and 8 mm.
- **Grounds:** lime, plaster or basalt. On photos, sit the logo on a basalt band.
- **Never:** stretch, tilt or retype it; drop the accent; put a sun-yellow roof on a white ground (1.72:1, it disappears).

### `Logo.tsx`

`<Logo variant="full" | "mark" | "wordmark" title?>` renders inline SVG with `height="1em"` (override it with CSS), `role="img"` and a `<title>`. Pass `title=""` when visible text already names it; the logo then renders `aria-hidden`. The default title is the brand name, which is the same in every language.

| Part | Colour source |
|---|---|
| Letters | `currentColor` |
| Wordmark roof | `--brand-logo-roof` (light: `currentColor`; dark: sun) |
| Tile, tile ô, tile roof | `--brand-logo-tile`, `--brand-logo-ring`, `--brand-logo-tile-roof` (light: basalt, lime, sun; dark: sun, basalt, basalt) |

The dark values switch automatically under `prefers-color-scheme: dark`, inside any element with `class="brand-dark"`, or with `<html data-theme="dark">`.

## The family name

_Added 2026-11-25 at the owner's request: the family is **Ramos Moreira**. Proposed, like the rest of this page._

The house is *Nôs Kaza*, "our house"; the family name says whose. It signs the brand without changing the logo: the mark stays the same everywhere, and the name sits with it as an endorsement.

- **The signature line:** under the wordmark, starting where its first letter starts (the tile is 22.45% of the lockup's width), in Atkinson Hyperlegible Next 700, muted ink, sentence case: *The Ramos Moreira family* in English, *Família Ramos Moreira* in Kriolu (`brand.family` in the locale files; the name itself is `brand.familyName`, the same in every language). It is never wider than the logo; a longer translation wraps.
- **Where it appears:** the landing page's header, and the family's opening (below). The viewer keeps the plain logo, where space is for the house.
- **Never:** the family name inside the tile or under the roof of the ô, or in a typeface other than the brand's; never all caps.
- **Print** (gate plaque, letterhead), later: the lockup with the signature line set in Atkinson and converted to outlines, with clear space of one roof height as for the logo.

### The family's opening (signature moment)

The first time the landing page opens in a visit, before the page shows, a basalt screen builds the family's name the way the house will be built, under its own sun roof. It is the house's idea told with the family: walls on the ground, a roof over all of us.

| Time | Element | From → to | Ease |
|---|---|---|---|
| 0.10–0.80 s | the ground line (muted lime, as wide as the name and its eaves) | drawn out from the middle (clip) | `power3.out` |
| 0.30–1.44 s | the letters of *Ramos Moreira* (Archivo 800, lime), stagger 0.045 s, 0.6 s each | rise out of the ground line (clipped at it), like walls | `power4.out` |
| 1.15–1.70 s | the sun roof over the name: a low gable with plumb-cut eaves, drawn like the logo's roof | y −60, opacity 0 → y 0, opacity 1 (opaque by 45%) | `power3.out` |
| 1.40–2.00 s | the place line under the ground: *Our house in Cidadela, Praia* (`app.tagline`) | y +12, opacity 0 → settled | `power4.out` |
| 2.30–3.05 s | the whole screen | lifts away like a curtain (y −100%) while the landing page's own opening starts under it | `power2.inOut` |

- **Play rules:** once per visit (a session flag), only on the landing page, before its own opening (which waits for the curtain to lift). The basalt screen holds until the fonts and the cards' plans are in (at most 1.5 s), so the name is built without a stutter; the times in the table count from then. The first key, press, wheel or touch lifts the curtain at once; a second one ends it. The page under it never scrolls while it is up. The exact timeline lives in `src/landing/FamilyIntro.tsx` (`FAMILY_INTRO`).
- **Reduced motion:** it never shows; the landing page appears at once, as before.
- **Colours:** basalt ground (the `brand-dark` band), lime letters (13.52:1), the sun roof as a fill, muted lime ground line and place line (7.46:1).
- **Dev only:** `?intro=replay` plays it again in `npm run dev`; `?intro=1.5` holds it at 1.5 s, for screenshots.

## Colour

Eight colours, named after materials. Text pairs aim for AAA (7:1).

| Name | Hex | Role |
|---|---|---|
| Basalt | `#24262A` | Text, dark grounds, the tile |
| Lime | `#F3F2ED` | Page background (limewash). Near-neutral, not cream. |
| Plaster | `#FCFBF8` | Panels and cards |
| Sun | `#F2AE2F` | The one accent: primary buttons, the roof, highlights. **Fill only.** |
| Teak | `#9C6B45` | Wood in illustrations. Never text. |
| Leaf | `#3D6B3B` | Gardens, success |
| Sea | `#1F5C86` | Links, water, focus ring |
| Bougainvillea | `#B23A7C` | Review mode only (replaces today's amber, which would clash with Sun) |

### Contrast (WCAG 2.x, computed)

| Text | Background | Ratio | Use |
|---|---|---|---|
| Basalt `#24262A` | Lime `#F3F2ED` | 13.52:1 AAA | All text |
| Basalt | Plaster `#FCFBF8` | 14.64:1 AAA | Text on panels |
| Muted `#4A4B48` | Lime / Plaster | 7.83 / 8.49:1 AAA | Second-level text |
| Basalt | Sun `#F2AE2F` | 7.85:1 AAA | Text on primary buttons |
| Lime | Basalt | 13.52:1 AAA | Text on dark bands |
| Sun | Basalt | 7.85:1 AAA | Sun text or roof on basalt |
| Muted dark `#B8B6AE` | Basalt | 7.46:1 AAA | Second-level text on dark bands |
| Sea `#1F5C86` | Lime | 6.39:1 AA | Links |
| Accent ink `#8A5A00` | Lime | 5.29:1 AA | Sun-family text or thin lines on light |
| Leaf `#3D6B3B` | Lime | 5.57:1 AA | Success text |
| Danger `#B3261E` | Lime | 5.83:1 AA | Errors |
| Bougainvillea `#B23A7C` | Lime | 4.94:1 AA | Review-mode labels |
| Plaster | Bougainvillea | 5.36:1 AA | Text on Review badges |
| Strong line `#8A877E` | Lime | 3.20:1 (UI 3:1) | Input borders, chips |
| Line `#D3D0C7` | Lime | 1.38:1 | Decorative dividers only |
| Teak | Lime | 4.07:1 | Not for text |
| **Sun** | **Lime** | **1.72:1 Fails** | **Never for text or thin lines** |

**Dark scheme** (`prefers-color-scheme: dark`): bg `#1C1E21`, surface `#26292D`, ink `#ECEAE3` (13.88:1 and 12.14:1), muted `#B8B6AE` (8.23:1), link `#7FB3DB` (7.46:1), sun on bg 8.65:1, strong line `#7A7871` (3.78:1).

Critical signals never rely on colour alone. Review mode uses a badge or outline as well as the pink.

## Typography

| Role | Family | Weights | Notes |
|---|---|---|---|
| Display | **Archivo**, expanded (`font-stretch: 118%`, range 112–125%) | 700, 800 | Wide, open letters read well at a distance, like a cast plaque. Fallback: Helvetica Neue, Arial. |
| Text | **Atkinson Hyperlegible Next** | 400, 700, italic 400 | Designed with the Braille Institute for low-vision readers; I l 1 and O 0 are easy to tell apart. Fallback: system-ui. |
| Dimensions | Atkinson Hyperlegible Mono | 400–600 | Plan dimensions and measurements only, never as decoration. |

All three cover Latin Extended, so every Portuguese and Creole accent is there (á à â ã ç é ê í ó ô õ ú ñ). All three are open source (OFL) and free on the web.

**Google Fonts URL:**

```
https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@112..125,700..800&family=Atkinson+Hyperlegible+Next:ital,wght@0,400..700;1,400&family=Atkinson+Hyperlegible+Mono:wght@400..600&display=swap
```

### Scale (root 16 px; nothing below 16 px)

| Token | Size | Line height | Face | Use |
|---|---|---|---|---|
| `--brand-text-display` | 44–88 px fluid | 1.0 | Archivo 800 | Hero |
| `--brand-text-3xl` | 44 px | 1.1 | Archivo 800 | Page title |
| `--brand-text-2xl` | 35 px | 1.12 | Archivo 800 | Section |
| `--brand-text-xl` | 28 px | 1.15 | Archivo 800 | Floor names |
| `--brand-text-lg` | 22 px | 1.5 | Atkinson 400 | Lead paragraph, room names |
| `--brand-text-base` | 18 px | 1.6 | Atkinson 400 / 700 | Body, buttons |
| `--brand-text-sm` | 16 px | 1.45 | Atkinson / Mono | Captions, labels, dimensions |

Rules: sentence case everywhere, no all-caps labels, line length 62 characters at most, touch targets 48 px or more.

## Imagery

- **The house is the picture.** Use renders of the real 3D model, not stock photos or AI images of other houses. The default is noon light, and the sunset preset is for warm moments.
- **Framing:** wide three-quarter views of the whole house, or a cut-away floor seen from above with room labels. Keep it calm, with no lens flares or tilted dramatic angles.
- **Illustration:** flat shapes in the material colours (basalt, lime, teak, leaf, sun), no outlines and no gradients, as in the gate scene on the board.
- **Pattern (optional, later):** Praia's basalt-and-limestone *calçada* waves could become a supporting pattern for print. Not used yet.

## Iconography

- Outline icons on a 24 px grid with a 2 px stroke, square caps and mitred joins, so they match the logo's plumb-cut roof and flat terminals. Colour comes from `currentColor`.
- Lucide (ISC licence) is the base set, with custom icons drawn in plan language when needed (stair, ramp, door swing, tank).
- Icons always sit next to a text label. Icon-only buttons need an accessible name.

## Motion: "built, not bounced"

Things arrive the way the house will be built: they rise from the ground and settle, the roof comes last, and nothing bounces.

### Tokens

| Token | Value | GSAP equivalent | Use |
|---|---|---|---|
| `--brand-ease-settle` | `cubic-bezier(0.22, 1, 0.36, 1)` | `power4.out` | Things arriving: rise, appear, open |
| (roof landing) | `cubic-bezier(0.25, 1, 0.5, 1)` | `power3.out` | Roofs and anything that comes down |
| `--brand-ease-move` | `cubic-bezier(0.65, 0, 0.35, 1)` | `power2.inOut` | Camera moves, view changes (3D ↔ 2D) |
| `--brand-ease-leave` | `cubic-bezier(0.32, 0, 0.67, 0)` | `power2.in` | Things leaving |
| `--brand-dur-fast` | 160 ms | | Press, hover, toggle |
| `--brand-dur-base` | 280 ms | | Panels, menus, tooltips |
| `--brand-dur-slow` | 600 ms | | 3D ↔ 2D, isolate a floor |
| `--brand-dur-camera` | 1200 ms | | Camera moves |
| `--brand-dur-intro` | 3300 ms | | Landing opening, total (logo, headline, plans drawn, sun roof last) |
| `--brand-dur-family` | 3050 ms | | The family's opening before it (name built, roof lands, the curtain lifts) |

Never use `back`, `elastic` or `bounce` easings, and never rotate, scale up from zero, or flash.

### Logo intro (signature moment)

Targets in `Logo.tsx`: `.nk-tile` (the whole tile), `.nk-tile-roof`, `.nk-letter[data-index="0..6"]` (n, o, s, k, a, z, a), `.nk-roof` (the wordmark's roof). Their positioning transforms live on parent groups, so these elements are free to animate. Units are SVG user units in the wordmark (x-height = 100); the tile's children are in tile units (tile = 240).

| Time | Element | From → to | Ease |
|---|---|---|---|
| 0.00–0.50 s | `.nk-tile` | y +60, opacity 0 → y 0, opacity 1 | `power4.out` |
| 0.15–0.95 s | `.nk-letter`, stagger 0.05 s left to right, 0.5 s each | y +170 → 0, **clipped at the baseline** (clip rect from y −420 to y +3 on `.nk-word`), so letters grow out of the ground like walls | `power4.out` |
| 2.75–3.30 s | `.nk-roof` and `.nk-tile-roof` together, 0.55 s, after the plans are drawn (revised 2026-11-24) | y −70, opacity 0 → y 0, opacity 1 (opacity is full by 45%) | `power3.out` |
| 1.40 s | | Everything still. No loop, no idle animation. | |

- **Play rules (revised 2026-11-24, owner's request):** play on every open of the landing page as one ~3.3 s sequence: logo walls rise, headline line by line, each design's plan drawn like an architect's sketch, then the sun roof lands. Skip to the end on any click, key, scroll or touch; never block interaction. The exact timeline lives in `src/landing/entrance.ts`.
- **Optional hand-off:** if the intro is a full-screen overlay, the logo then moves into the header slot (FLIP) over 0.6 s with `power2.inOut`.
- **Reduced motion** (`prefers-reduced-motion: reduce`): no transforms. Show the final state at once, or at most fade the whole logo in over 200 ms.
- `board.html` contains a working CSS version of this timeline (the hero and "Play it again").

### Interface and 3D

- **Ground first, roof last:** the build-up animation keeps building order (garage, floors, roof). Floors rise with `power4.out`, 0.6 s each, staggered about 0.25 s, and the roof lands with `power3.out`.
- **One thing at a time:** one movement at a time and nothing loops. Hover and press take 160 ms; panels 280 ms.
- **Camera:** moves take 1.2 s with `power2.inOut`. Never auto-rotate.
- **Light:** the noon ↔ sunset change is the only slow motion (2–4 s, `sine.inOut`) and only happens when someone asks for it.
- **Reduced motion:** the build-up shows the finished house, camera moves become cuts, and panels appear without sliding.

## Decisions for you to confirm

1. **Direction:** "Stone, lime and sun" (vs Morabeza or Planta).
2. **Logo:** variant 03, the ô tile plus roof-accent wordmark (vs 01, 02 and 04–07 in `logo/variants/`).
3. **Pitched roof on a flat-roofed house:** the logo's roof is a symbol, not the real flat roof. OK?
4. **Accent:** Sun `#F2AE2F` as the only accent. Review mode moves from amber to Bougainvillea `#B23A7C` so the two never get confused.
5. **Fonts:** Archivo (expanded) plus Atkinson Hyperlegible Next, replacing Bricolage Grotesque, Public Sans and IBM Plex Mono.
6. **Text size:** 18 px body, 16 px minimum. Test on the parents' own phones.
7. **Dark mode:** follow the device (as specified), or always light?
8. **Landing opening:** ~3.3 s on every open (owner asked for it, 2026-11-24). Confirm it feels right on the family's phones.
9. **Colour names:** English for now. If you want Creole names, supply the Kriolu words (we did not guess spellings).
10. **Gate plaque:** engraved basalt or painted metal, and whether to include a house number (none is in the spec).
