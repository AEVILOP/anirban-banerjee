import { useLayoutEffect, useRef, type ReactNode } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { gsap, prefersReducedMotion } from '@/lib/gsap'
import StackingCards, { StackingCardItem } from '@/components/ui/stacking-cards'
import { JourneyRoad, type SketchKind } from './JourneyRoad'
import { usePortfolio } from '@/context/PortfolioContext'
import type { PortfolioPayloadData } from '@/lib/portfolioApi'
import type { ExperienceItem, Project } from '@/data/portfolio'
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
]

function chaptersFor(
  portfolio: PortfolioPayloadData,
  project: Project | undefined,
  onSelect: (project: Project) => void,
): Chapter[] {
  const { profile, experience, about } = portfolio
  const allExperience: ExperienceItem[] = experience.items
  const education = allExperience.find((item) => item.type === 'education' && !item.isPlaceholder)
  const internship = allExperience.find((item) => item.type === 'work' && !item.isPlaceholder)
  const milestone = allExperience.find((item) => item.type === 'milestone' && !item.isPlaceholder)

  const chapters: Chapter[] = [
    {
      id: 'profile',
      label: 'Profile',
      title: profile.name,
      description: about.paragraphs[0] || '',
      meta: `${profile.role} · ${profile.stackSummary}`,
      kind: 'profile',
      palette: CARD_PALETTES[0],
      sketchCaption: 'Sketch diagram showing request flow from UI click through API contract to database',
    },
  ]

  if (education) {
    chapters.push({
      id: 'college',
      label: 'Education',
      title: education.organization,
      description: education.role,
      meta: [education.period, education.summary].filter(Boolean).join(' · '),
      kind: 'college',
      palette: CARD_PALETTES[1],
      sketchCaption: 'Illustration of campus columns alongside a branching diagram',
    })
  }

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
      sketchCaption: 'Illustration of the React, Express, MongoDB, and AI technologies listed for DevBlog.AI',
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

  return chapters
}

export function Journey({ project, onSelectProject }: { project?: Project; onSelectProject: (project: Project) => void }) {
  const { portfolio } = usePortfolio()
  const chapters = chaptersFor(portfolio, project, onSelectProject)
  const sectionRef = useRef<HTMLElement>(null)

  useLayoutEffect(() => {
    if (!sectionRef.current || prefersReducedMotion()) return
    const ctx = gsap.context(() => {
      gsap.from('#journey-heading', {
        y: 20,
        opacity: 0,
        duration: 0.65,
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

  return (
    <section
      ref={sectionRef}
      id="journey"
      className="site-section journey"
      aria-labelledby="journey-heading"
      tabIndex={-1}
    >
      <header className="container journey-opening">
        <h2 id="journey-heading">
          My journey<span aria-hidden="true">.</span>
        </h2>
      </header>

      <div className="container journey-stack-shell">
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
