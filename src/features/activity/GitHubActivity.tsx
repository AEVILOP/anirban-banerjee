import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import ContributionSkyline, { type ContributionDay } from '@/components/ui/contribution-skyline'
import { gsap, prefersReducedMotion } from '@/lib/gsap'
import { PORTFOLIO } from '@/data/portfolio'
import './activity.css'

const SAGE_FOREST_PALETTE = {
  light: ['#C6D8BC', '#86B37E', '#3D784E', '#1E4D30'],
  dark: ['#0e4429', '#006d32', '#26a641', '#39d353'],
}

function extractGitHubUsername(href: string): string | null {
  try {
    const url = new URL(href)
    if (!url.hostname.includes('github.com')) return null
    const segments = url.pathname.split('/').filter(Boolean)
    return segments[0] ?? null
  } catch {
    return null
  }
}

export function GitHubActivity() {
  const sectionRef = useRef<HTMLElement>(null)
  const { github } = PORTFOLIO.socials
  const username = !github.isPlaceholder ? extractGitHubUsername(github.href) : null

  const [contributions, setContributions] = useState<ContributionDay[] | undefined>(undefined)

  useEffect(() => {
    if (!username) return
    const controller = new AbortController()

    fetch(`https://github-contributions-api.jogruber.de/v4/${encodeURIComponent(username)}?y=last`, {
      signal: controller.signal,
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((payload: { contributions?: Array<{ date?: string; count?: number }> } | null) => {
        const list = payload?.contributions
        if (!Array.isArray(list) || list.length === 0) return
        const normalized: ContributionDay[] = list
          .filter((item): item is { date: string; count: number } => typeof item.date === 'string' && typeof item.count === 'number')
          .map((item) => ({ date: item.date, count: item.count }))
        if (normalized.length > 0) {
          setContributions(normalized)
        }
      })
      .catch(() => {
        // Silently fall back to preview grid if offline or rate-limited
      })

    return () => controller.abort()
  }, [username])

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
          <ContributionSkyline
            data={contributions}
            seed={17}
            defaultView="3d"
            palette={SAGE_FOREST_PALETTE}
            unit="commit"
            className="activity-skyline-root"
          />
        </div>
      </div>
    </section>
  )
}
