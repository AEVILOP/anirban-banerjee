import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from 'react'
import { preload } from 'react-dom'
import { scrollToTarget } from '@/lib/smoothScroll'
import { Navbar } from '@/components/layout/Navbar'
import { PencilFilters } from '@/components/ui/PencilMark'
import { usePortfolio } from '@/context/PortfolioContext'
import { API_BASE } from '@/lib/portfolioApi'
import type { Project } from '@/data/portfolio'
import seo from '@/data/seo.json'

const HomePage = lazy(() => import('./HomePage'))
const ProjectsPage = lazy(() =>
  import('@/features/projects/ProjectsPage').then((module) => ({ default: module.ProjectsPage })),
)
const ContactPage = lazy(() =>
  import('@/features/contact/ContactPage').then((module) => ({ default: module.ContactPage })),
)
const BeyondCodePage = lazy(() =>
  import('@/features/beyond-code/BeyondCodePage').then((module) => ({ default: module.BeyondCodePage })),
)
const AdminPage = lazy(() =>
  import('@/features/admin/AdminPage').then((module) => ({ default: module.AdminPage })),
)

const ProjectModal = lazy(() =>
  import('@/features/projects/ProjectModal').then((module) => ({ default: module.ProjectModal })),
)
const ResumeModal = lazy(() =>
  import('@/features/resume/ResumeModal').then((module) => ({ default: module.ResumeModal })),
)

export type AppRoute = '/' | '/projects' | '/contact' | '/beyond-code' | '/admin'

function routeFromLocation(): AppRoute {
  const path = location.pathname.replace(/\/+$/, '') || '/'
  if (path === '/admin') return API_BASE ? '/admin' : '/'
  if (path === '/projects' || path === '/contact' || path === '/beyond-code') {
    return path
  }
  return '/'
}

function projectFromLocation(projects: readonly Project[]) {
  return projects.find((project) => location.hash === '#case-study/' + project.id) ?? null
}

export function App() {
  const { portfolio } = usePortfolio()
  const allProjects = useMemo(
    () => portfolio.projects.items.filter((project) => !project.isPlaceholder),
    [portfolio.projects.items],
  )
  const [route, setRoute] = useState<AppRoute>(routeFromLocation)
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(() => {
    const match = /^#case-study\/(.+)$/.exec(location.hash)
    return match ? match[1] : null
  })
  const selectedProject = useMemo(
    () => (selectedProjectId ? allProjects.find((p) => p.id === selectedProjectId) ?? null : null),
    [allProjects, selectedProjectId],
  )
  const [resumeOpen, setResumeOpen] = useState(false)
  const [projectModalMounted, setProjectModalMounted] = useState(() => location.hash.startsWith('#case-study/'))
  const [resumeModalMounted, setResumeModalMounted] = useState(false)

  if (route === '/') {
    preload(import.meta.env.BASE_URL + 'anirban-sketch.webp', { as: 'image', fetchPriority: 'high' })
  }

  useEffect(() => {
    const path = location.pathname.replace(/\/+$/, '') === '/admin' ? '/admin' : route
    const page = seo.pages[path]
    const url = seo.origin + path
    const indexable = page.index && (path !== '/projects' || !portfolio.comingSoonPages.projectsPage)
    const meta = {
      'name="description"': page.description,
      'name="robots"': indexable ? 'index, follow' : 'noindex, follow',
      'property="og:title"': page.title,
      'property="og:description"': page.description,
      'property="og:url"': url,
      'name="twitter:title"': page.title,
      'name="twitter:description"': page.description,
    }
    document.title = page.title
    document.querySelector('link[rel="canonical"]')?.setAttribute('href', url)
    for (const [selector, content] of Object.entries(meta)) {
      document.querySelector(`meta[${selector}]`)?.setAttribute('content', content)
    }
  }, [route, portfolio.comingSoonPages.projectsPage])

  useEffect(() => {
    const syncRouteAndProject = () => {
      setRoute(routeFromLocation())
      const project = projectFromLocation(allProjects)
      setSelectedProjectId(project?.id ?? null)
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
  }, [allProjects])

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
    setSelectedProjectId(project.id)
  }

  function closeProject() {
    if (history.state?.portfolioCaseStudy) {
      history.back()
      return
    }
    history.replaceState(history.state, '', route)
    setSelectedProjectId(null)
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
      {route !== '/admin' && (
        <>
          <a className="skip-link" href="#main-content">Skip to content</a>
          <Navbar
            currentPath={route}
            onNavigate={navigate}
            onOpenResume={openResume}
          />
        </>
      )}
      <Suspense fallback={
        <main id="main-content" className="portfolio-content route-loading" tabIndex={-1} aria-busy="true">
          <span className="sr-only" role="status">Loading page</span>
        </main>
      }>
        {route === '/' ? (
          <HomePage onOpenResume={openResume} onSelectProject={openProject} />
        ) : route === '/admin' ? (
          <AdminPage onBackHome={() => navigate('/')} />
        ) : (
          <main id="main-content" className="portfolio-content" tabIndex={-1}>
            {route === '/projects' ? <ProjectsPage projects={allProjects} onSelectProject={openProject} /> : route === '/beyond-code' ? <BeyondCodePage /> : (
              <ContactPage onOpenResume={openResume} onBackHome={() => navigate('/')} />
            )}
          </main>
        )}
      </Suspense>
      <Suspense fallback={null}>
        {projectModalMounted && (
          <ProjectModal
            project={selectedProject}
            projects={allProjects}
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
