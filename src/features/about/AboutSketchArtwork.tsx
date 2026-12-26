import type { SVGProps } from 'react'

/**
 * Deterministic 54-step organic torn-paper seam around x = 500 (spanning y = 0..1000).
 * Both halves use the exact same (x, y) offsets so they interlock cleanly when closed
 * while showing fine fibrous deckle irregularity when pulled apart.
 */
const SEAM_OFFSETS: ReadonlyArray<readonly [number, number]> = [
  [0, 0], [3, 18], [-2, 37], [4, 56], [1, 74], [-4, 93], [-1, 112], [5, 132],
  [2, 151], [-3, 170], [-6, 189], [2, 209], [6, 228], [1, 247], [-4, 267], [3, 286],
  [7, 306], [0, 325], [-5, 344], [-2, 363], [4, 382], [8, 402], [2, 422], [-4, 441],
  [-7, 460], [1, 480], [5, 499], [-1, 518], [-6, 538], [3, 557], [7, 577], [1, 596],
  [-4, 616], [-1, 635], [5, 654], [2, 673], [-5, 693], [-2, 712], [4, 732], [6, 751],
  [-1, 770], [-6, 790], [2, 809], [5, 829], [0, 848], [-4, 868], [3, 887], [6, 907],
  [1, 926], [-3, 945], [2, 964], [-1, 982], [1, 1000],
]

const LEFT_SEAM_PATH = SEAM_OFFSETS.map(([dx, y], idx) => `${idx === 0 ? 'M' : 'L'}${500 + dx} ${y}`).join(' ')

// Right sheet shifts x=500 -> x=40 inside a 540-wide viewBox so it interlocks seamlessly at the 50% viewport line
const RIGHT_SEAM_PATH = SEAM_OFFSETS.map(([dx, y], idx) => `${idx === 0 ? 'M' : 'L'}${40 + dx} ${y}`).join(' ')

export function TearSheetHalf({ side }: { side: 'left' | 'right' }) {
  const isLeft = side === 'left'
  const seam = isLeft ? LEFT_SEAM_PATH : RIGHT_SEAM_PATH
  const sheetPoly = isLeft ? `${seam} L0 1000 L0 0 Z` : `${seam} L540 1000 L540 0 Z`
  const filterId = `paper-deckle-${side}`

  return (
    <svg
      viewBox="0 0 540 1000"
      preserveAspectRatio="none"
      fill="none"
      aria-hidden="true"
      className="tear-sheet-svg"
    >
      <defs>
        {/* High-frequency displacement for real torn paper fiber tooth along the edge */}
        <filter id={filterId} x="-4%" y="-2%" width="108%" height="104%">
          <feTurbulence type="fractalNoise" baseFrequency="0.14 0.45" numOctaves="3" seed={isLeft ? 5 : 9} result="fibers" />
          <feDisplacementMap in="SourceGraphic" in2="fibers" scale="4.5" xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </defs>

      {/* Soft cast shadow & deckle pulp revealed as the paper splits */}
      <g className="tear-deckle-edge">
        <path
          d={sheetPoly}
          fill="#171917"
          fillOpacity="0.12"
          transform={isLeft ? 'translate(10, 4)' : 'translate(-10, 4)'}
          filter={`url(#${filterId})`}
        />
      </g>

      {/* Sage white archival paper sheet */}
      <path d={sheetPoly} fill="#F2F4ED" filter={`url(#${filterId})`} />

      {/* Exposed raw inner pulp deckle bevel + edge catch revealed as it tears */}
      <g className="tear-deckle-edge">
        <path
          d={seam}
          stroke="#DFE3D7"
          strokeWidth="5"
          strokeLinecap="round"
          strokeLinejoin="round"
          filter={`url(#${filterId})`}
        />
        <path
          d={seam}
          stroke="#292C28"
          strokeOpacity="0.22"
          strokeWidth="1"
          strokeLinecap="round"
          strokeLinejoin="round"
          filter={`url(#${filterId})`}
        />
      </g>
    </svg>
  )
}

/**
 * Center perforation line revealed top-to-bottom via SVG mask so dashes never distort.
 */
export function TearUpSign(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 80 1000" preserveAspectRatio="none" fill="none" aria-hidden="true" {...props}>
      <defs>
        <mask id="tear-seam-reveal">
          <rect className="tear-seam-mask-rect" x="0" y="0" width="80" height="1000" fill="white" />
        </mask>
      </defs>
      <path
        className="tear-sign-line"
        d="M40 24 Q42 260, 39 500 T41 976"
        stroke="#292C28"
        strokeOpacity="0.45"
        strokeWidth="1.35"
        strokeDasharray="7 7"
        strokeLinecap="round"
        mask="url(#tear-seam-reveal)"
      />
    </svg>
  )
}
