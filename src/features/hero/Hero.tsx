import { useLayoutEffect, useRef } from 'react'
import { ArrowRight } from 'lucide-react'
import { gsap, prefersReducedMotion } from '@/lib/gsap'
import { PORTFOLIO } from '@/data/portfolio'
import { Elias } from '@/components/ui/elias-author-hero'
import { PencilUnderline } from '@/components/ui/PencilMark'
import { HeroPortraitSketch } from './HeroPortraitSketch'
import './hero.css'

const { profile } = PORTFOLIO
const [first, ...surname] = profile.name.trim().split(/\s+/)

export function Hero() {
  const scopeRef = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    if (!scopeRef.current || prefersReducedMotion()) return
    const ctx = gsap.context(() => {
      gsap.from('.editorial-actions .button', {
        y: 18,
        opacity: 0,
        duration: 0.72,
        stagger: 0.1,
        delay: 0.25,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      })

      gsap.to('.ea-figure', {
        yPercent: -7,
        ease: 'none',
        scrollTrigger: {
          trigger: scopeRef.current,
          start: 'top top',
          end: 'bottom top',
          scrub: 0.6,
        },
      })

      gsap.to('.ea-intro, .ea-feature', {
        yPercent: -4,
        ease: 'none',
        scrollTrigger: {
          trigger: scopeRef.current,
          start: '40% top',
          end: 'bottom top',
          scrub: 0.6,
        },
      })
    }, scopeRef)
    return () => ctx.revert()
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
              <PencilUnderline className="hero-headline-underline" delay={0.35} />
              <div className="editorial-actions">
                <a className="button button-primary" href="#experience">
                  View experience <ArrowRight size={17} aria-hidden="true" />
                </a>
                <a className="button button-outline" href="#contact">Get in touch</a>
              </div>
            </>
          ),
        }}
        feature={<HeroPortraitSketch />}
        customCursor={false}
        splashMode="off"
        motion={{
          delays: { first: 0, last: 0.08, intro: 0.05 },
          spotlight: { radius: 118, readyAfter: 0.55 },
        }}
      />
    </div>
  )
}
