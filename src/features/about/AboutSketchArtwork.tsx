import type { SVGProps } from 'react'

/**
 * Clean interlocking jagged torn-paper edge profile spanning 0..1000 vertically.
 * When closed, the left and right sheets meet flush along this exact seam.
 */
const CENTER_TEAR_POINTS =
  'L512 72 L494 148 L516 226 L491 304 L518 386 L492 468 L520 548 L490 628 L515 710 L492 792 L514 872 L495 944 L504 1000'

export function TearSheetHalf({ side }: { side: 'left' | 'right' }) {
  if (side === 'left') {
    return (
      <svg
        viewBox="0 0 540 1000"
        preserveAspectRatio="none"
        fill="none"
        aria-hidden="true"
        className="tear-sheet-svg"
      >
        {/* Subtle cast shadow beneath the torn right edge */}
        <path
          d={`M0 0 L500 0 ${CENTER_TEAR_POINTS} L0 1000 Z`}
          fill="#171917"
          fillOpacity="0.09"
          transform="translate(8, 0)"
        />
        {/* Sage white paper sheet */}
        <path d={`M0 0 L500 0 ${CENTER_TEAR_POINTS} L0 1000 Z`} fill="#F2F4ED" />
        {/* Deckle fibrous border bevel along the torn seam */}
        <path
          d={`M500 0 ${CENTER_TEAR_POINTS}`}
          stroke="#D0D4CA"
          strokeWidth="6"
          strokeLinejoin="round"
        />
        <path
          d={`M500 0 ${CENTER_TEAR_POINTS}`}
          stroke="#292C28"
          strokeOpacity="0.48"
          strokeWidth="1.25"
          strokeLinejoin="round"
        />
      </svg>
    )
  }

  // Right sheet mirrors/interlocks along the exact center coordinates (mapped from x=500 -> x=40 in right svg)
  return (
    <svg
      viewBox="0 0 540 1000"
      preserveAspectRatio="none"
      fill="none"
      aria-hidden="true"
      className="tear-sheet-svg"
    >
      <path
        d="M40 0 L52 72 L34 148 L56 226 L31 304 L58 386 L32 468 L60 548 L30 628 L55 710 L32 792 L54 872 L35 944 L44 1000 L540 1000 L540 0 Z"
        fill="#171917"
        fillOpacity="0.09"
        transform="translate(-8, 0)"
      />
      <path
        d="M40 0 L52 72 L34 148 L56 226 L31 304 L58 386 L32 468 L60 548 L30 628 L55 710 L32 792 L54 872 L35 944 L44 1000 L540 1000 L540 0 Z"
        fill="#F2F4ED"
      />
      <path
        d="M40 0 L52 72 L34 148 L56 226 L31 304 L58 386 L32 468 L60 548 L30 628 L55 710 L32 792 L54 872 L35 944 L44 1000"
        stroke="#D0D4CA"
        strokeWidth="6"
        strokeLinejoin="round"
      />
      <path
        d="M40 0 L52 72 L34 148 L56 226 L31 304 L58 386 L32 468 L60 548 L30 628 L55 710 L32 792 L54 872 L35 944 L44 1000"
        stroke="#292C28"
        strokeOpacity="0.48"
        strokeWidth="1.25"
        strokeLinejoin="round"
      />
    </svg>
  )
}

/**
 * Center tear-up indicator sign + perforated seam that appears gently before
 * the paper separates left and right.
 */
export function TearUpSign(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 120 1000" preserveAspectRatio="none" fill="none" aria-hidden="true" {...props}>
      <path
        className="tear-sign-line"
        d="M60 60 L66 140 L54 220 L68 300 L52 385 L68 470 L52 550 L66 630 L54 715 L66 800 L55 880 L62 950"
        stroke="#292C28"
        strokeWidth="1.6"
        strokeDasharray="10 8"
        strokeLinecap="round"
      />
      {/* Small left/right peel arrow ticks in the middle */}
      <path
        className="tear-sign-arrows"
        d="M44 494 L24 500 L44 506 M76 494 L96 500 L76 506"
        stroke="#171917"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}
