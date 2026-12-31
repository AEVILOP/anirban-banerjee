import {
  ArrowLeftRight,
  Blocks,
  Braces,
  Bug,
  Cable,
  Coffee,
  Cpu,
  GitFork,
  Globe,
  Layers,
  ListTree,
  Network,
  Route,
  Server,
  ShieldCheck,
  Table2,
  TestTubeDiagonal,
  Wrench,
} from 'lucide-react'
import { badgePalette } from './badgePalette'

const LOCAL_SVG_LOGOS = new Set([
  'bootstrap',
  'cpp',
  'css3',
  'docker',
  'express',
  'git',
  'github',
  'html5',
  'javascript',
  'jwt',
  'mongodb',
  'mongoose',
  'mysql',
  'nodejs',
  'oauth',
  'postgresql',
  'postman',
  'react',
  'react-router',
  'redis',
  'tailwindcss',
  'typescript',
  'vercel',
  'vitejs',
  'vscode',
])

const LIGHT_WELL_LOGOS = new Set(['oauth', 'react-router'])

const MONOGRAM_BADGES: Record<string, string> = {
  c: 'C',
  C: 'C',
  sql: 'SQL',
  SQL: 'SQL',
}

const symbols = {
  'RESTful APIs': Route,
  'REST APIs': Route,
  'rest-api': Route,
  'Input Validation': ShieldCheck,
  'Third-Party API Integration': Cable,
  'Controller–Service Pattern': GitFork,
  'SQL Fundamentals': Table2,
  'Data Structures & Algorithms': ListTree,
  'HTTP & Web Lifecycle': ArrowLeftRight,
  'Object-Oriented Design': Blocks,
  'Debugging & Tracing': Bug,
  'System Design': Network,
  'system-design': Network,
  'Automated Testing': TestTubeDiagonal,
  java: Coffee,
  Java: Coffee,
  redux: Layers,
  'Redux Toolkit': Layers,
  passport: ShieldCheck,
  'Passport.js': ShieldCheck,
  devtools: Wrench,
  'Chrome DevTools': Wrench,
  render: Server,
  Render: Server,
  netlify: Globe,
  Netlify: Globe,
  groq: Cpu,
  Groq: Cpu,
}

export default function TechnologyMark({
  name,
  logoKey,
  logoUrl,
  lightWell,
  accent,
}: {
  name: string
  logoKey?: string
  logoUrl?: string
  lightWell?: boolean
  accent?: string
}) {
  const isMySQL = name.trim().toLowerCase() === 'mysql'
  const fallback = badgePalette(isMySQL ? 'MySQL' : name)
  const resolvedAccent = accent || fallback.accent
  const resolvedLight = lightWell ?? fallback.lightWell
  const selectedKey = logoKey?.trim().toLowerCase()
  const rawLogos = isMySQL && (!selectedKey || selectedKey === 'sql')
    ? fallback.logos
    : selectedKey ? [selectedKey] : fallback.logos
  const svgLogos = rawLogos?.filter((key) => LOCAL_SVG_LOGOS.has(key))
  const monogram = MONOGRAM_BADGES[logoKey || name]
  const Symbol = symbols[(logoKey || name) as keyof typeof symbols] ?? Braces

  if (logoUrl) {
    return (
      <span
        className="stack-mark"
        data-light={resolvedLight || undefined}
        aria-hidden="true"
        style={{ color: resolvedAccent }}
      >
        <img alt="" draggable={false} src={logoUrl} />
      </span>
    )
  }

  return (
    <span
      className="stack-mark"
      data-light={resolvedLight || svgLogos?.some((logo) => LIGHT_WELL_LOGOS.has(logo)) || undefined}
      aria-hidden="true"
      style={{ color: resolvedAccent }}
    >
      {svgLogos && svgLogos.length > 0 ? (
        svgLogos.map((logo) => (
          <img
            key={logo}
            alt=""
            draggable={false}
            src={`${import.meta.env.BASE_URL}stack-logos/${logo}.svg`}
          />
        ))
      ) : monogram ? (
        <span
          style={{
            fontFamily: 'var(--mono)',
            fontWeight: 700,
            fontSize: monogram.length > 2 ? '0.68rem' : '0.88rem',
            letterSpacing: '-0.02em',
            lineHeight: 1,
          }}
        >
          {monogram}
        </span>
      ) : name === 'JWT & Sessions' ? (
        <span className="stack-jwt" />
      ) : (
        <Symbol />
      )}
    </span>
  )
}
