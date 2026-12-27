import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { animate, useMotionTemplate, useMotionValue } from 'motion/react'
import { gsap } from '@/lib/gsap'
import { setSmoothScrollPaused } from '@/lib/smoothScroll'
import { PORTFOLIO } from '@/data/portfolio'
import { CheckerboardWordmark } from '@/components/ui/CheckerboardWordmark'
import App from './App'
import './startup.css'

const motionPreference = '(prefers-reduced-motion: reduce)'
const SWEEP_EASE = [0.76, 0, 0.24, 1] as const

export function Startup() {
  const [initialHasSplash] = useState(
    () =>
      location.pathname === '/' &&
      (!location.hash || location.hash === '#top') &&
      !window.matchMedia(motionPreference).matches,
  )
  const [opening, setOpening] = useState(initialHasSplash)

  const overlayRef = useRef<HTMLDivElement>(null)
  const flyRef = useRef<HTMLDivElement>(null)
  const wipeRef = useRef<HTMLDivElement>(null)
  const floodRef = useRef<HTMLDivElement>(null)
  const openedRef = useRef(false)
  const cancelledRef = useRef(false)

  // Circular iris hole mask matching the classic InkSplash portal reveal
  const hole = useMotionValue(0)
  const holeEdge = useTransformFallback(hole)
  const maskImage = useMotionTemplate`radial-gradient(circle ${hole}px at 50% 50%, transparent ${holeEdge}px, #000 ${hole}px)`

  const finishOpening = useCallback(() => {
    setOpening(false)
  }, [])

  useEffect(() => {
    setSmoothScrollPaused(opening)
    return () => setSmoothScrollPaused(false)
  }, [opening])

  useEffect(() => {
    if (window.location.hash === '#top') {
      window.history.replaceState(null, '', '/')
    }
    if (!opening) return
    const preference = window.matchMedia(motionPreference)
    const onPreferenceChange = () => {
      if (preference.matches) finishOpening()
    }
    preference.addEventListener('change', onPreferenceChange)
    return () => preference.removeEventListener('change', onPreferenceChange)
  }, [opening, finishOpening])

  useLayoutEffect(() => {
    if (!opening) return
    cancelledRef.current = false

    const flyEl = flyRef.current
    const wipeEl = wipeRef.current
    const floodEl = floodRef.current
    const overlayEl = overlayRef.current
    if (!flyEl || !wipeEl || !floodEl || !overlayEl) {
      finishOpening()
      return
    }

    const triggerOpen = () => {
      if (openedRef.current || cancelledRef.current) return
      openedRef.current = true

      const targetEl = document.getElementById('nav-brand-target')
      const originRect = flyEl.getBoundingClientRect()
      const targetRect = targetEl?.getBoundingClientRect()

      const w = overlayEl.offsetWidth || window.innerWidth
      const h = overlayEl.offsetHeight || window.innerHeight
      const maxRadius = Math.hypot(w, h) / 2 + 32

      animate(hole, maxRadius, { duration: 0.82, ease: SWEEP_EASE })

      if (targetRect && targetRect.width > 0 && originRect.width > 0) {
        const dx = targetRect.left - originRect.left
        const dy = targetRect.top - originRect.top
        const scale = targetRect.width / originRect.width

        gsap.set(flyEl, { transformOrigin: '0 0', force3D: true })
        gsap.to(flyEl, {
          x: dx,
          y: dy,
          scale,
          duration: 0.86,
          ease: 'power3.inOut',
          onComplete: () => {
            if (!cancelledRef.current) finishOpening()
          },
        })
      } else {
        gsap.to(flyEl, {
          opacity: 0,
          duration: 0.45,
          onComplete: () => {
            if (!cancelledRef.current) finishOpening()
          },
        })
      }
    }

    const ctx = gsap.context(() => {
      // 1. Outline trace wipe left -> right (0.08s .. 0.68s)
      gsap.fromTo(
        wipeEl,
        { clipPath: 'inset(0% 100% 0% 0%)' },
        { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.6, delay: 0.08, ease: 'power3.out' },
      )

      // 2. Flood sweep across the checkerboard tiles (0.60s .. 1.32s)
      gsap.fromTo(
        floodEl,
        { clipPath: 'circle(0% at -8% 50%)' },
        { clipPath: 'circle(145% at 50% 50%)', duration: 0.72, delay: 0.6, ease: 'power2.inOut' },
      )

      // 3. Brief pause then open dark ink iris + fly checkerboard logo smoothly to navbar
      gsap.delayedCall(1.48, triggerOpen)
    }, overlayRef)

    const onSkip = () => triggerOpen()
    window.addEventListener('keydown', onSkip, { once: true })

    return () => {
      cancelledRef.current = true
      window.removeEventListener('keydown', onSkip)
      ctx.revert()
    }
  }, [opening, hole, finishOpening])

  return (
    <>
      <App hideNavBrand={opening} heroDelay={initialHasSplash ? 1.48 : 0} />
      {opening && (
        <div
          ref={overlayRef}
          className="portfolio-startup"
          role="status"
          aria-live="polite"
          onPointerDown={() => {
            const flyEl = flyRef.current
            const overlayEl = overlayRef.current
            if (openedRef.current || !flyEl || !overlayEl) return
            openedRef.current = true
            const w = overlayEl.offsetWidth || window.innerWidth
            const h = overlayEl.offsetHeight || window.innerHeight
            animate(hole, Math.hypot(w, h) / 2 + 32, { duration: 0.55, ease: SWEEP_EASE })
            const targetRect = document.getElementById('nav-brand-target')?.getBoundingClientRect()
            const originRect = flyEl.getBoundingClientRect()
            if (targetRect && originRect.width) {
              gsap.set(flyEl, { transformOrigin: '0 0', force3D: true })
              gsap.to(flyEl, {
                x: targetRect.left - originRect.left,
                y: targetRect.top - originRect.top,
                scale: targetRect.width / originRect.width,
                duration: 0.58,
                ease: 'power3.inOut',
                onComplete: () => {
                  if (!cancelledRef.current) finishOpening()
                },
              })
            } else {
              finishOpening()
            }
          }}
        >
          <span className="sr-only">Loading {PORTFOLIO.profile.name} portfolio</span>

          <div
            className="startup-ink-curtain"
            aria-hidden="true"
            style={{
              maskImage: maskImage as unknown as string,
              WebkitMaskImage: maskImage as unknown as string,
            }}
          />

          <div ref={flyRef} className="startup-fly-logo" aria-hidden="true">
            <div ref={wipeRef} className="startup-wordmark-outline">
              <CheckerboardWordmark size="splash" />
            </div>
            <div ref={floodRef} className="startup-wordmark-flood">
              <CheckerboardWordmark size="splash" />
            </div>
          </div>
        </div>
      )}
    </>
  )
}

function useTransformFallback(hole: ReturnType<typeof useMotionValue<number>>) {
  const edge = useMotionValue(-1)
  useEffect(() => {
    return hole.on('change', (v) => edge.set(Math.max(0, v - 1.5)))
  }, [hole, edge])
  return edge
}
