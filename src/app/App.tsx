import { lazy, Suspense, useCallback, useEffect, useState } from 'react'
import { ScrollTrigger } from '@/lib/gsap'
import { getLenis, initSmoothScroll, scrollToTarget, setSmoothScrollPaused } from '@/lib/smoothScroll'
import { About } from '@/features/about/About'
import { GitHubActivity } from '@/features/activity/GitHubActivity'
import { BeyondCodePage } from '@/features/beyond-code/BeyondCodePage'
import { ContactFooter } from '@/features/contact/ContactFooter'
import { ContactPage } from '@/features/contact/ContactPage'
import { Journey } from '@/features/journey/Journey'
import { Experience } from '@/features/experience/Experience'
import { Hero } from '@/features/hero/Hero'
import { Navbar } from '@/components/layout/Navbar'
import { Projects } from '@/features/projects/Projects'
import { ProjectsPage } from '@/features/projects/ProjectsPage'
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

export type AppRoute = '/' | '/projects' | '/contact' | '/beyond-code'

function routeFromLocation(): AppRoute {
  const path = location.pathname.replace(/\/+$/, '') || '/'
  if (path === '/projects' || path === '/contact' || path === '/beyond-code') {
    return path
  }
  return '/'
}

function projectFromLocation() {
  return allProjects.find((project) => location.hash === '#case-study/' + project.id) ?? null
}

const ROUTE_TITLES: Record<AppRoute, string> = {
  '/': 'Anirban Banerjee — Full-Stack Developer & Backend-Focused Engineer',
  '/projects': 'Projects — Anirban Banerjee',
  '/contact': 'Contact — Anirban Banerjee',
  '/beyond-code': 'Beyond Code — Anirban Banerjee',
}

export function App({
  hideNavBrand = false,
  heroDelay = 0,
}: {
  hideNavBrand?: boolean
  heroDelay?: number
}) {
  const [route, setRoute] = useState<AppRoute>(routeFromLocation)
  const [selectedProject, setSelectedProject] = useState(projectFromLocation)
  const [resumeOpen, setResumeOpen] = useState(false)
  const [projectModalMounted, setProjectModalMounted] = useState(() => projectFromLocation() !== null)
  const [resumeModalMounted, setResumeModalMounted] = useState(false)

  useEffect(() => {
    return initSmoothScroll()
  }, [])

  useEffect(() => {
    setSmoothScrollPaused(Boolean(selectedProject || resumeOpen))
  }, [selectedProject, resumeOpen])

  useEffect(() => {
    document.title = ROUTE_TITLES[route]
    const raf = requestAnimationFrame(() => {
      getLenis()?.resize()
      ScrollTrigger.refresh()
    })
    return () => cancelAnimationFrame(raf)
  }, [route])

  useEffect(() => {
    const syncRouteAndProject = () => {
      setRoute(routeFromLocation())
      const project = projectFromLocation()
      setSelectedProject(project)
      if (project) {
        setProjectModalMounted(true)
        setResumeOpen(false)
      }
    }

    window.addEventListener('hashchange', syncRouteAndProject)
    window.addEventListener('popstate', syncRouteAndProject)
    return () => {
      window.removeEventListener('hashchange', syncRouteAndProject)
      window.removeEventListener('popstate', syncRouteAndProject)
    }
  }, [])

  const navigate = useCallback(
    (targetRoute: AppRoute) => {
      if (targetRoute !== route) {
        history.pushState(null, '', targetRoute)
        setRoute(targetRoute)
        scrollToTarget(0, { immediate: true })
        return
      }

      if (location.pathname !== targetRoute || location.hash || location.search) {
        history.replaceState(null, '', targetRoute)
      }
      scrollToTarget(0)
    },
    [route],
  )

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
    history.replaceState(history.state, '', route)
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
      <Navbar
        currentPath={route}
        onNavigate={navigate}
        hideIdentity={hideNavBrand}
        onOpenResume={openResume}
      />
      <main id="main-content" className="portfolio-content" tabIndex={-1}>
        {route === '/projects' ? (
          <ProjectsPage />
        ) : route === '/contact' ? (
          <ContactPage
            onOpenResume={openResume}
            onBackHome={() => navigate('/')}
          />
        ) : route === '/beyond-code' ? (
          <BeyondCodePage />
        ) : (
          <>
            <Hero introDelay={heroDelay} />
            <About onOpenResume={openResume} />
            <Skills />
            <Projects projects={allProjects} onSelectProject={openProject} />
            <Experience />
            <Journey project={featuredProject} onSelectProject={openProject} />
            <GitHubActivity />
          </>
        )}
      </main>
      {route === '/' && <ContactFooter onOpenResume={openResume} />}
      <Suspense fallback={null}>
        {projectModalMounted && (
          <ProjectModal
            project={selectedProject}
            projects={[...allProjects]}
            onClose={closeProject}
            onSelectProject={openProject}
          />
        )}
        {resumeModalMounted && (
          <ResumeModal open={resumeOpen} onClose={() => setResumeOpen(false)} />
        )}
      </Suspense>
    </>
  )
}

export default App
