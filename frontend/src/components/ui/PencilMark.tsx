import { useLayoutEffect, useRef } from 'react'
import { gsap, prefersReducedMotion } from '@/lib/gsap'

/**
 * Global hidden SVG filter definitions that give display serif typography and
 * hand-drawn strokes authentic graphite-on-sage-paper tooth.
 */
export function PencilFilters() {
  return (
    <svg width="0" height="0" aria-hidden="true" focusable="false" className="sr-only">
      <defs>
        {/* Subtle graphite edge grain for large black serif headings */}
        <filter id="graphite-heading" x="-2%" y="-4%" width="104%" height="108%">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.06 0.22"
            numOctaves="2"
            seed="7"
            result="grain"
          />
          <feDisplacementMap
            in="SourceGraphic"
            in2="grain"
            scale="0.85"
            xChannelSelector="R"
            yChannelSelector="G"
          />
        </filter>

        {/* Slightly coarser HB pencil edge tooth for outlined letters & ink strokes */}
        <filter id="graphite-stroke" x="-3%" y="-6%" width="106%" height="112%">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.08 0.28"
            numOctaves="2"
            seed="13"
            result="grain"
          />
          <feDisplacementMap
            in="SourceGraphic"
            in2="grain"
            scale="1.2"
            xChannelSelector="R"
            yChannelSelector="G"
          />
        </filter>
      </defs>
    </svg>
  )
}

/**
 * Hand-drawn double-pass graphite pencil underline that draws itself in on
 * mount or scroll reveal.
 */
export function PencilUnderline({
  className = '',
  delay = 0.35,
}: {
  className?: string
  delay?: number
}) {
  const wrapRef = useRef<SVGSVGElement>(null)

  useLayoutEffect(() => {
    const svg = wrapRef.current
    if (!svg || prefersReducedMotion()) return

    const ctx = gsap.context(() => {
      const paths = gsap.utils.toArray<SVGPathElement>('.pencil-ul-path', svg)
      paths.forEach((p) => {
        const len = p.getTotalLength()
        gsap.set(p, { strokeDasharray: len, strokeDashoffset: len })
      })
      gsap.to('.pencil-ul-path', {
        strokeDashoffset: 0,
        duration: 0.8,
        delay,
        stagger: 0.12,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: svg,
          start: 'top 90%',
          once: true,
        },
      })
    }, wrapRef)

    return () => ctx.revert()
  }, [delay])

  return (
    <svg
      ref={wrapRef}
      viewBox="0 0 260 16"
      preserveAspectRatio="none"
      fill="none"
      aria-hidden="true"
      className={`pencil-underline ${className}`}
    >
      <path
        className="pencil-ul-path"
        d="M3 9.5 C64 6.5, 192 5.8, 256 8.2"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
      <path
        className="pencil-ul-path"
        d="M12 13.2 C86 10.6, 178 10.2, 246 11.8"
        stroke="currentColor"
        strokeOpacity="0.45"
        strokeWidth="1.05"
        strokeLinecap="round"
      />
    </svg>
  )
}
