import { useLayoutEffect, useRef, useState } from 'react'
import { gsap, ScrollTrigger, prefersReducedMotion } from '@/lib/gsap'
import { PORTFOLIO, type SkillCategory, type SkillItem } from '@/data/portfolio'
import { badgePalette } from './badgePalette'
import TeamLanyardRail, { type LanyardMember } from '@/components/ui/team-lanyard-rail'
import TechnologyMark from './TechnologyMark'
import './skills.css'

type RowId = 'frontend' | 'backend' | 'databases' | 'foundations'

interface StackRowConfig {
  id: RowId
  code: string
  title: string
  featured?: boolean
  caption: string
  items: LanyardMember[]
}

const categories: SkillCategory[] = PORTFOLIO.skills.categories

const ROW_BUCKETS: Record<RowId, LanyardMember[]> = {
  frontend: [],
  backend: [],
  databases: [],
  foundations: [],
}

function assignRow(categoryId: string, skill: SkillItem): RowId {
  if (categoryId === 'databases' || ['PostgreSQL', 'Redis'].includes(skill.name)) return 'databases'
  if (categoryId === 'frontend' || ['Vite', 'VS Code'].includes(skill.name)) return 'frontend'
  if (categoryId === 'backend' || ['Docker', 'System Design'].includes(skill.name)) return 'backend'
  return 'foundations'
}

for (const category of categories) {
  const items = category.groups?.flatMap((group) => group.items) ?? category.items ?? []
  for (const skill of items) {
    const rowId = assignRow(category.id, skill)
    ROW_BUCKETS[rowId].push({
      id: skill.name,
      name: skill.name,
      accent: badgePalette(skill.name).accent,
      role: skill.status === 'learning' ? 'Currently learning' : category.title,
      mark: <TechnologyMark name={skill.name} />,
      bio: skill.context,
    })
  }
}

const STACK_ROWS: StackRowConfig[] = [
  {
    id: 'frontend',
    code: '01',
    title: 'Frontend',
    caption: 'Interfaces, typed component architecture & client tooling.',
    items: ROW_BUCKETS.frontend,
  },
  {
    id: 'backend',
    code: '02',
    title: 'Backend',
    featured: true,
    caption: 'APIs, auth flows, middleware orchestration & system scale.',
    items: ROW_BUCKETS.backend,
  },
  {
    id: 'databases',
    code: '03',
    title: 'Databases',
    caption: 'Document modeling, relational schemas, queries & caching.',
    items: ROW_BUCKETS.databases,
  },
  {
    id: 'foundations',
    code: '04',
    title: 'Tools & Foundations',
    caption: 'Version control, debugging workflows, HTTP lifecycle & CS fundamentals.',
    items: ROW_BUCKETS.foundations,
  },
]

const MAX_RAIL_ITEMS = Math.max(...STACK_ROWS.map((row) => row.items.length))

// ScrollTrigger progress targets where each skill group rests centered on the fixed rail
const STOP_PROGRESS = [0, 0.34, 0.68, 1] as const

const SEGMENTS: ReadonlyArray<{ start: number; end: number }> = [
  { start: 0.06, end: 0.30 }, // Frontend -> Backend
  { start: 0.38, end: 0.62 }, // Backend -> Databases
  { start: 0.72, end: 0.94 }, // Databases -> Tools & Foundations
]

function smoothStep01(t: number): number {
  const c = Math.max(0, Math.min(1, t))
  return c < 0.5 ? 2 * c * c : 1 - Math.pow(-2 * c + 2, 2) / 2
}

export function Skills() {
  const sectionRef = useRef<HTMLElement>(null)
  const pinRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<ScrollTrigger | null>(null)
  const activeIndexRef = useRef(0)

  const [activeIndex, setActiveIndex] = useState(0)

  useLayoutEffect(() => {
    const section = sectionRef.current
    const pinEl = pinRef.current
    if (!section || !pinEl || prefersReducedMotion()) return

    const ctx = gsap.context(() => {
      gsap.from('#skills-heading, .stack-stage-nav', {
        y: 22,
        opacity: 0,
        duration: 0.7,
        stagger: 0.08,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: section,
          start: 'top 82%',
          once: true,
        },
      })

      const layers = gsap.utils.toArray<HTMLElement>('.stack-rail-layer', pinEl)
      if (layers.length < 2) return

      const applyProgress = (p: number) => {
        for (let i = 0; i < layers.length; i++) {
          let x = 0
          let op = 1

          const prev = i > 0 ? SEGMENTS[i - 1] : null
          const next = i < SEGMENTS.length ? SEGMENTS[i] : null

          if (prev && p < prev.start) {
            x = 104
            op = 0
          } else if (prev && p < prev.end) {
            const k = smoothStep01((p - prev.start) / (prev.end - prev.start))
            x = 104 * (1 - k)
            op = k
          } else if (next && p > next.end) {
            x = -104
            op = 0
          } else if (next && p > next.start) {
            const k = smoothStep01((p - next.start) / (next.end - next.start))
            x = -104 * k
            op = 1 - k
          }

          layers[i].style.transform = `translate3d(${x.toFixed(2)}%, 0, 0)`
          layers[i].style.opacity = op.toFixed(3)
        }

        const active = p < 0.18 ? 0 : p < 0.50 ? 1 : p < 0.83 ? 2 : 3
        if (active !== activeIndexRef.current) {
          activeIndexRef.current = active
          setActiveIndex(active)
        }
      }

      const proxy = { p: 0 }
      applyProgress(0)

      triggerRef.current = ScrollTrigger.create({
        trigger: pinEl,
        start: 'top top+=72',
        end: '+=320%',
        pin: true,
        pinSpacing: true,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          gsap.to(proxy, {
            p: self.progress,
            duration: 0.28,
            ease: 'power2.out',
            overwrite: 'auto',
            onUpdate: () => applyProgress(proxy.p),
          })
        },
      })
    }, sectionRef)

    const rafId = requestAnimationFrame(() => ScrollTrigger.refresh())

    return () => {
      cancelAnimationFrame(rafId)
      triggerRef.current = null
      ctx.revert()
    }
  }, [])

  function jumpToRow(index: number) {
    const st = triggerRef.current
    if (!st || prefersReducedMotion()) {
      activeIndexRef.current = index
      setActiveIndex(index)
      return
    }
    const targetScroll = st.start + (st.end - st.start) * STOP_PROGRESS[index]
    window.scrollTo({ top: targetScroll, behavior: 'smooth' })
  }

  const currentRow = STACK_ROWS[activeIndex] ?? STACK_ROWS[0]

  return (
    <section
      ref={sectionRef}
      id="skills"
      className="site-section stack-section"
      aria-labelledby="skills-heading"
      tabIndex={-1}
    >
      <div ref={pinRef} className="stack-pin-shell">
        <div className="container">
          <header className="stack-header">
            <div>
              <p className="eyebrow section-label">Technical Arsenal</p>
              <h2 id="skills-heading">
                Tech stack<span aria-hidden="true">.</span>
              </h2>
            </div>

            <div className="stack-stage-nav" role="group" aria-label="Skill categories">
              {STACK_ROWS.map((row, idx) => (
                <button
                  key={row.id}
                  type="button"
                  className="stack-step-btn"
                  data-active={activeIndex === idx ? 'true' : 'false'}
                  aria-pressed={activeIndex === idx}
                  onClick={() => jumpToRow(idx)}
                >
                  <span className="stack-step-num">{row.code}</span>
                  <span>{row.title}</span>
                </button>
              ))}
            </div>
          </header>

          <div className="stack-active-meta" data-row={activeIndex}>
            <div className="stack-row-head">
              <div className="stack-row-meta">
                <span className="stack-row-num">{currentRow.code}</span>
                <h3>
                  {currentRow.title}
                  <span aria-hidden="true">.</span>
                </h3>
                {currentRow.featured && <span className="stack-row-pill">Primary focus</span>}
              </div>
              <span className="stack-row-count">{currentRow.items.length} skills · Scroll to swap</span>
            </div>

            <div className="stack-row-rule" aria-hidden="true" />
          </div>

          {/* Single fixed bar stays stationary; only the hanging skill layers glide across it */}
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

            <div className="stack-rail-layers">
              {STACK_ROWS.map((row, idx) => (
                <div
                  key={row.id}
                  className="stack-rail-layer"
                  data-active={activeIndex === idx ? 'true' : 'false'}
                  aria-hidden={activeIndex !== idx}
                >
                  <TeamLanyardRail
                    hideRail
                    railCapacity={MAX_RAIL_ITEMS}
                    caption={row.caption}
                    aria-label={`${row.title} technical skills`}
                    items={row.items}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
