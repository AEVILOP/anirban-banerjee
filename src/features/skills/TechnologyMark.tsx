import { ArrowLeftRight, Blocks, Braces, Bug, Cable, GitFork, ListTree, Network, Route, ShieldCheck, Table2, TestTubeDiagonal } from 'lucide-react'
import { badgePalette } from './badgePalette'

const symbols = {
  'RESTful APIs': Route,
  'Input Validation': ShieldCheck,
  'Third-Party API Integration': Cable,
  'Controller–Service Pattern': GitFork,
  'SQL Fundamentals': Table2,
  'Data Structures & Algorithms': ListTree,
  'HTTP & Web Lifecycle': ArrowLeftRight,
  'Object-Oriented Design': Blocks,
  'Debugging & Tracing': Bug,
  'System Design': Network,
  'Automated Testing': TestTubeDiagonal,
}

export default function TechnologyMark({ name }: { name: string }) {
  const { logos, lightWell, accent } = badgePalette(name)
  const Symbol = symbols[name as keyof typeof symbols] ?? Braces
  return (
    <span className="stack-mark" data-light={lightWell || undefined} aria-hidden="true" style={{ color: accent }}>
      {logos ? logos.map(logo => <img key={logo} alt="" draggable={false} src={import.meta.env.BASE_URL + 'stack-logos/' + logo + '.svg'} />)
        : name === 'JWT & Sessions' ? <span className="stack-jwt" /> : <Symbol />}
    </span>
  )
}
