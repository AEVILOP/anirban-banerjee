import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { GithubIcon } from '@/components/ui/BrandIcons'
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
  const [liveLoaded, setLiveLoaded] = useState(false)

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
          setLiveLoaded(true)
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
      gsap.from('.activity-head-item, .activity-card-wrap', {
        y: 22,
        opacity: 0,
        duration: 0.72,
        stagger: 0.09,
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
      aria-labelledby="activity-heading"
      tabIndex={-1}
    >
      <div className="container">
        <header className="activity-header">
          <div className="activity-head-item">
            <p className="eyebrow section-label">06 / Code Cadence</p>
            <h2 id="activity-heading">
              Contribution skyline<span aria-hidden="true">.</span>
            </h2>
          </div>

          <div className="activity-head-item activity-meta-block">
            <p className="activity-subtitle">
              A year of commit rhythm — toggle between the 3D isometric skyline and the flat heat map, or drag to orbit.
            </p>
            <a
              className="activity-gh-link"
              href={github.href}
              target="_blank"
              rel="noopener noreferrer"
            >
              <GithubIcon width={15} height={15} />
              <span>{username ? `@${username}` : github.handle}</span>
              <ArrowUpRight size={14} aria-hidden="true" />
            </a>
          </div>
        </header>

        <div className="activity-card-wrap">
          <ContributionSkyline
            data={contributions}
            seed={17}
            defaultView="3d"
            palette={SAGE_FOREST_PALETTE}
            unit="commit"
            className="activity-skyline-root"
          />
          <p className="activity-source-note">
            {liveLoaded && username
              ? `Synced live from github.com/${username}`
              : 'Sample activity preview — updates automatically with your live GitHub contributions once your username is added.'}
          </p>
        </div>
      </div>
    </section>
  )
}
