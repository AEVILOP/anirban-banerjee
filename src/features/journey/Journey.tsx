import { useLayoutEffect, useRef, type ReactNode } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { gsap, prefersReducedMotion } from '@/lib/gsap'
import StackingCards, { StackingCardItem } from '@/components/ui/stacking-cards'
import { JourneyRoad, type SketchKind } from './JourneyRoad'
import { PORTFOLIO, type ExperienceItem, type Project } from '@/data/portfolio'
import './journey.css'

interface CardPalette {
  bg: string
  ink: string
  mutedInk: string
  sketchAccent: string
}

interface Chapter {
  id: string
  label: string
  title: string
  description: string
  meta?: string
  action?: ReactNode
  kind: SketchKind
  palette: CardPalette
  sketchCaption: string
}

const CARD_PALETTES: readonly CardPalette[] = [
  { bg: '#C24D3A', ink: '#F6F8F4', mutedInk: 'rgba(246, 248, 244, 0.88)', sketchAccent: '#B44332' },
  { bg: '#24529A', ink: '#F6F8F4', mutedInk: 'rgba(246, 248, 244, 0.88)', sketchAccent: '#2457A6' },
  { bg: '#2C6349', ink: '#F6F8F4', mutedInk: 'rgba(246, 248, 244, 0.88)', sketchAccent: '#2D6A4F' },
  { bg: '#DDA34E', ink: '#171916', mutedInk: 'rgba(23, 25, 22, 0.82)', sketchAccent: '#B55214' },
  { bg: '#232723', ink: '#EFF2EC', mutedInk: 'rgba(239, 242, 236, 0.84)', sketchAccent: '#2457A6' },
  { bg: '#4B4279', ink: '#F6F8F4', mutedInk: 'rgba(246, 248, 244, 0.88)', sketchAccent: '#4B4279' },
]

function chaptersFor(project: Project | undefined, onSelect: (project: Project) => void): Chapter[] {
  const { profile, experience } = PORTFOLIO
  const allExperience: ExperienceItem[] = experience.items
  const education = allExperience.find((item) => item.type === 'education')
  const internship = allExperience.find((item) => item.type === 'work')
  const milestone = allExperience.find((item) => item.type === 'milestone' && !item.isPlaceholder)

  const chapters: Chapter[] = [
    {
      id: 'profile',
      label: 'Profile',
      title: profile.name,
      description: PORTFOLIO.about.paragraphs[0],
      meta: `${profile.role} · ${profile.stackSummary}`,
      kind: 'profile',
      palette: CARD_PALETTES[0],
      sketchCaption: 'Sketch diagram showing request flow from UI click through API contract to database',
    },
    {
      id: 'college',
      label: 'College',
      title: education?.organization ?? 'Engineering Foundation',
      description: education?.summary ?? 'Undergraduate engineering foundation focused on computer science fundamentals, programming, databases, and systems thinking.',
      meta: education ? `${education.role} · ${education.technologies.slice(0, 4).join(' · ')}` : undefined,
      kind: 'college',
      palette: CARD_PALETTES[1],
      sketchCaption: 'Sketch of campus columns alongside data structures binary tree',
    },
  ]

  if (project) {
    chapters.push({
      id: 'project',
      label: 'Featured Build',
      title: project.title,
      description: project.tagline,
      meta: project.stack.slice(0, 5).join(' · '),
      action: (
        <a
          className="journey-link"
          href={'#case-study/' + project.id}
          onClick={(event) => {
            if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
            event.preventDefault()
            onSelect(project)
          }}
        >
          Read the case study <ArrowUpRight size={16} aria-hidden="true" />
        </a>
      ),
      kind: 'project',
      palette: CARD_PALETTES[2],
      sketchCaption: 'Four-layer architecture sketch of Dev AI Blog from React Editor to MongoDB',
    })
  }

  if (internship) {
    chapters.push({
      id: internship.id,
      label: 'Internship',
      title: internship.role,
      description: internship.summary,
      meta: `${internship.organization} · ${internship.technologies.join(' · ')}`,
      kind: 'internship',
      palette: CARD_PALETTES[3],
      sketchCaption: 'Hand-drawn Git branching workflow and pull request checklist',
    })
  }

  if (milestone) {
    chapters.push({
      id: milestone.id,
      label: 'Backend Focus',
      title: milestone.role,
      description: milestone.summary,
      meta: milestone.technologies.join(' · '),
      kind: 'backend',
      palette: CARD_PALETTES[4],
      sketchCaption: 'Backend systems sketch covering Gateway, Redis cache, and PostgreSQL',
    })
  }

  chapters.push({
    id: 'interests',
    label: 'Beyond Code',
    title: 'After hours',
    description:
      'Outside engineering, I follow Formula 1 for race-weekend telemetry and strategy, football for structure and decision-making across the pitch, and enjoy opening the hood on how mechanical and software systems stay reliable.',
    meta: 'Formula 1 · Football · Under-the-hood curiosity',
    kind: 'interests',
    palette: CARD_PALETTES[5],
    sketchCaption: 'Pencil doodles of telemetry waves, football pitch tactics, and mechanical gears',
  })

  return chapters
}

export function Journey({ project, onSelectProject }: { project?: Project; onSelectProject: (project: Project) => void }) {
  const chapters = chaptersFor(project, onSelectProject)
  const sectionRef = useRef<HTMLElement>(null)
  const stackListRef = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    if (!sectionRef.current || prefersReducedMotion()) return
    const ctx = gsap.context(() => {
      gsap.from('#journey-heading, .journey-subtitle, .journey-chapter-nav button', {
        y: 20,
        opacity: 0,
        duration: 0.65,
        stagger: 0.05,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: '.journey-opening',
          start: 'top 82%',
          once: true,
        },
      })
    }, sectionRef)
    return () => ctx.revert()
  }, [])

  const scrollToCard = (idx: number, id: string) => {
    const list = stackListRef.current
    const el = document.getElementById('journey-' + id)
    if (!el) return
    if (window.matchMedia('(max-width: 900px)').matches || !list) {
      const top = el.getBoundingClientRect().top + window.scrollY - 82
      window.scrollTo({ top, behavior: 'smooth' })
      return
    }
    const innerList = list.querySelector<HTMLElement>('.journey-stack-list') ?? list
    const items = innerList.querySelectorAll<HTMLElement>('.journey-stack-item')
    const itemH = items[0]?.offsetHeight ?? el.offsetHeight
    const rowGap = Number.parseFloat(getComputedStyle(innerList).rowGap || '0') || 0
    const listTop = innerList.getBoundingClientRect().top + window.scrollY
    const targetTop = Math.round(listTop + idx * (itemH + rowGap) - (86 + idx * 14))
    window.scrollTo({ top: targetTop, behavior: 'smooth' })
  }

  return (
    <section
      ref={sectionRef}
      id="journey"
      className="site-section journey"
      aria-labelledby="journey-heading"
      tabIndex={-1}
    >
      <header className="container journey-opening">
        <div className="journey-head-row">
          <div>
            <p className="eyebrow section-label">05 / Engineering Logbook</p>
            <h2 id="journey-heading">
              My journey<span aria-hidden="true">.</span>
            </h2>
          </div>
          <p className="journey-subtitle">
            Stacked chapters in solid sketchbook colors — scroll through the deck or jump straight to a section.
          </p>
        </div>

        <nav className="journey-chapter-nav" aria-label="Journey chapters">
          {chapters.map((chapter, idx) => (
            <button
              key={chapter.id}
              type="button"
              className="journey-chapter-btn"
              style={{ '--card-swatch': chapter.palette.bg } as React.CSSProperties}
              onClick={() => scrollToCard(idx, chapter.id)}
            >
              <span className="journey-swatch-dot" aria-hidden="true" />
              <span className="journey-chapter-num">0{idx + 1}</span>
              <span>{chapter.label}</span>
            </button>
          ))}
        </nav>
      </header>

      <div ref={stackListRef} className="container journey-stack-shell">
        <StackingCards
          totalCards={chapters.length}
          scaleMultiplier={0.025}
          className="journey-stack-list"
        >
          {chapters.map((chapter, index) => {
            const p = chapter.palette
            return (
              <StackingCardItem
                key={chapter.id}
                id={'journey-' + chapter.id}
                index={index}
                topPosition={`${86 + index * 14}px`}
                className="journey-stack-item"
              >
                <article
                  className="journey-stack-card"
                  style={
                    {
                      '--card-bg': p.bg,
                      '--card-ink': p.ink,
                      '--card-muted': p.mutedInk,
                      '--sketch-accent': p.sketchAccent,
                    } as React.CSSProperties
                  }
                >
                  {/* Clean vertically centered editorial copy */}
                  <div className="journey-card-copy">
                    <p className="journey-card-eyebrow">
                      0{index + 1} — {chapter.label}
                    </p>
                    <h3>{chapter.title}</h3>
                    <p className="journey-narrative">{chapter.description}</p>
                    {chapter.meta && <p className="journey-card-meta">{chapter.meta}</p>}
                    {chapter.action}
                  </div>

                  {/* Right: Pencil-Sketched Drafting Sheet Vignette */}
                  <div className="journey-card-sketch">
                    <div className="sketch-frame-bar">
                      <span>FIG 0{index + 1}</span>
                      <span>SKETCHBOOK STUDY</span>
                    </div>
                    <JourneyRoad
                      kind={chapter.kind}
                      accent={p.sketchAccent}
                      caption={chapter.sketchCaption}
                    />
                  </div>
                </article>
              </StackingCardItem>
            )
          })}
          <div className="journey-stack-tail" aria-hidden="true" />
        </StackingCards>
      </div>
    </section>
  )
}
