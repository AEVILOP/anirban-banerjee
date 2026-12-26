import { useLayoutEffect, useMemo, useRef } from 'react'
import { gsap, prefersReducedMotion } from '@/lib/gsap'
import { PORTFOLIO, type Project } from '@/data/portfolio'
import { FrostedFolderLookbook, type FolderSheet } from '@/components/ui/frosted-folder-lookbook'
import './projects.css'

const SHEET_MEDIA = [
  {
    image: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=900&q=80',
    alt: 'Structured code editor representing the Dev AI Blog MERN architecture',
  },
  {
    image: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=900&q=80',
    alt: 'Server infrastructure racks representing backend REST APIs and services',
  },
  {
    image: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=900&q=80',
    alt: 'Minimal workstation representing full-stack web application delivery',
  },
  {
    image: 'https://images.unsplash.com/photo-1544197150-b99a580bb7a8?auto=format&fit=crop&w=900&q=80',
    alt: 'Network cabling detail representing reliable backend routing and data flow',
  },
] as const

function ProjectsSketchLines() {
  return (
    <svg
      className="projects-bg-sketch"
      width="100%"
      height="100%"
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <pattern
          id="projects-pencil-hatch"
          width="11"
          height="11"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(42)"
        >
          <line
            x1="0"
            y1="0"
            x2="0"
            y2="11"
            stroke="currentColor"
            strokeWidth="1"
            strokeOpacity="0.11"
          />
        </pattern>
      </defs>
      <rect
        width="100%"
        height="100%"
        fill="url(#projects-pencil-hatch)"
        filter="url(#graphite-stroke)"
      />
    </svg>
  )
}

interface ProjectsProps {
  projects: readonly Project[]
  onSelectProject: (project: Project) => void
}

export function Projects({ projects, onSelectProject }: ProjectsProps) {
  const sectionRef = useRef<HTMLElement>(null)

  const sheets: FolderSheet[] = useMemo(
    () =>
      projects.slice(0, 4).map((project, index) => {
        const media = SHEET_MEDIA[index % SHEET_MEDIA.length]
        return {
          image: media.image,
          alt: media.alt,
          code: `${project.index} · ${project.category}`,
          title: project.title,
          detail: project.isPlaceholder ? 'Editable project slot' : project.stack.slice(0, 3).join(' · '),
        }
      }),
    [projects],
  )

  useLayoutEffect(() => {
    const section = sectionRef.current
    if (!section || prefersReducedMotion()) return

    const ctx = gsap.context(() => {
      gsap.from('.projects-head-item', {
        y: 24,
        opacity: 0,
        duration: 0.72,
        stagger: 0.08,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: section,
          start: 'top 82%',
          once: true,
        },
      })

      gsap.from('.projects-bg-sketch', {
        opacity: 0,
        duration: 0.9,
        ease: 'power2.out',
        clearProps: 'opacity',
        scrollTrigger: {
          trigger: section,
          start: 'top 85%',
          once: true,
        },
      })
    }, section)

    return () => ctx.revert()
  }, [])

  if (projects.length === 0) return null

  return (
    <section
      ref={sectionRef}
      id="projects"
      className="site-section projects-section"
      aria-labelledby="projects-heading"
      tabIndex={-1}
    >
      <ProjectsSketchLines />

      <div className="container">
        <div className="section-heading">
          <div className="projects-head-item">
            <p className="eyebrow section-label">03 / Selected Work</p>
            <h2 id="projects-heading">
              Things I&apos;ve built<span>.</span>
            </h2>
          </div>
          <p className="section-description projects-head-item">
            Open the frosted dossier to fan out the project sheets and inspect any build.
          </p>
        </div>
      </div>

      <FrostedFolderLookbook
        className="projects-folder-stage"
        tint="#585E55"
        paper="#F6F8F4"
        background="transparent"
        title="Dossier 01"
        subtitle="Selected Engineering Builds"
        line={`${PORTFOLIO.profile.stackSummary} · Backend Focus`}
        footer="Click sleeve to open"
        wordmark={PORTFOLIO.profile.initials}
        openLabel="Open project dossier"
        closeLabel="Close project dossier"
        sheets={sheets}
        onSheetClick={(_sheet, index) => {
          const target = projects[index]
          if (target) onSelectProject(target)
        }}
        height="clamp(460px, calc(100svh - var(--nav-height) - 165px), 820px)"
      />
    </section>
  )
}

export default Projects
