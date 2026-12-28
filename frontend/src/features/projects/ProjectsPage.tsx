import { useMemo } from 'react'
import { ComingSoonStage } from '@/components/ui/ComingSoonStage'
import { GsapFlipCard, type GsapFlipCardItem } from '@/components/ui/gsap-card-flip'
import { usePortfolio } from '@/context/PortfolioContext'
import type { Project } from '@/data/portfolio'

export function ProjectsPage({
  projects: propProjects,
  onSelectProject,
}: {
  projects?: readonly Project[]
  onSelectProject?: (project: Project) => void
}) {
  const { portfolio } = usePortfolio()

  const publishedProjects = useMemo(() => {
    const source = propProjects ?? portfolio.projects.items
    return source.filter((p) => !p.isPlaceholder)
  }, [propProjects, portfolio.projects.items])

  const cardItems: GsapFlipCardItem[] = useMemo(
    () =>
      publishedProjects.map((project, idx) => ({
        id: project.id,
        serial: project.index || String(idx + 1).padStart(2, '0'),
        image: project.mediaUrl || '',
        mediaType: project.mediaType || 'auto',
        alt: `${project.title} preview`,
        title: project.title,
        meta: `${project.index || String(idx + 1).padStart(2, '0')} · ${project.category} · ${project.status}`,
        caption: project.tagline,
        highlights: project.implementation,
        stack: project.stack,
        architecture: project.architecture,
        liveUrl: project.liveUrl,
        githubUrl: project.githubUrl,
        onOpenDetails: onSelectProject ? () => onSelectProject(project) : undefined,
      })),
    [publishedProjects, onSelectProject],
  )

  if (portfolio.comingSoonPages.projectsPage) {
    return <ComingSoonStage label="Coming Soon" />
  }

  return (
    <section id="projects-page" aria-label="Projects showcase">
      <GsapFlipCard
        items={cardItems}
        defaultOpened
        dismissible={false}
        rounded={12}
      />
    </section>
  )
}
