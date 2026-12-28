import { useEffect } from 'react'
import { usePortfolio } from '@/context/PortfolioContext'
import { About } from '@/features/about/About'
import { GitHubActivity } from '@/features/activity/GitHubActivity'
import { ContactFooter } from '@/features/contact/ContactFooter'
import { Journey } from '@/features/journey/Journey'
import { Experience } from '@/features/experience/Experience'
import { Hero } from '@/features/hero/Hero'
import { Projects } from '@/features/projects/Projects'
import { Skills } from '@/features/skills/Skills'
import type { Project } from '@/data/portfolio'

export default function HomePage({
  onOpenResume,
  onSelectProject,
}: {
  onOpenResume: () => void
  onSelectProject: (project: Project) => void
}) {
  const { portfolio } = usePortfolio()
  const vis = portfolio.sectionVisibility
  const projects = portfolio.projects.items
  const publishedProjects = projects.filter((project) => !project.isPlaceholder)
  const featuredProject = publishedProjects.find((project) => project.featured) ?? publishedProjects[0]
  const workExperience = portfolio.experience.items.find(
    (item) => item.type === 'work' && !item.isPlaceholder,
  )

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      document.getElementById(location.hash.slice(1))?.scrollIntoView({ block: 'start' })
    })
    return () => cancelAnimationFrame(frame)
  }, [])

  return (
    <>
      <main id="main-content" className="portfolio-content" tabIndex={-1}>
        {vis.hero !== false && <Hero />}
        {vis.about !== false && <About onOpenResume={onOpenResume} />}
        {vis.skills !== false && <Skills />}
        {vis.projects !== false && (
          <Projects projects={publishedProjects} onSelectProject={onSelectProject} />
        )}
        {vis.experience !== false && workExperience && <Experience internship={workExperience} />}
        {vis.journey !== false && (
          <Journey project={featuredProject} onSelectProject={onSelectProject} />
        )}
        {vis.activity !== false && <GitHubActivity />}
      </main>
      {vis.footer !== false && <ContactFooter onOpenResume={onOpenResume} />}
    </>
  )
}
