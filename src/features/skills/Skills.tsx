import { useCallback, useLayoutEffect, useRef, useState } from 'react'
import { gsap, ScrollTrigger, prefersReducedMotion } from '@/lib/gsap'
import { alignScrollPosition, isProgrammaticScroll } from '@/lib/smoothScroll'
import { PORTFOLIO, type SkillCategory, type SkillItem } from '@/data/portfolio'
import { badgePalette } from './badgePalette'
import TeamLanyardRail, { type LanyardMember } from '@/components/ui/team-lanyard-rail'
import TechnologyMark from './TechnologyMark'
import './skills.css'

type RowId = 'frontend' | 'backend' | 'databases' | 'foundations'

interface StackRowConfig {
  id: RowId
  code: string
  title: string
  featured?: boolean
  caption: string
  items: LanyardMember[]
}

const categories: SkillCategory[] = PORTFOLIO.skills.categories

const ROW_BUCKETS: Record<RowId, LanyardMember[]> = {
  frontend: [],
  backend: [],
  databases: [],
  foundations: [],
}

function assignRow(categoryId: string, skill: SkillItem): RowId {
  if (categoryId === 'databases' || ['PostgreSQL', 'Redis'].includes(skill.name)) return 'databases'
  if (categoryId === 'frontend' || ['Vite', 'VS Code'].includes(skill.name)) return 'frontend'
  if (categoryId === 'backend' || ['Docker', 'System Design'].includes(skill.name)) return 'backend'
  return 'foundations'
}

for (const category of categories) {
  const items = category.groups?.flatMap((group) => group.items) ?? category.items ?? []
  for (const skill of items) {
    const rowId = assignRow(category.id, skill)
    ROW_BUCKETS[rowId].push({
      id: skill.name,
      name: skill.name,
      accent: badgePalette(skill.name).accent,
      role: skill.status === 'learning' ? 'Currently learning' : category.title,
      mark: <TechnologyMark name={skill.name} />,
      bio: skill.context,
    })
  }
}

const STACK_ROWS: StackRowConfig[] = [
  {
    id: 'frontend',
    code: '01',
    title: 'Frontend',
    caption: 'Interfaces, typed component architecture & client tooling.',
    items: ROW_BUCKETS.frontend,
  },
  {
    id: 'backend',
    code: '02',
    title: 'Backend',
    featured: true,
    caption: 'APIs, auth flows, middleware orchestration & system scale.',
    items: ROW_BUCKETS.backend,
  },
  {
    id: 'databases',
    code: '03',
    title: 'Databases',
    caption: 'Document modeling, relational schemas, queries & caching.',
    items: ROW_BUCKETS.databases,
  },
  {
    id: 'foundations',
    code: '04',
    title: 'Tools & Foundations',
    caption: 'Version control, debugging workflows, HTTP lifecycle & CS fundamentals.',
    items: ROW_BUCKETS.foundations,
  },
]

const MAX_RAIL_ITEMS = Math.max(...STACK_ROWS.map((row) => row.items.length))
const LAST_STEP = STACK_ROWS.length - 1

export function Skills() {
  const sectionRef = useRef<HTMLElement>(null)
  const pinRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<ScrollTrigger | null>(null)
  const layersRef = useRef<HTMLElement[]>([])

  const activeIndexRef = useRef(0)
  const lockedRef = useRef(false)
  const cooldownUntilRef = useRef(0)
  const aligningUntilRef = useRef(0)
  const exitingUntilRef = useRef(0)
  const lastImpulseTimeRef = useRef(0)
  const lastImpulseDeltaRef = useRef(0)

  const [activeIndex, setActiveIndex] = useState(0)

  const transitionToIndex = useCallback((nextIdx: number, directionOverride?: 1 | -1) => {
    const clamped = Math.max(0, Math.min(LAST_STEP, nextIdx))
    const prevIdx = activeIndexRef.current
    if (clamped === prevIdx) return

    activeIndexRef.current = clamped
    setActiveIndex(clamped)

    const layers = layersRef.current
    const prevEl = layers[prevIdx]
    const nextEl = layers[clamped]
    if (!prevEl || !nextEl) return

    const dir = directionOverride ?? (clamped > prevIdx ? 1 : -1)

    if (prefersReducedMotion()) {
      layers.forEach((layer, i) => {
        gsap.set(layer, { xPercent: 0, opacity: i === clamped ? 1 : 0 })
      })
      return
    }

    gsap.killTweensOf([prevEl, nextEl])
    gsap.fromTo(
      prevEl,
      { xPercent: 0, opacity: 1 },
      {
        xPercent: -102 * dir,
        opacity: 0,
        duration: 0.95,
        ease: 'power2.inOut',
        overwrite: true,
      },
    )
    gsap.fromTo(
      nextEl,
      { xPercent: 102 * dir, opacity: 0 },
      {
        xPercent: 0,
        opacity: 1,
        duration: 1.05,
        ease: 'power2.out',
        overwrite: true,
      },
    )
  }, [])

  useLayoutEffect(() => {
    const section = sectionRef.current
    const pinEl = pinRef.current
    if (!section || !pinEl) return

    const layers = gsap.utils.toArray<HTMLElement>('.stack-rail-layer', pinEl)
    layersRef.current = layers

    layers.forEach((layer, i) => {
      gsap.set(layer, {
        xPercent: i === activeIndexRef.current ? 0 : 102,
        opacity: i === activeIndexRef.current ? 1 : 0,
        force3D: true,
      })
    })

    if (prefersReducedMotion()) return

    const ctx = gsap.context(() => {
      gsap.from('#skills-heading, .stack-stage-nav', {
        y: 22,
        opacity: 0,
        duration: 0.7,
        stagger: 0.08,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: section,
          start: 'top 82%',
          once: true,
        },
      })

      const pinCenter = () => {
        const st = triggerRef.current
        if (!st) return 0
        return st.start + (st.end - st.start) * 0.5
      }

      const engageLock = (entryStep: number) => {
        const now = performance.now()
        if (isProgrammaticScroll() || now < exitingUntilRef.current) return
        if (activeIndexRef.current !== entryStep) {
          transitionToIndex(entryStep, entryStep > activeIndexRef.current ? 1 : -1)
        }
        lockedRef.current = true
        aligningUntilRef.current = now + 480
        cooldownUntilRef.current = now + 600
        alignScrollPosition(pinCenter(), { duration: 0.36, lock: true })
      }

      triggerRef.current = ScrollTrigger.create({
        trigger: pinEl,
        start: 'top top+=72',
        end: '+=85%',
        pin: true,
        pinSpacing: true,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        onEnter: () => engageLock(0),
        onEnterBack: () => engageLock(LAST_STEP),
        onLeave: () => {
          if (performance.now() < aligningUntilRef.current) return
          lockedRef.current = false
        },
        onLeaveBack: () => {
          if (performance.now() < aligningUntilRef.current) return
          lockedRef.current = false
        },
      })
    }, sectionRef)

    const releaseAndExit = (dir: 1 | -1) => {
      const st = triggerRef.current
      lockedRef.current = false
      exitingUntilRef.current = performance.now() + 720
      cooldownUntilRef.current = performance.now() + 400
      if (!st) return
      const exitTarget = dir > 0 ? st.end + 28 : Math.max(0, st.start - 28)
      alignScrollPosition(exitTarget, { duration: 0.44 })
    }

    const handleStepImpulse = (dir: 1 | -1, absDelta: number, now: number) => {
      const sinceLast = now - lastImpulseTimeRef.current
      const prevDelta = lastImpulseDeltaRef.current
      lastImpulseTimeRef.current = now
      lastImpulseDeltaRef.current = absDelta

      // One fast wheel flick or momentum tail counts strictly as ONE step
      if (now < cooldownUntilRef.current) return
      if (sinceLast < 110 && absDelta <= prevDelta * 1.45) return

      const current = activeIndexRef.current
      if (dir > 0) {
        if (current < LAST_STEP) {
          cooldownUntilRef.current = now + 1080
          transitionToIndex(current + 1, 1)
          alignScrollPosition(triggerRef.current ? triggerRef.current.start + (triggerRef.current.end - triggerRef.current.start) * 0.5 : window.scrollY, {
            duration: 0.2,
            lock: true,
          })
        } else {
          releaseAndExit(1)
        }
      } else {
        if (current > 0) {
          cooldownUntilRef.current = now + 1080
          transitionToIndex(current - 1, -1)
          alignScrollPosition(triggerRef.current ? triggerRef.current.start + (triggerRef.current.end - triggerRef.current.start) * 0.5 : window.scrollY, {
            duration: 0.2,
            lock: true,
          })
        } else {
          releaseAndExit(-1)
        }
      }
    }

    const onWheel = (event: WheelEvent) => {
      if (!lockedRef.current) return
      const now = performance.now()
      const st = triggerRef.current
      if (!st || (!st.isActive && now >= aligningUntilRef.current)) {
        lockedRef.current = false
        return
      }
      if (Math.abs(event.deltaY) < Math.abs(event.deltaX)) return
      if (Math.abs(event.deltaY) < 3) return

      event.preventDefault()
      event.stopImmediatePropagation()
      handleStepImpulse(event.deltaY > 0 ? 1 : -1, Math.abs(event.deltaY), now)
    }

    let touchStartX = 0
    let touchStartY = 0
    let touchHandled = false

    const onTouchStart = (event: TouchEvent) => {
      if (!lockedRef.current || event.touches.length !== 1) return
      touchStartX = event.touches[0].clientX
      touchStartY = event.touches[0].clientY
      touchHandled = false
    }

    const onTouchMove = (event: TouchEvent) => {
      if (!lockedRef.current || event.touches.length !== 1) return
      const dx = touchStartX - event.touches[0].clientX
      const dy = touchStartY - event.touches[0].clientY
      if (Math.abs(dy) <= Math.abs(dx) || Math.abs(dy) < 20) return

      event.preventDefault()
      event.stopImmediatePropagation()
      if (!touchHandled) {
        touchHandled = true
        handleStepImpulse(dy > 0 ? 1 : -1, Math.abs(dy), performance.now())
      }
    }

    window.addEventListener('wheel', onWheel, { passive: false, capture: true })
    window.addEventListener('touchstart', onTouchStart, { passive: true, capture: true })
    window.addEventListener('touchmove', onTouchMove, { passive: false, capture: true })

    const rafId = requestAnimationFrame(() => ScrollTrigger.refresh())

    return () => {
      cancelAnimationFrame(rafId)
      window.removeEventListener('wheel', onWheel, { capture: true })
      window.removeEventListener('touchstart', onTouchStart, { capture: true })
      window.removeEventListener('touchmove', onTouchMove, { capture: true })
      lockedRef.current = false
      triggerRef.current = null
      ctx.revert()
    }
  }, [transitionToIndex])

  function jumpToRow(index: number) {
    const clamped = Math.max(0, Math.min(LAST_STEP, index))
    cooldownUntilRef.current = performance.now() + 950
    transitionToIndex(clamped)
    const st = triggerRef.current
    if (st && !prefersReducedMotion()) {
      lockedRef.current = true
      alignScrollPosition(st.start + (st.end - st.start) * 0.5, { duration: 0.42, lock: true })
    }
  }

  const currentRow = STACK_ROWS[activeIndex] ?? STACK_ROWS[0]

  return (
    <section
      ref={sectionRef}
      id="skills"
      className="site-section stack-section"
      aria-labelledby="skills-heading"
      tabIndex={-1}
    >
      <div ref={pinRef} className="stack-pin-shell">
        <div className="container">
          <header className="stack-header">
            <h2 id="skills-heading">
              Tech stack<span aria-hidden="true">.</span>
            </h2>

            <div className="stack-stage-nav" role="group" aria-label="Skill categories">
              {STACK_ROWS.map((row, idx) => (
                <button
                  key={row.id}
                  type="button"
                  className="stack-step-btn"
                  data-active={activeIndex === idx ? 'true' : 'false'}
                  aria-pressed={activeIndex === idx}
                  onClick={() => jumpToRow(idx)}
                >
                  <span className="stack-step-num">{row.code}</span>
                  <span>{row.title}</span>
                </button>
              ))}
            </div>
          </header>

          <div className="stack-active-meta" data-row={activeIndex}>
            <div className="stack-row-head">
              <div className="stack-row-meta">
                <span className="stack-row-num">{currentRow.code}</span>
                <h3>
                  {currentRow.title}
                  <span aria-hidden="true">.</span>
                </h3>
                {currentRow.featured && <span className="stack-row-pill">Primary focus</span>}
              </div>
            </div>

            <div className="stack-row-rule" aria-hidden="true" />
          </div>

          {/* Single fixed bar stays stationary; only the hanging skill layers glide across it */}
          <div className="stack-rail-viewport">
            <div className="stack-fixed-rail" aria-hidden="true">
              <div className="stack-fixed-rail-shadow" />
              <div className="stack-fixed-rail-bar" />
              <div className="stack-fixed-rail-grain" />
              <div className="stack-fixed-rail-cap stack-fixed-rail-cap--left">
                <span />
                <span />
              </div>
              <div className="stack-fixed-rail-cap stack-fixed-rail-cap--right">
                <span />
                <span />
              </div>
            </div>

            <div className="stack-rail-layers">
              {STACK_ROWS.map((row, idx) => (
                <div
                  key={row.id}
                  className="stack-rail-layer"
                  data-active={activeIndex === idx ? 'true' : 'false'}
                  aria-hidden={activeIndex !== idx}
                >
                  <TeamLanyardRail
                    hideRail
                    railCapacity={MAX_RAIL_ITEMS}
                    caption={row.caption}
                    aria-label={`${row.title} technical skills`}
                    items={row.items}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
