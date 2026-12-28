import { useMemo, useState } from 'react'
import { usePortfolio } from '@/context/PortfolioContext'
import { type SkillCategoryId } from '@/lib/portfolioApi'
import { badgePalette } from './badgePalette'
import TeamLanyardRail, { type LanyardMember } from '@/components/ui/team-lanyard-rail'
import TechnologyMark from './TechnologyMark'
import './skills.css'

type RowId = SkillCategoryId

interface StackRowMeta {
  id: RowId
  code: string
  title: string
  featured?: boolean
  caption: string
  extra?: boolean
}

interface StackRowConfig extends StackRowMeta {
  items: LanyardMember[]
}

const CORE_ROWS: StackRowMeta[] = [
  {
    id: 'languages',
    code: '01',
    title: 'Languages',
    caption: 'JavaScript, TypeScript, C++, Java, C, and SQL.',
  },
  {
    id: 'presentation',
    code: '02',
    title: 'Presentation Layer',
    featured: true,
    caption: 'React, HTML, CSS, Tailwind, Bootstrap, Redux Toolkit, and React Router.',
  },
  {
    id: 'application',
    code: '03',
    title: 'Application Layer',
    caption: 'Node.js, Express.js, REST APIs, Passport.js, and OAuth.',
  },
  {
    id: 'data',
    code: '04',
    title: 'Data Layer',
    caption: 'MongoDB, Mongoose, PostgreSQL, and SQL.',
  },
  {
    id: 'workflow',
    code: '05',
    title: 'Developer Workflow',
    caption: 'Git, GitHub, VS Code, and Chrome DevTools.',
    extra: true,
  },
  {
    id: 'deployment',
    code: '06',
    title: 'Deployment & Integrations',
    caption: 'Vercel, Render, Netlify, and Groq.',
    extra: true,
  },
]

const LEGACY_CATEGORY_MAP: Record<string, RowId> = {
  languages: 'languages',
  presentation: 'presentation',
  application: 'application',
  data: 'data',
  workflow: 'workflow',
  deployment: 'deployment',
  frontend: 'presentation',
  backend: 'application',
  databases: 'data',
  foundations: 'languages',
}

export function Skills() {
  const { skills, portfolio } = usePortfolio()
  const [activeIndex, setActiveIndex] = useState(0)
  const showExtras = Boolean(portfolio.sectionVisibility.showWorkflowAndDeployment)

  const stackRows: StackRowConfig[] = useMemo(() => {
    const visibleMeta = showExtras ? CORE_ROWS : CORE_ROWS.filter((row) => !row.extra)
    const buckets: Record<RowId, LanyardMember[]> = {
      languages: [],
      presentation: [],
      application: [],
      data: [],
      workflow: [],
      deployment: [],
    }

    const visibleSkills = skills
      .filter((skill) => skill.visible !== false)
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))

    for (const skill of visibleSkills) {
      const cat: RowId = LEGACY_CATEGORY_MAP[skill.category] ?? 'application'
      const meta = CORE_ROWS.find((row) => row.id === cat)
      const accent = skill.accent || badgePalette(skill.name).accent

      buckets[cat].push({
        id: skill._id || skill.name,
        name: skill.name,
        accent,
        role: skill.status === 'learning' ? 'Currently learning' : (skill.group || meta?.title || 'Core Stack'),
        mark: (
          <TechnologyMark
            name={skill.name}
            logoKey={skill.logoKey}
            logoUrl={skill.logoUrl}
            lightWell={skill.lightWell}
            accent={accent}
          />
        ),
        bio: skill.context,
      })
    }

    return visibleMeta.map((meta) => ({
      ...meta,
      items: buckets[meta.id],
    }))
  }, [skills, showExtras])

  const maxRailItems = Math.max(1, ...stackRows.map((row) => row.items.length))
  const safeIndex = activeIndex < stackRows.length ? activeIndex : 0
  const currentRow = stackRows[safeIndex] ?? stackRows[0]

  return (
    <section
      id="skills"
      className="site-section stack-section"
      aria-labelledby="skills-heading"
      tabIndex={-1}
    >
      <div className="stack-shell">
        <div className="container">
          <header className="stack-header">
            <h2 id="skills-heading">
              Tech stack<span aria-hidden="true">.</span>
            </h2>

            <div className="stack-stage-nav" role="group" aria-label="Skill categories">
              {stackRows.map((row, idx) => (
                <button
                  key={row.id}
                  type="button"
                  className="stack-step-btn"
                  data-active={safeIndex === idx ? 'true' : 'false'}
                  aria-pressed={safeIndex === idx}
                  onClick={() => setActiveIndex(idx)}
                >
                  <span className="stack-step-num">{row.code}</span>
                  <span>{row.title}</span>
                </button>
              ))}
            </div>
          </header>

          <div className="stack-active-meta" data-row={safeIndex}>
            <div className="stack-row-head">
              <div className="stack-row-meta">
                <span className="stack-row-num">{currentRow.code}</span>
                <h3>
                  {currentRow.title}
                  <span aria-hidden="true">.</span>
                </h3>
                {currentRow.featured && <span className="stack-row-pill">Primary focus</span>}
              </div>
            </div>

            <div className="stack-row-rule" aria-hidden="true" />
          </div>

          <div className="stack-rail-viewport">
            <div className="stack-fixed-rail" aria-hidden="true">
              <div className="stack-fixed-rail-shadow" />
              <div className="stack-fixed-rail-bar" />
              <div className="stack-fixed-rail-grain" />
              <div className="stack-fixed-rail-cap stack-fixed-rail-cap--left">
                <span />
                <span />
              </div>
              <div className="stack-fixed-rail-cap stack-fixed-rail-cap--right">
                <span />
                <span />
              </div>
            </div>

            <div key={currentRow.id} className="stack-rail-layer">
              <TeamLanyardRail
                hideRail
                railCapacity={maxRailItems}
                caption={currentRow.caption}
                aria-label={currentRow.title + ' technical skills'}
                items={currentRow.items}
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
