/**
 * Nôs Kaza logo (brand proposal: docs/brand/brand.md). The geometry is the same
 * hand-built drawing as docs/brand/logo/*.svg; edit both together.
 *
 * Size it with CSS (default height 1em, width follows the aspect ratio).
 * Colours follow the ground it sits on:
 *   letters          currentColor
 *   wordmark roof    --brand-logo-roof       (falls back to currentColor)
 *   tile             --brand-logo-tile       (basalt on light grounds, sun on dark)
 *   tile ô           --brand-logo-ring       (lime on light grounds, basalt on dark)
 *   tile roof        --brand-logo-tile-roof  (sun on light grounds, basalt on dark)
 * Animation hooks: .nk-tile, .nk-tile-bg, .nk-tile-o, .nk-tile-roof, .nk-word,
 * .nk-letter[data-letter][data-index], .nk-roof (see "Motion" in brand.md).
 * `ground` clips .nk-word at the baseline so letters can rise out of it (the intro).
 */
import { useId } from "react";

type LogoVariant = "full" | "mark" | "wordmark";

/** Lowercase "nôs kaza": x-height 100, stems 22, baseline at y = 0. */
const LETTERS: ReadonlyArray<{ letter: string; fills: string[]; stroke?: string }> = [
  { letter: "n", fills: ["M0 -100H22V0H0Z", "M0 -58A45 45 0 0 1 90 -58H68A23 23 0 0 0 22 -58Z", "M68 -59H90V0H68Z"] },
  { letter: "o", fills: ["M105 -50A53 53 0 1 0 211 -50A53 53 0 1 0 105 -50ZM127 -50A31 31 0 1 0 189 -50A31 31 0 1 0 127 -50Z"] },
  { letter: "s", fills: [], stroke: "M289.4 -78.8A26.5 20 0 1 0 264.5 -52A28.5 22 0 1 1 237.7 -22.5" },
  { letter: "k", fills: ["M350 -150H372V0H350Z", "M401.5 -100L430.5 -100L361 -19.4L361 -53Z", "M380.8 -59.1L396.2 -77.1L436.4 0L411.6 0Z"] },
  { letter: "a", fills: ["M442.4 -50A53 53 0 1 0 548.4 -50A53 53 0 1 0 442.4 -50ZM464.4 -50A31 31 0 1 0 526.4 -50A31 31 0 1 0 464.4 -50Z", "M526.4 -100H548.4V0H526.4Z"] },
  { letter: "z", fills: ["M563.4 -100L643.4 -100L643.4 -78L592.1 -22L643.4 -22L643.4 0L563.4 0L563.4 -22L614.7 -78L563.4 -78Z"] },
  { letter: "a", fills: ["M657.4 -50A53 53 0 1 0 763.4 -50A53 53 0 1 0 657.4 -50ZM679.4 -50A31 31 0 1 0 741.4 -50A31 31 0 1 0 679.4 -50Z", "M741.4 -100H763.4V0H741.4Z"] },
];
/** The circumflex over the ô, drawn as a roof with plumb-cut eaves. */
const ROOF = "M101 -139.1L158 -172L215 -139.1L215 -113.7L158 -146.6L101 -113.7Z";
const STEM = 22;

/** The tile (240 x 240): a basalt block, the ô in lime, the roof in sun. */
const TILE = {
  bg: "M34 0H206A34 34 0 0 1 240 34V206A34 34 0 0 1 206 240H34A34 34 0 0 1 0 206V34A34 34 0 0 1 34 0Z",
  ring: "M60 159.3A60 60 0 1 0 180 159.3A60 60 0 1 0 60 159.3ZM86 159.3A34 34 0 1 0 154 159.3A34 34 0 1 0 86 159.3Z",
  roof: "M53 55.1L120 21L187 55.1L187 84.3L120 50.2L53 84.3Z",
};

const WORD = { top: -172, height: 175, width: 763.4 };
const TILE_SIZE = 240;
const LOCKUP_OFFSET = 221; // tile height + gap, in wordmark units
const TILE_IN_LOCKUP = 0.72917; // tile scale inside the full lockup

const VIEWBOX: Record<LogoVariant, string> = {
  full: `0 ${WORD.top} ${LOCKUP_OFFSET + WORD.width} ${WORD.height}`,
  wordmark: `0 ${WORD.top} ${WORD.width} ${WORD.height}`,
  mark: `0 0 ${TILE_SIZE} ${TILE_SIZE}`,
};

/** Positioning lives on an outer group so .nk-tile and .nk-word stay free to animate. */
function Tile({ transform }: { transform?: string }) {
  return (
    <g transform={transform}>
      <g className="nk-tile">
        <path className="nk-tile-bg" d={TILE.bg} style={{ fill: "var(--brand-logo-tile, #24262A)" }} />
        <path className="nk-tile-o" d={TILE.ring} fillRule="evenodd" style={{ fill: "var(--brand-logo-ring, #F3F2ED)" }} />
        <path className="nk-tile-roof" d={TILE.roof} style={{ fill: "var(--brand-logo-tile-roof, #F2AE2F)" }} />
      </g>
    </g>
  );
}

/** The intro's ground line: a clip from y -420 to y +3 (just under the baseline), in wordmark units. */
const GROUND = { x: -20, y: -420, width: 820, height: 423 };

function Word({ transform, clipId }: { transform?: string; clipId?: string }) {
  return (
    <g transform={transform}>
      {clipId && (
        <clipPath id={clipId}>
          <rect {...GROUND} />
        </clipPath>
      )}
      <g className="nk-word" fill="currentColor" clipPath={clipId ? `url(#${clipId})` : undefined}>
        {LETTERS.map(({ letter, fills, stroke }, index) => (
          <g key={index} className="nk-letter" data-letter={letter} data-index={index}>
            {fills.map((d) => (
              <path key={d} d={d} fillRule="evenodd" />
            ))}
            {stroke && <path d={stroke} fill="none" stroke="currentColor" strokeWidth={STEM} />}
          </g>
        ))}
        <path className="nk-roof" d={ROOF} style={{ fill: "var(--brand-logo-roof, currentColor)" }} />
      </g>
    </g>
  );
}

/**
 * The Nôs Kaza logo. `title` is the accessible name (defaults to the brand
 * name, which is the same in every language); pass `title=""` when the logo
 * sits next to visible text that already names it.
 */
export function Logo({ variant = "full", title, ground = false }: { variant?: LogoVariant; title?: string; ground?: boolean }) {
  const titleId = useId();
  const clipId = ground ? `${titleId}-ground` : undefined;
  const label = title ?? "Nôs Kaza";
  const decorative = label === "";
  return (
    <svg
      className={`nk-logo nk-logo--${variant}`}
      viewBox={VIEWBOX[variant]}
      height="1em"
      role={decorative ? undefined : "img"}
      aria-labelledby={decorative ? undefined : titleId}
      aria-hidden={decorative ? true : undefined}
      focusable="false"
      xmlns="http://www.w3.org/2000/svg"
    >
      {!decorative && <title id={titleId}>{label}</title>}
      {variant === "mark" && <Tile />}
      {variant === "full" && <Tile transform={`translate(0 ${WORD.top}) scale(${TILE_IN_LOCKUP})`} />}
      {variant === "full" && <Word transform={`translate(${LOCKUP_OFFSET} 0)`} clipId={clipId} />}
      {variant === "wordmark" && <Word clipId={clipId} />}
    </svg>
  );
}
