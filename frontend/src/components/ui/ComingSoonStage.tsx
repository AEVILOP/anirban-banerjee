import { useId, useLayoutEffect, useRef, useState } from 'react'
import { gsap, prefersReducedMotion } from '@/lib/gsap'
import './coming-soon-stage.css'

const WORDMARK_FONT = '"Inter", "Arial Black", "Helvetica Neue", Helvetica, Arial, sans-serif'

export function ComingSoonStage({ label = 'Coming Soon' }: { label?: string }) {
  const uid = useId().replace(/:/g, '')
  const wrapRef = useRef<HTMLDivElement>(null)
  const textRef = useRef<SVGTextElement>(null)
  const [box, setBox] = useState({ x: -24, y: -148, w: 1120, h: 176 })

  useLayoutEffect(() => {
    const el = textRef.current
    if (!el) return

    const syncBox = () => {
      try {
        const b = el.getBBox()
        if (b.width > 0 && b.height > 0) {
          const padX = 24
          const padY = 20
          setBox({
            x: b.x - padX,
            y: b.y - padY,
            w: b.width + padX * 2,
            h: b.height + padY * 2,
          })
        }
      } catch {
        // Fallback viewBox remains valid if getBBox is unavailable
      }
    }

    syncBox()
    let alive = true
    document.fonts?.ready.then(() => {
      if (alive) syncBox()
    })
    window.addEventListener('resize', syncBox)
    return () => {
      alive = false
      window.removeEventListener('resize', syncBox)
    }
  }, [label])

  useLayoutEffect(() => {
    if (!wrapRef.current || prefersReducedMotion()) return
    const ctx = gsap.context(() => {
      gsap.from('.cs-svg', {
        y: 16,
        opacity: 0,
        duration: 0.65,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      })
    }, wrapRef)
    return () => ctx.revert()
  }, [])

  return (
    <section ref={wrapRef} className="cs-stage" aria-label={label}>
      <h1 className="sr-only">{label}</h1>
      <svg
        className="cs-svg"
        viewBox={`${box.x.toFixed(1)} ${box.y.toFixed(1)} ${box.w.toFixed(1)} ${box.h.toFixed(1)}`}
        aria-hidden="true"
      >
        <defs>
          <filter id={`${uid}-ink`} x="-4%" y="-8%" width="108%" height="116%">
            <feTurbulence type="fractalNoise" baseFrequency="0.045" numOctaves="3" seed="11" result="edge" />
            <feDisplacementMap in="SourceGraphic" in2="edge" scale="4.5" xChannelSelector="R" yChannelSelector="G" result="rough" />
            <feTurbulence type="fractalNoise" baseFrequency="0.018 0.32" numOctaves="2" seed="4" result="streak" />
            <feColorMatrix in="streak" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -16 5.6" result="streakA" />
            <feTurbulence type="fractalNoise" baseFrequency="0.7" numOctaves="1" seed="9" result="speck" />
            <feColorMatrix in="speck" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -24 7.0" result="speckA" />
            <feComposite in="streakA" in2="speckA" operator="arithmetic" k1="0" k2="1" k3="1" k4="0" result="holes" />
            <feComposite in="rough" in2="holes" operator="out" />
          </filter>
        </defs>

        <text
          ref={textRef}
          x="0"
          y="0"
          fontSize="148"
          fontWeight="900"
          letterSpacing="-0.03em"
          fill="var(--ink)"
          filter={`url(#${uid}-ink)`}
          style={{ fontFamily: WORDMARK_FONT }}
        >
          {label.toUpperCase()}
        </text>
      </svg>
    </section>
  )
}
