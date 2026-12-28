import { useLayoutEffect, useRef } from 'react'
import { ArrowRight } from 'lucide-react'
import { gsap, prefersReducedMotion } from '@/lib/gsap'
import { scrollToTarget } from '@/lib/smoothScroll'
import { usePortfolio } from '@/context/PortfolioContext'
import { Elias } from '@/components/ui/elias-author-hero'
import { PencilUnderline } from '@/components/ui/PencilMark'
import { HeroPortraitSketch } from './HeroPortraitSketch'
import './hero.css'

export function Hero() {
  const { portfolio } = usePortfolio()
  const { profile } = portfolio
  const [first = 'Anirban', ...surname] = profile.name.trim().split(/\s+/)
  const scopeRef = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    if (!scopeRef.current || prefersReducedMotion()) return
    const mm = gsap.matchMedia()
    const ctx = gsap.context(() => {
      mm.add('(min-width: 901px)', () => {
        gsap.to('.ea-figure', {
          yPercent: -7,
          ease: 'none',
          scrollTrigger: {
            trigger: scopeRef.current,
            start: 'top top',
            end: 'bottom top',
            scrub: true,
          },
        })

        gsap.to('.ea-intro, .ea-feature', {
          yPercent: -4,
          ease: 'none',
          scrollTrigger: {
            trigger: scopeRef.current,
            start: '40% top',
            end: 'bottom top',
            scrub: true,
          },
        })
      })
    }, scopeRef)
    return () => {
      mm.revert()
      ctx.revert()
    }
  }, [])

  return (
    <div ref={scopeRef}>
      <Elias
        className="portfolio-editorial"
        name={{ first, last: surname.join(' ') }}
        intro={{
          roles: [],
          headline: [profile.heroHeadline],
          description: '',
          actions: (
            <>
              <PencilUnderline className="hero-headline-underline" delay={0.08} />
              <div className="editorial-actions">
                <a
                  className="button button-primary"
                  href="#projects"
                  onClick={(event) => {
                    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
                    event.preventDefault()
                    scrollToTarget('#projects', { offset: -58 })
                  }}
                >
                  View projects <ArrowRight size={17} aria-hidden="true" />
                </a>
                <a
                  className="button button-outline"
                  href="#contact"
                  onClick={(event) => {
                    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
                    event.preventDefault()
                    scrollToTarget('#contact', { offset: -58 })
                  }}
                >
                  Get in touch
                </a>
              </div>
            </>
          ),
        }}
        feature={<HeroPortraitSketch />}
        customCursor={false}
        introMotion={false}
        splashMode="off"
        motion={{
          delays: { first: 0, last: 0, portrait: 0, intro: 0 },
          letterStagger: 0,
          spotlight: { radius: 118, readyAfter: 0 },
        }}
      />
    </div>
  )
}
