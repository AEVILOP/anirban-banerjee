import { lazy, Suspense, useEffect, useState } from 'react'
import { About } from '@/features/about/About'
import { GitHubActivity } from '@/features/activity/GitHubActivity'
import { ContactFooter } from '@/features/contact/ContactFooter'
import { Journey } from '@/features/journey/Journey'
import { Experience } from '@/features/experience/Experience'
import { Hero } from '@/features/hero/Hero'
import { Navbar } from '@/components/layout/Navbar'
import { Projects } from '@/features/projects/Projects'
import { Skills } from '@/features/skills/Skills'
import { PencilFilters } from '@/components/ui/PencilMark'
import { PORTFOLIO, type Project } from '@/data/portfolio'

const ProjectModal = lazy(() =>
  import('@/features/projects/ProjectModal').then((module) => ({ default: module.ProjectModal })),
)
const ResumeModal = lazy(() =>
  import('@/features/resume/ResumeModal').then((module) => ({ default: module.ResumeModal })),
)

const allProjects: readonly Project[] = PORTFOLIO.projects.items
const publishedProjects: Project[] = PORTFOLIO.projects.items.filter((project) => !project.isPlaceholder)
const featuredProject = publishedProjects.find((project) => project.featured) ?? publishedProjects[0]

function projectFromLocation() {
  return allProjects.find((project) => location.hash === '#case-study/' + project.id) ?? null
}

export function App() {
  const [selectedProject, setSelectedProject] = useState(projectFromLocation)
  const [resumeOpen, setResumeOpen] = useState(false)
  const [projectModalMounted, setProjectModalMounted] = useState(() => projectFromLocation() !== null)
  const [resumeModalMounted, setResumeModalMounted] = useState(false)

  useEffect(() => {
    const syncProject = () => {
      const project = projectFromLocation()
      setSelectedProject(project)
      if (project) {
        setProjectModalMounted(true)
        setResumeOpen(false)
      }
    }

    window.addEventListener('hashchange', syncProject)
    window.addEventListener('popstate', syncProject)
    return () => {
      window.removeEventListener('hashchange', syncProject)
      window.removeEventListener('popstate', syncProject)
    }
  }, [])

  function openProject(project: Project) {
    setProjectModalMounted(true)
    const link = '#case-study/' + project.id
    if (selectedProject) {
      history.replaceState(history.state, '', link)
    } else {
      history.pushState({ portfolioCaseStudy: true }, '', link)
    }
    setSelectedProject(project)
  }

  function closeProject() {
    if (history.state?.portfolioCaseStudy) {
      history.back()
      return
    }
    history.replaceState(history.state, '', '#main-content')
    setSelectedProject(null)
    requestAnimationFrame(() => {
      document.getElementById('main-content')?.focus()
    })
  }

  function openResume() {
    setResumeModalMounted(true)
    setResumeOpen(true)
  }

  return (
    <>
      <PencilFilters />
      <a className="skip-link" href="#main-content">Skip to content</a>
      <Navbar onOpenResume={openResume} />
      <main id="main-content" className="portfolio-content" tabIndex={-1}>
        <Hero />
        <About onOpenResume={openResume} />
        <Skills />
        <Projects projects={allProjects} onSelectProject={openProject} />
        <Experience />
        <Journey project={featuredProject} onSelectProject={openProject} />
        <GitHubActivity />
      </main>
      <ContactFooter onOpenResume={openResume} />
      <Suspense fallback={null}>
        {projectModalMounted && (
          <ProjectModal
            project={selectedProject}
            projects={[...allProjects]}
            onClose={closeProject}
            onSelectProject={openProject}
          />
        )}
        {resumeModalMounted && <ResumeModal open={resumeOpen} onClose={() => setResumeOpen(false)} />}
      </Suspense>
    </>
  )
}

export default App
