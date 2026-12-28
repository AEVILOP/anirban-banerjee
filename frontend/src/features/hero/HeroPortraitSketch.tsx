import { useEffect, useId, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react'
import { animate, motion, useMotionTemplate, useMotionValue, useReducedMotion, useSpring } from 'motion/react'
import { RotateCcw } from 'lucide-react'
import { gsap, prefersReducedMotion } from '@/lib/gsap'

interface StrokeDef {
  d: string
  width: number
}

const SPOT_EASE = [0.16, 1, 0.3, 1] as const
const SPOT_SPRING = { stiffness: 380, damping: 36, mass: 0.6 }
const SPOT_RADIUS = 115

// Hand-ordered diagonal pencil sweep strokes covering the full 750x1000 frame top-to-bottom
const SKETCH_MASK_STROKES: StrokeDef[] = (() => {
  const strokes: StrokeDef[] = []
  for (let i = 0; i < 28; i++) {
    const yStart = 20 + i * 36
    const bend = (i % 2 === 0 ? 1 : -1) * 32
    const d =
      i % 2 === 0
        ? `M 0 ${yStart + 44} Q 375 ${yStart + bend}, 750 ${yStart - 38}`
        : `M 750 ${yStart + 38} Q 375 ${yStart + bend}, 0 ${yStart - 44}`
    strokes.push({ d, width: 48 })
  }
  for (let j = 0; j < 16; j++) {
    const yMid = 30 + j * 64
    strokes.push({
      d: `M -10 ${yMid - 20} L 760 ${yMid + 24}`,
      width: 74,
    })
  }
  return strokes
})()

/**
 * Renders the full-frame graphite pencil sketch portrait inside Hero, draws it
 * on demand, and reveals the original colorful portrait
 * inside a circular cursor spotlight on hover (matching the Hero name effect).
 */
export function HeroPortraitSketch() {
  const uid = useId()
  const maskId = `portrait-sketch-mask-${uid}`
  const rootRef = useRef<HTMLDivElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const tlRef = useRef<gsap.core.Timeline | null>(null)
  const spotOpenRef = useRef(false)
  const [loadColor, setLoadColor] = useState(false)

  const reduceMotion = useReducedMotion()
  const spotX = useMotionValue(0)
  const spotY = useMotionValue(0)
  const spotRadius = useMotionValue(0)
  const spotCentreX = useSpring(spotX, SPOT_SPRING)
  const spotCentreY = useSpring(spotY, SPOT_SPRING)
  const colorMask = useMotionTemplate`radial-gradient(circle ${spotRadius}px at ${spotCentreX}px ${spotCentreY}px, #000 calc(${spotRadius}px - 8px), transparent calc(${spotRadius}px + 2px))`

  const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (reduceMotion || event.pointerType === 'touch' || !stageRef.current) return
    const rect = stageRef.current.getBoundingClientRect()
    const x = event.clientX - rect.left
    const y = event.clientY - rect.top
    if (!spotOpenRef.current) {
      spotOpenRef.current = true
      setLoadColor(true)
      if (spotRadius.get() < 1) {
        spotCentreX.jump(x)
        spotCentreY.jump(y)
      }
      animate(spotRadius, SPOT_RADIUS, { duration: 0.6, ease: SPOT_EASE })
    }
    spotX.set(x)
    spotY.set(y)
  }

  const handlePointerLeave = () => {
    if (!spotOpenRef.current) return
    spotOpenRef.current = false
    animate(spotRadius, 0, { duration: 0.45, ease: SPOT_EASE })
  }

  const playSketch = () => {
    const root = rootRef.current
    if (!root) return

    tlRef.current?.kill()

    const guides = gsap.utils.toArray<SVGGeometryElement>('.portrait-guide-stroke', root)
    const maskStrokes = gsap.utils.toArray<SVGGeometryElement>('.portrait-mask-stroke', root)
    const imageEl = root.querySelector<SVGImageElement>('.portrait-raster')
    const captionEl = root.querySelector('.portrait-caption')

    if (!imageEl) return
    if (prefersReducedMotion()) {
      imageEl.removeAttribute('mask')
      gsap.set(imageEl, { opacity: 1 })
      gsap.set(guides, { strokeDashoffset: 0 })
      if (captionEl) gsap.set(captionEl, { opacity: 1, y: 0 })
      return
    }

    guides.forEach((p) => {
      const len = typeof p.getTotalLength === 'function' ? p.getTotalLength() : 280
      gsap.set(p, { strokeDasharray: len, strokeDashoffset: len })
    })

    maskStrokes.forEach((p) => {
      const len = typeof p.getTotalLength === 'function' ? p.getTotalLength() : 820
      gsap.set(p, { strokeDasharray: len, strokeDashoffset: len })
    })

    imageEl.setAttribute('mask', 'url(#' + maskId + ')')
    const tl = gsap.timeline({ onComplete: () => imageEl.removeAttribute('mask') })
    tlRef.current = tl

    gsap.set(imageEl, { opacity: 0.72 })

    tl.to(guides, {
      strokeDashoffset: 0,
      duration: 0.7,
      stagger: 0.06,
      ease: 'power2.out',
    })
      .to(
        maskStrokes,
        {
          strokeDashoffset: 0,
          duration: 0.45,
          stagger: 0.062,
          ease: 'power1.inOut',
        },
        '-=0.35',
      )
      .to(
        imageEl,
        {
          opacity: 1,
          duration: 1.6,
          ease: 'power2.out',
        },
        0.5,
      )
      .fromTo(
        captionEl,
        { opacity: 0, y: 6 },
        { opacity: 1, y: 0, duration: 0.55, ease: 'power2.out' },
        '-=0.8',
      )
  }

  useEffect(() => () => { tlRef.current?.kill() }, [])

  return (
    <div ref={rootRef} className="hero-portrait-sketch">
      <div
        ref={stageRef}
        className="portrait-stage"
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
      >
        <svg
          viewBox="0 0 750 1000"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="hero-portrait-svg"
          role="img"
          aria-label="Graphite pencil sketch portrait of Anirban Banerjee"
        >
          <defs>
            <mask id={maskId}>
              <rect width="750" height="1000" fill="black" />
              {SKETCH_MASK_STROKES.map((s, idx) => (
                <path
                  key={idx}
                  className="portrait-mask-stroke"
                  d={s.d}
                  stroke="white"
                  strokeWidth={s.width}
                  strokeLinecap="round"
                />
              ))}
            </mask>
          </defs>

          {/* Outer hand-drawn drafting frame corners */}
          <path
            className="portrait-guide-stroke"
            d="M16 64 V16 H64 M686 16 H734 V64 M16 936 V984 H64 M686 984 H734 V936"
            stroke="currentColor"
            strokeOpacity="0.48"
            strokeWidth="1.8"
            strokeLinecap="round"
          />

          {/* Base graphite pencil sketch drawn stroke by stroke */}
          <image
            href={`${import.meta.env.BASE_URL}anirban-sketch.webp`}
            x="0"
            y="0"
            width="750"
            height="1000"
            preserveAspectRatio="xMidYMid meet"
            className="portrait-raster"
          />
        </svg>

        {/* Original colorful portrait revealed cleanly inside cursor spotlight on hover */}
        {loadColor && (
          <motion.img
            src={`${import.meta.env.BASE_URL}anirban-color.webp`}
            alt=""
            aria-hidden="true"
            draggable={false}
            decoding="async"
            className="portrait-color-layer"
            style={{ maskImage: colorMask, WebkitMaskImage: colorMask }}
          />
        )}
      </div>

      <div className="portrait-caption">
        <span>FIG. 01 — GRAPHITE PORTRAIT</span>
        <button
          type="button"
          className="portrait-replay"
          onClick={playSketch}
          aria-label="Replay portrait sketch animation"
          title="Replay sketch"
        >
          <RotateCcw size={12} aria-hidden="true" />
          Re-sketch
        </button>
      </div>
    </div>
  )
}
