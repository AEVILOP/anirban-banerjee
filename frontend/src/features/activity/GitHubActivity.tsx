import { lazy, Suspense, useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { ContributionDay } from '@/components/ui/contribution-skyline'
import { gsap, prefersReducedMotion } from '@/lib/gsap'
import { usePortfolio } from '@/context/PortfolioContext'
import './activity.css'

const ContributionSkyline = lazy(() => import('@/components/ui/contribution-skyline'))

const SAGE_FOREST_PALETTE = {
  light: ['#C6D8BC', '#86B37E', '#3D784E', '#1E4D30'],
  dark: ['#0e4429', '#006d32', '#26a641', '#39d353'],
}

function extractGitHubUsername(href: string): string | null {
  try {
    const url = new URL(href)
    if (url.hostname !== 'github.com') return null
    const segments = url.pathname.split('/').filter(Boolean)
    return segments[0] ?? null
  } catch {
    return null
  }
}

export function GitHubActivity() {
  const { portfolio } = usePortfolio()
  const sectionRef = useRef<HTMLElement>(null)
  const { github } = portfolio.socials
  const username = !github.isPlaceholder ? extractGitHubUsername(github.href) : null

  const [activity, setActivity] = useState<{
    username: string
    year: number
    through: Date
    days: ContributionDay[] | null
  }>()
  const [nearViewport, setNearViewport] = useState(false)

  useEffect(() => {
    const section = sectionRef.current
    if (!section) return
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      setNearViewport(true)
      observer.disconnect()
    }, { rootMargin: '600px 0px' })
    observer.observe(section)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (!username || !nearViewport) return
    const controller = new AbortController()

    const refresh = async () => {
      const through = new Date()
      const year = through.getFullYear()
      try {
        const response = await fetch(`https://github-contributions-api.jogruber.de/v4/${encodeURIComponent(username)}?y=${year}`, {
          signal: controller.signal,
        })
        if (!response.ok) throw new Error('Could not load GitHub contributions')
        const payload: { contributions?: Array<{ date?: string; count?: number }> } = await response.json()
        if (!Array.isArray(payload.contributions)) throw new Error('Invalid contribution data')
        const days = payload.contributions.filter((item): item is ContributionDay =>
          item && typeof item.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(item.date) &&
          item.date.startsWith(`${year}-`) &&
          typeof item.count === 'number' && Number.isInteger(item.count) && item.count >= 0,
        )
        if (!controller.signal.aborted) setActivity({ username, year, through, days })
      } catch {
        if (controller.signal.aborted) return
        setActivity((previous) => previous?.username === username && previous.year === year
          ? previous
          : { username, year, through, days: null })
      }
    }

    void refresh()
    const timer = window.setInterval(() => { void refresh() }, 60 * 60 * 1000)
    return () => {
      controller.abort()
      window.clearInterval(timer)
    }
  }, [nearViewport, username])

  useLayoutEffect(() => {
    const section = sectionRef.current
    if (!section || prefersReducedMotion()) return

    const ctx = gsap.context(() => {
      gsap.from('.activity-card-wrap', {
        y: 22,
        opacity: 0,
        duration: 0.72,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: section,
          start: 'top 82%',
          once: true,
        },
      })
    }, section)

    return () => ctx.revert()
  }, [])

  const currentActivity = activity?.username === username ? activity : undefined

  return (
    <section
      ref={sectionRef}
      id="activity"
      className="site-section activity-section"
      aria-label="GitHub contribution activity"
      tabIndex={-1}
    >
      <div className="container">
        <div className="activity-card-wrap">
          {currentActivity?.days ? (
            <Suspense fallback={<span className="sr-only" role="status">Loading contribution chart</span>}>
              <ContributionSkyline
                data={currentActivity.days}
                startDate={`${currentActivity.year}-01-01`}
                endDate={`${currentActivity.year}-12-31`}
                statsThrough={currentActivity.through}
                defaultView="3d"
                palette={SAGE_FOREST_PALETTE}
                unit="contribution"
                className="activity-skyline-root"
              />
            </Suspense>
          ) : nearViewport && (
            <div className="activity-status">
              <h2>GitHub activity</h2>
              <p role="status">{currentActivity === undefined && username
                ? 'Loading GitHub contributions…'
                : 'Contribution data is currently unavailable.'}</p>
              {username && <a href={github.href} target="_blank" rel="noreferrer">View GitHub profile</a>}
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
