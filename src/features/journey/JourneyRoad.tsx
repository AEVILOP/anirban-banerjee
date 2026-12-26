import { useId } from 'react'

export type SketchKind = 'profile' | 'college' | 'project' | 'internship' | 'backend' | 'interests'

interface JourneyRoadProps {
  kind: SketchKind
  accent: string
  caption: string
}

/**
 * Hand-inked editorial pencil-sketch illustration matched to each StackingCard chapter.
 * Rendered on sage drafting paper inside the right column of each colored-pencil card.
 */
export function JourneyRoad({ kind, accent, caption }: JourneyRoadProps) {
  const uid = useId().replace(/:/g, '')
  const wobbleId = `sketch-wobble-${uid}`
  const hatchId = `sketch-hatch-${uid}`

  return (
    <div className="journey-sketch-shell">
      <svg
        className="journey-sketch-svg"
        viewBox="0 0 380 280"
        role="img"
        aria-label={caption}
      >
        <defs>
          <filter id={wobbleId} x="-6%" y="-6%" width="112%" height="112%">
            <feTurbulence type="fractalNoise" baseFrequency="0.032" numOctaves="2" seed="11" result="noise" />
            <feDisplacementMap in="SourceGraphic" in2="noise" scale="1.55" xChannelSelector="R" yChannelSelector="G" />
          </filter>
          <pattern id={hatchId} width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(38)">
            <line x1="0" y1="0" x2="0" y2="7" stroke={accent} strokeWidth="1" strokeOpacity="0.28" />
          </pattern>
        </defs>

        {/* Subtle drafting grid */}
        <g stroke="#171916" strokeOpacity="0.07" strokeWidth="0.8">
          {[40, 80, 120, 160, 200, 240].map((y) => (
            <line key={`hy-${y}`} x1="16" y1={y} x2="364" y2={y} />
          ))}
          {[60, 120, 180, 240, 300].map((x) => (
            <line key={`vx-${x}`} x1={x} y1="16" x2={x} y2="264" />
          ))}
        </g>

        <g filter={`url(#${wobbleId})`} strokeLinecap="round" strokeLinejoin="round">
          {kind === 'profile' && (
            <g>
              {/* Request -> API -> DB trace notebook doodle */}
              <rect x="34" y="42" width="116" height="66" rx="2" fill={`url(#${hatchId})`} stroke="#171916" strokeWidth="1.6" />
              <rect x="34" y="42" width="116" height="16" fill={accent} fillOpacity="0.18" stroke="#171916" strokeWidth="1.3" />
              <circle cx="46" cy="50" r="2.2" fill="#171916" />
              <circle cx="55" cy="50" r="2.2" fill={accent} />
              <line x1="46" y1="74" x2="128" y2="74" stroke="#171916" strokeWidth="1.5" />
              <line x1="46" y1="88" x2="108" y2="88" stroke="#171916" strokeOpacity="0.55" strokeWidth="1.4" />
              <text x="42" y="34" className="sketch-svg-label" fill="#171916">CLIENT CLICK</text>

              {/* Sweeping dashed trace arrow */}
              <path d="M 154 74 C 192 74, 188 142, 224 142" fill="none" stroke={accent} strokeWidth="2" strokeDasharray="5 4" />
              <path d="M 218 136 L 226 142 L 218 148" fill="none" stroke={accent} strokeWidth="2" />

              {/* Server & Database nodes */}
              <rect x="232" y="108" width="114" height="66" rx="2" fill="#EFF2EC" stroke="#171916" strokeWidth="1.6" />
              <line x1="244" y1="126" x2="328" y2="126" stroke={accent} strokeWidth="2.2" />
              <line x1="244" y1="142" x2="314" y2="142" stroke="#171916" strokeWidth="1.3" />
              <line x1="244" y1="156" x2="294" y2="156" stroke="#171916" strokeOpacity="0.55" strokeWidth="1.3" />
              <text x="234" y="100" className="sketch-svg-label" fill="#171916">API CONTRACT</text>

              {/* Database cylinder at bottom left */}
              <path d="M 76 178 C 76 168, 152 168, 152 178 L 152 226 C 152 236, 76 236, 76 226 Z" fill={`url(#${hatchId})`} stroke="#171916" strokeWidth="1.6" />
              <ellipse cx="114" cy="178" rx="38" ry="10" fill="#F6F8F4" stroke="#171916" strokeWidth="1.6" />
              <path d="M 76 198 C 76 208, 152 208, 152 198" fill="none" stroke="#171916" strokeWidth="1.15" strokeDasharray="3 3" />
              <path d="M 232 152 C 194 152, 198 202, 158 202" fill="none" stroke="#171916" strokeWidth="1.5" />
              <path d="M 164 196 L 156 202 L 164 208" fill="none" stroke="#171916" strokeWidth="1.5" />
              <text x="80" y="254" className="sketch-svg-label" fill="#171916">PERSISTENCE</text>
            </g>
          )}

          {kind === 'college' && (
            <g>
              {/* Hand-drawn academic arch + Binary Tree + Relational Table */}
              <path d="M 46 218 L 46 112 L 116 64 L 186 112 L 186 218 Z" fill={`url(#${hatchId})`} stroke="#171916" strokeWidth="1.6" />
              <line x1="36" y1="218" x2="196" y2="218" stroke="#171916" strokeWidth="1.8" />
              <line x1="72" y1="120" x2="72" y2="218" stroke="#171916" strokeWidth="1.4" />
              <line x1="116" y1="120" x2="116" y2="218" stroke="#171916" strokeWidth="1.4" />
              <line x1="160" y1="120" x2="160" y2="218" stroke="#171916" strokeWidth="1.4" />
              <line x1="46" y1="112" x2="186" y2="112" stroke={accent} strokeWidth="2.2" />
              <circle cx="116" cy="90" r="9" fill="#F6F8F4" stroke="#171916" strokeWidth="1.4" />

              {/* Tree / DSA graph on right */}
              <line x1="286" y1="68" x2="246" y2="124" stroke="#171916" strokeWidth="1.5" />
              <line x1="286" y1="68" x2="326" y2="124" stroke="#171916" strokeWidth="1.5" />
              <line x1="246" y1="124" x2="226" y2="180" stroke="#171916" strokeWidth="1.4" />
              <line x1="246" y1="124" x2="266" y2="180" stroke={accent} strokeWidth="2" />
              <line x1="326" y1="124" x2="342" y2="180" stroke="#171916" strokeWidth="1.4" />
              {[
                [286, 68, true],
                [246, 124, true],
                [326, 124, false],
                [226, 180, false],
                [266, 180, true],
                [342, 180, false],
              ].map(([cx, cy, hi], idx) => (
                <circle
                  key={idx}
                  cx={Number(cx)}
                  cy={Number(cy)}
                  r="11"
                  fill={hi ? accent : '#EFF2EC'}
                  fillOpacity={hi ? 0.25 : 1}
                  stroke="#171916"
                  strokeWidth="1.6"
                />
              ))}
              <text x="234" y="216" className="sketch-svg-label" fill="#171916">DSA · DBMS · OS</text>
            </g>
          )}

          {kind === 'project' && (
            <g>
              {/* Dev AI Blog 4-layer vertical architecture blueprint */}
              {[
                { y: 34, label: '01 REACT EDITOR & FEED', w: 280 },
                { y: 92, label: '02 EXPRESS REST API', w: 280 },
                { y: 150, label: '03 AI SERVICE ADAPTER', w: 280 },
                { y: 208, label: '04 MONGODB PERSISTENCE', w: 280 },
              ].map((row, idx) => (
                <g key={row.label}>
                  <rect
                    x="50"
                    y={row.y}
                    width={row.w}
                    height="36"
                    rx="2"
                    fill={idx === 2 ? `url(#${hatchId})` : '#EFF2EC'}
                    stroke="#171916"
                    strokeWidth="1.5"
                  />
                  <rect x="50" y={row.y} width="6" height="36" fill={accent} />
                  <text x="68" y={row.y + 22} className="sketch-svg-label" fill="#171916">{row.label}</text>
                  {idx < 3 && (
                    <path
                      d={`M 190 ${row.y + 36} L 190 ${row.y + 56}`}
                      stroke={accent}
                      strokeWidth="1.8"
                      strokeDasharray="3 3"
                    />
                  )}
                </g>
              ))}
            </g>
          )}

          {kind === 'internship' && (
            <g>
              {/* Git branching & endpoint request checklist */}
              <path d="M 68 46 L 68 234" stroke="#171916" strokeWidth="2.2" />
              <path d="M 68 92 C 118 92, 118 118, 118 148 L 118 178 C 118 202, 68 204, 68 214" fill="none" stroke={accent} strokeWidth="2" />
              {[46, 92, 214].map((cy) => (
                <circle key={cy} cx="68" cy={cy} r="7.5" fill="#F6F8F4" stroke="#171916" strokeWidth="1.8" />
              ))}
              <circle cx="118" cy="148" r="7.5" fill={accent} fillOpacity="0.32" stroke="#171916" strokeWidth="1.8" />

              <rect x="162" y="54" width="184" height="172" rx="2" fill={`url(#${hatchId})`} stroke="#171916" strokeWidth="1.5" />
              <text x="176" y="78" className="sketch-svg-label" fill="#171916">PR &amp; API CHECKLIST</text>
              <line x1="176" y1="88" x2="330" y2="88" stroke="#171916" strokeWidth="1.1" strokeDasharray="3 3" />
              {[110, 144, 178, 208].map((y, idx) => (
                <g key={y}>
                  <rect x="178" y={y - 10} width="12" height="12" fill="#F6F8F4" stroke="#171916" strokeWidth="1.3" />
                  {idx < 3 && (
                    <path d={`M 180 ${y - 4} L 183 ${y} L 189 ${y - 8}`} fill="none" stroke={accent} strokeWidth="1.8" />
                  )}
                  <line x1="200" y1={y - 4} x2={316 - idx * 14} y2={y - 4} stroke="#171916" strokeWidth="1.5" />
                </g>
              ))}
            </g>
          )}

          {kind === 'backend' && (
            <g>
              {/* Redis Cache + Postgres + Docker container orchestration */}
              <rect x="38" y="88" width="84" height="84" rx="2" fill="#EFF2EC" stroke="#171916" strokeWidth="1.6" />
              <text x="52" y="126" className="sketch-svg-label" fill="#171916">GATEWAY</text>
              <text x="56" y="144" className="sketch-svg-sub" fill="#585E55">:8080 / REST</text>

              <path d="M 122 114 L 166 78 M 122 146 L 166 184" stroke={accent} strokeWidth="1.8" strokeDasharray="4 3" />

              {/* Redis Box */}
              <rect x="168" y="44" width="166" height="62" rx="2" fill={`url(#${hatchId})`} stroke="#171916" strokeWidth="1.6" />
              <text x="184" y="72" className="sketch-svg-label" fill="#171916">REDIS CACHE</text>
              <text x="184" y="90" className="sketch-svg-sub" fill="#585E55">Rate limits &amp; hot keys</text>

              {/* PostgreSQL Cylinder */}
              <rect x="168" y="154" width="166" height="66" rx="2" fill="#EFF2EC" stroke="#171916" strokeWidth="1.6" />
              <line x1="168" y1="176" x2="334" y2="176" stroke={accent} strokeWidth="1.8" />
              <text x="184" y="196" className="sketch-svg-label" fill="#171916">POSTGRESQL + DOCKER</text>
              <text x="184" y="212" className="sketch-svg-sub" fill="#585E55">ACID schemas &amp; queues</text>

              <path d="M 38 228 Q 190 250 336 232" fill="none" stroke="#171916" strokeOpacity="0.45" strokeWidth="1.2" strokeDasharray="5 5" />
            </g>
          )}

          {kind === 'interests' && (
            <g>
              {/* Three compact hobbies sketches: F1 apex line, Football pitch, Mechanical gear */}
              {/* 1. Telemetry Wave */}
              <rect x="36" y="42" width="308" height="58" rx="2" fill="#EFF2EC" stroke="#171916" strokeWidth="1.4" />
              <path d="M 52 84 C 86 84, 96 52, 134 52 C 172 52, 178 82, 214 78 C 250 74, 266 54, 326 62" fill="none" stroke={accent} strokeWidth="2.1" />
              <text x="48" y="34" className="sketch-svg-label" fill="#171916">F1 STRATEGY &amp; PRECISION</text>

              {/* 2. Pitch Tactics */}
              <rect x="36" y="122" width="144" height="114" rx="2" fill={`url(#${hatchId})`} stroke="#171916" strokeWidth="1.5" />
              <line x1="108" y1="122" x2="108" y2="236" stroke="#171916" strokeWidth="1" />
              <circle cx="108" cy="179" r="18" fill="none" stroke="#171916" strokeWidth="1.1" />
              <circle cx="72" cy="154" r="4" fill="#171916" />
              <circle cx="88" cy="198" r="4" fill="#171916" />
              <circle cx="144" cy="166" r="4" fill={accent} />
              <path d="M 76 154 C 102 146, 118 158, 138 164" fill="none" stroke={accent} strokeWidth="1.4" strokeDasharray="3 3" />

              {/* 3. Mechanical Gear / Internals */}
              <rect x="200" y="122" width="144" height="114" rx="2" fill="#EFF2EC" stroke="#171916" strokeWidth="1.5" />
              <circle cx="272" cy="179" r="28" fill="none" stroke="#171916" strokeWidth="2" strokeDasharray="8 5" />
              <circle cx="272" cy="179" r="16" fill={accent} fillOpacity="0.18" stroke="#171916" strokeWidth="1.5" />
              <circle cx="272" cy="179" r="5" fill="#171916" />
            </g>
          )}
        </g>
      </svg>
    </div>
  )
}
