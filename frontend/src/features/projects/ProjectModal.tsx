import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react'
import { useEffect, useRef } from 'react'
import type { Project } from '@/data/portfolio'
import { PortfolioDialog } from '@/components/ui/PortfolioDialog'

interface ProjectModalProps {
  project: Project | null
  projects: readonly Project[]
  onClose: () => void
  onSelectProject: (project: Project) => void
}

export function ProjectModal({ project, projects, onClose, onSelectProject }: ProjectModalProps) {
  const body = useRef<HTMLDivElement>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  const previousProject = useRef<Project | null>(null)

  useEffect(() => {
    if (body.current) body.current.scrollTop = 0
    if (previousProject.current && project) heading.current?.focus()
    previousProject.current = project
  }, [project])

  const index = project ? projects.findIndex((item) => item.id === project.id) : -1
  const previous = projects[index - 1]
  const next = index >= 0 ? projects[index + 1] : undefined

  return (
    <PortfolioDialog open={project !== null} labelId="case-study-title" className="case-dialog" title="Case study" onClose={onClose}>
      {project && (
        <div className="dialog-content" ref={body}>
          <span className="eyebrow section-label">{project.category} project</span>
          <h2 id="case-study-title" ref={heading} tabIndex={-1}>{project.title}</h2>
          <p className="dialog-intro">{project.tagline}</p>
          <ul className="tag-list" aria-label="Technologies">
            {project.stack.map((technology) => <li key={technology}>{technology}</li>)}
          </ul>
          {(project.githubUrl || project.liveUrl) && (
            <div className="dialog-links">
              {project.githubUrl && <a className="button button-outline" href={project.githubUrl} target="_blank" rel="noreferrer">Source code <ArrowUpRight size={16} aria-hidden="true" /></a>}
              {project.liveUrl && <a className="button button-outline" href={project.liveUrl} target="_blank" rel="noreferrer">Live demo <ArrowUpRight size={16} aria-hidden="true" /></a>}
            </div>
          )}
          {project.problem && (
            <section>
              <h3>The problem</h3>
              <p>{project.problem}</p>
            </section>
          )}
          {Boolean(project.architecture?.length) && (
            <section>
              <h3>Architecture</h3>
              <ol className="architecture-list">
                {project.architecture?.map((step) => (
                  <li key={step.label}><strong>{step.label}</strong><p>{step.detail}</p></li>
                ))}
              </ol>
            </section>
          )}
          {project.contribution && <section><h3>My contribution</h3><p>{project.contribution}</p></section>}
          <section>
            <h3>Implementation</h3>
            <ul className="plain-list">{project.implementation.map((item) => <li key={item}>{item}</li>)}</ul>
          </section>
          {Boolean(project.challenges?.length) && (
            <section>
              <h3>Engineering decisions</h3>
              <dl className="decisions">
                {project.challenges?.map(({ title, approach }) => <div key={title}><dt>{title}</dt><dd>{approach}</dd></div>)}
              </dl>
            </section>
          )}
          {project.note && <p>{project.note}</p>}
          {(previous || next) && (
            <div className="dialog-links">
              {previous && <button className="button button-outline" type="button" onClick={() => onSelectProject(previous)}><ArrowLeft size={16} aria-hidden="true" /> {previous.title}</button>}
              {next && <button className="button button-outline" type="button" onClick={() => onSelectProject(next)}>{next.title} <ArrowRight size={16} aria-hidden="true" /></button>}
            </div>
          )}
        </div>
      )}
    </PortfolioDialog>
  )
}
