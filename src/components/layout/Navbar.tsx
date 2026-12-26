import { animate, useMotionValue, useReducedMotion, useSpring } from 'motion/react'
import { ArrowUpRight, Menu, X } from 'lucide-react'
import { type PointerEvent as ReactPointerEvent, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { gsap, prefersReducedMotion } from '@/lib/gsap'
import { PORTFOLIO } from '@/data/portfolio'

const links = ['#about', '#skills', '#projects', '#experience', '#journey', '#contact'].map((href) => ({
  href,
  label: PORTFOLIO.nav.find((item) => item.href === href)?.label ?? href.slice(1),
}))

interface Box {
  left: number
  top: number
  width: number
  height: number
}

interface Point {
  x: number
  y: number
}

function ovalMetrics(box: Box) {
  const cx = box.left + box.width / 2
  const cy = box.top + box.height / 2
  const rx = box.width / 2 + 11
  const ry = Math.max(box.height / 2 - 4, 15)
  return { cx, cy, rx, ry, bottom: cy + ry }
}

/**
 * Samples a wrapped coil around a link whose two ends DO NOT simply meet:
 * the incoming strand crosses beneath, loops fully around the link, and
 * overshoots across the entry strand to form a crisp crossed knot tail.
 */
function sampleKnotCoil(box: Box, counterClockwise: boolean, forExit = false): Point[] {
  const { cx, cy, rx, ry, bottom } = ovalMetrics(box)
  const halfPi = Math.PI / 2
  const dir = counterClockwise ? -1 : 1
  const pts: Point[] = []

  if (!forExit) {
    // Entry strand approaching from below and tucking slightly above bottom-center
    const entryStartX = cx + (counterClockwise ? -14 : 14)
    pts.push({ x: entryStartX, y: bottom + 5 })
    pts.push({ x: cx + (counterClockwise ? -6 : 6), y: bottom + 0.8 })

    // Full 360 wrap + 25 deg overshoot so the finishing end crosses over the entry strand like a knot
    const totalAngle = Math.PI * 2.14
    const steps = 46
    for (let i = 0; i <= steps; i++) {
      const t = i / steps
      const theta = halfPi + dir * totalAngle * t
      const flare = t > 0.84 ? ((t - 0.84) / 0.16) * 4.2 : 0
      pts.push({
        x: cx + rx * Math.cos(theta),
        y: cy + ry * Math.sin(theta) + flare,
      })
    }

    // Crossed knot tail extending cleanly past the entry strand
    const last = pts[pts.length - 1]
    pts.push({
      x: last.x + (counterClockwise ? 7 : -7),
      y: bottom + 5.2,
    })
    return pts
  }

  // Exit coil: starts at the crossed end, unwraps around the oval, and exits tangent toward the bridge
  const totalAngle = Math.PI * 2.14
  const steps = 44
  const startTheta = halfPi - dir * totalAngle
  for (let i = 0; i <= steps; i++) {
    const t = i / steps
    const theta = startTheta + dir * totalAngle * t
    const flare = t < 0.15 ? ((0.15 - t) / 0.15) * 4 : 0
    pts.push({
      x: cx + rx * Math.cos(theta),
      y: cy + ry * Math.sin(theta) + flare,
    })
  }
  return pts
}

/** Sample a sinuous snake-like S-wave bridge between two bottom points. */
function sampleSnakeBridge(p1: Point, p2: Point, steps = 32): Point[] {
  const dx = p2.x - p1.x
  const dy = p2.y - p1.y
  const dist = Math.hypot(dx, dy)
  const waves = dist > 210 ? 3 : 2
  const amp = Math.min(14, Math.max(8, dist * 0.048))
  const pts: Point[] = []
  for (let i = 0; i <= steps; i++) {
    const t = i / steps
    const envelope = Math.sin(t * Math.PI)
    const wave = Math.sin(t * Math.PI * waves) * amp * envelope
    pts.push({
      x: p1.x + dx * t,
      y: p1.y + dy * t + wave + envelope * 7,
    })
  }
  return pts
}

/** Convert sampled points into a smooth quadratic spline SVG `d` string. */
function pointsToSmoothD(pts: Point[]): string {
  if (pts.length === 0) return ''
  if (pts.length === 1) return `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`
  const out: string[] = [`M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`]
  for (let i = 1; i < pts.length - 1; i++) {
    const midX = (pts[i].x + pts[i + 1].x) / 2
    const midY = (pts[i].y + pts[i + 1].y) / 2
    out.push(`Q ${pts[i].x.toFixed(1)} ${pts[i].y.toFixed(1)}, ${midX.toFixed(1)} ${midY.toFixed(1)}`)
  }
  const last = pts[pts.length - 1]
  out.push(`L ${last.x.toFixed(1)} ${last.y.toFixed(1)}`)
  return out.join(' ')
}

/**
 * Builds the single continuous snake path with crossed-knot ends:
 *   - `enter`: draws the knotted coil directly around `to`
 *   - `exit`: unwraps the knotted coil off `from` in place
 *   - `slither`: [Exit coil on `from`] -> [S-wave bridge] -> [Knotted coil on `to`]
 */
function buildSnakeTransition(from: Box | null, to: Box | null): {
  fullD: string
  fromD: string
  bridgeEndD: string
  mode: 'enter' | 'slither' | 'exit'
} {
  if (!from && to) {
    const toPts = sampleKnotCoil(to, true, false)
    return {
      fullD: pointsToSmoothD(toPts),
      fromD: '',
      bridgeEndD: '',
      mode: 'enter',
    }
  }

  if (from && !to) {
    const fromPts = sampleKnotCoil(from, true, false)
    const d = pointsToSmoothD(fromPts)
    return {
      fullD: d,
      fromD: d,
      bridgeEndD: d,
      mode: 'exit',
    }
  }

  if (from && to) {
    const mFrom = ovalMetrics(from)
    const mTo = ovalMetrics(to)
    const movingRight = mTo.cx >= mFrom.cx

    const fromPts = sampleKnotCoil(from, movingRight, true)
    const fromExit = fromPts[fromPts.length - 1]

    const toPts = sampleKnotCoil(to, movingRight, false)
    const toEntry = toPts[0]

    const bridgePts = sampleSnakeBridge(fromExit, toEntry)
    const untilBridgeEnd = [...fromPts, ...bridgePts.slice(1)]
    const fullPts = [...untilBridgeEnd, ...toPts.slice(1)]

    return {
      fullD: pointsToSmoothD(fullPts),
      fromD: pointsToSmoothD(fromPts),
      bridgeEndD: pointsToSmoothD(untilBridgeEnd),
      mode: 'slither',
    }
  }

  return { fullD: '', fromD: '', bridgeEndD: '', mode: 'exit' }
}

export function Navbar({ onOpenResume }: { onOpenResume: () => void }) {
  const [active, setActive] = useState('')
  const [hovered, setHovered] = useState<string | null>(null)
  const [menuOpen, setMenuOpen] = useState(false)

  const toggle = useRef<HTMLButtonElement>(null)
  const header = useRef<HTMLElement>(null)
  const navRef = useRef<HTMLElement>(null)
  const svgRef = useRef<SVGSVGElement>(null)
  const linkRefs = useRef<Record<string, HTMLAnchorElement | null>>({})

  const measureRef = useRef<SVGPathElement>(null)
  const snakeRef = useRef<SVGPathElement>(null)
  const headDotRef = useRef<SVGCircleElement>(null)
  const animRef = useRef<ReturnType<typeof animate> | null>(null)

  const currentOwnerRef = useRef<string | null>(null)
  const clickLockRef = useRef<{ href: string; until: number } | null>(null)
  const shouldReduceMotion = useReducedMotion()

  // Subtle physical sway responding directly to cursor movement inside <nav>
  const rawMouseX = useMotionValue(0)
  const rawMouseY = useMotionValue(0)
  const swayX = useSpring(rawMouseX, { stiffness: 90, damping: 18, mass: 0.8 })
  const swayY = useSpring(rawMouseY, { stiffness: 90, damping: 18, mass: 0.8 })

  useEffect(() => {
    if (!header.current || prefersReducedMotion()) return
    const ctx = gsap.context(() => {
      gsap.from('.identity, nav a, .nav-resume', {
        y: -12,
        opacity: 0,
        duration: 0.65,
        stagger: 0.05,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      })
    }, header)
    return () => ctx.revert()
  }, [])

  useEffect(() => {
    const apply = () => {
      if (!svgRef.current) return
      svgRef.current.style.transform = `translate3d(${swayX.get().toFixed(2)}px, ${swayY.get().toFixed(2)}px, 0)`
    }
    const unsubX = swayX.on('change', apply)
    const unsubY = swayY.on('change', apply)
    return () => {
      unsubX()
      unsubY()
    }
  }, [swayX, swayY])

  const desiredTarget = hovered ?? (active || null)
  const desiredTargetRef = useRef<string | null>(null)
  desiredTargetRef.current = desiredTarget

  useEffect(() => {
    const sections = links
      .map(({ href }) => document.getElementById(href.slice(1)))
      .filter((section): section is HTMLElement => section !== null)

    function update() {
      const lock = clickLockRef.current
      if (lock && performance.now() < lock.until) {
        const targetEl = lock.href ? document.getElementById(lock.href.slice(1)) : null
        const offset = (header.current?.offsetHeight ?? 72) + 42
        const arrived = lock.href
          ? Boolean(targetEl && Math.abs(targetEl.getBoundingClientRect().top - offset) < 32)
          : window.scrollY <= 8
        if (!arrived) return
        clickLockRef.current = null
      } else if (lock) {
        clickLockRef.current = null
      }

      const offset = (header.current?.offsetHeight ?? 72) + 42
      const nearest = sections.findLast((section) => section.getBoundingClientRect().top <= offset)
      const documentHeight = document.documentElement.scrollHeight
      const atBottom = window.scrollY > 0 && window.scrollY + window.innerHeight >= documentHeight - 2
      setActive(atBottom ? '#contact' : nearest ? '#' + nearest.id : '')
    }

    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [])

  useEffect(() => {
    if (!menuOpen) return
    function dismiss(event: PointerEvent) {
      if (!header.current?.contains(event.target as Node)) setMenuOpen(false)
    }
    document.addEventListener('pointerdown', dismiss)
    return () => document.removeEventListener('pointerdown', dismiss)
  }, [menuOpen])

  const getBox = (href: string | null): Box | null => {
    if (!href) return null
    const nav = navRef.current
    const el = linkRefs.current[href]
    if (!nav || !el || nav.offsetParent === null) return null
    if (window.innerWidth <= 650) return null
    return {
      left: el.offsetLeft,
      top: el.offsetTop,
      width: el.offsetWidth,
      height: el.offsetHeight,
    }
  }

  // Slow, deliberate single-snake slither animation whenever `desiredTarget` changes
  useLayoutEffect(() => {
    const snakeEl = snakeRef.current
    const measureEl = measureRef.current
    const dotEl = headDotRef.current
    if (!snakeEl || !measureEl) return

    const fromHref = currentOwnerRef.current
    const toHref = desiredTarget

    if (fromHref === toHref) return

    const fromBox = getBox(fromHref)
    const toBox = getBox(toHref)

    currentOwnerRef.current = toHref
    animRef.current?.stop()

    if (!fromBox && !toBox) {
      snakeEl.style.opacity = '0'
      if (dotEl) dotEl.style.opacity = '0'
      return
    }

    const { fullD, fromD, bridgeEndD, mode } = buildSnakeTransition(fromBox, toBox)
    if (!fullD) {
      snakeEl.style.opacity = '0'
      if (dotEl) dotEl.style.opacity = '0'
      return
    }

    snakeEl.setAttribute('d', fullD)
    const totalLen = snakeEl.getTotalLength()

    let lenFrom = 0
    if (fromD) {
      measureEl.setAttribute('d', fromD)
      lenFrom = measureEl.getTotalLength()
    }

    let lenBridgeEnd = 0
    if (bridgeEndD) {
      measureEl.setAttribute('d', bridgeEndD)
      lenBridgeEnd = measureEl.getTotalLength()
    }
    const lenBridgeOnly = Math.max(0, lenBridgeEnd - lenFrom)
    const lenTo = Math.max(0, totalLen - lenBridgeEnd)

    if (shouldReduceMotion) {
      if (mode === 'exit' || !toBox) {
        snakeEl.style.opacity = '0'
      } else {
        snakeEl.style.opacity = '1'
        snakeEl.style.strokeDasharray = `${lenTo.toFixed(2)} ${(totalLen + 28).toFixed(2)}`
        snakeEl.style.strokeDashoffset = `${(-lenBridgeEnd).toFixed(2)}`
      }
      if (dotEl) dotEl.style.opacity = '0'
      return
    }

    snakeEl.style.opacity = '1'

    if (mode === 'enter') {
      animRef.current = animate(0, 1, {
        duration: 1.05,
        ease: [0.25, 0.85, 0.3, 1],
        onUpdate: (p) => {
          const head = totalLen * p
          const visible = Math.max(4, head)
          snakeEl.style.strokeDasharray = `${visible.toFixed(2)} ${(totalLen + 28).toFixed(2)}`
          snakeEl.style.strokeDashoffset = '0'
          if (dotEl) {
            const pt = snakeEl.getPointAtLength(Math.min(totalLen, head))
            dotEl.setAttribute('cx', pt.x.toFixed(1))
            dotEl.setAttribute('cy', pt.y.toFixed(1))
            dotEl.style.opacity = p < 0.9 ? '1' : `${Math.max(0, (1 - p) / 0.1).toFixed(2)}`
          }
        },
        onComplete: () => {
          snakeEl.style.strokeDasharray = `${totalLen.toFixed(2)} ${(totalLen + 28).toFixed(2)}`
          snakeEl.style.strokeDashoffset = '0'
          if (dotEl) dotEl.style.opacity = '0'
        },
      })
      return () => animRef.current?.stop()
    }

    if (mode === 'exit') {
      animRef.current = animate(0, 1, {
        duration: 0.85,
        ease: [0.35, 0.1, 0.75, 1],
        onUpdate: (p) => {
          const tail = totalLen * p
          const visible = Math.max(0, totalLen - tail)
          snakeEl.style.opacity = `${Math.max(0, 1 - Math.pow(p, 1.6)).toFixed(2)}`
          snakeEl.style.strokeDasharray = `${visible.toFixed(2)} ${(totalLen + 28).toFixed(2)}`
          snakeEl.style.strokeDashoffset = `${(-tail).toFixed(2)}`
          if (dotEl) dotEl.style.opacity = '0'
        },
        onComplete: () => {
          snakeEl.style.opacity = '0'
        },
      })
      return () => animRef.current?.stop()
    }

    // Slow 1.75s slither:
    //  0.00 -> 0.35: head uncoils off `from` and glides 75% across bridge; tail slowly begins leaving `from`
    //  0.35 -> 0.72: head reaches `to` and wraps halfway around; tail completely releases `from` onto bridge
    //  0.72 -> 1.00: head wraps all the way around `to` and crosses over into a knot as tail settles at `to`
    animRef.current = animate(0, 1, {
      duration: 1.75,
      ease: [0.37, 0.02, 0.25, 1],
      onUpdate: (p) => {
        let head = lenFrom
        let tail = 0

        if (p <= 0.35) {
          const t = p / 0.35
          head = lenFrom + 0.75 * lenBridgeOnly * t
          tail = 0.45 * lenFrom * Math.pow(t, 1.2)
        } else if (p <= 0.72) {
          const t = (p - 0.35) / 0.37
          head = lenFrom + 0.75 * lenBridgeOnly + (0.25 * lenBridgeOnly + 0.55 * lenTo) * t
          tail = 0.45 * lenFrom + (0.55 * lenFrom + 0.45 * lenBridgeOnly) * t
        } else {
          const t = (p - 0.72) / 0.28
          head = lenBridgeEnd + lenTo * (0.55 + 0.45 * t)
          tail = lenFrom + 0.45 * lenBridgeOnly + 0.55 * lenBridgeOnly * t
        }

        const visible = Math.max(8, head - tail)
        snakeEl.style.strokeDasharray = `${visible.toFixed(2)} ${(totalLen + 28).toFixed(2)}`
        snakeEl.style.strokeDashoffset = `${(-tail).toFixed(2)}`

        if (dotEl) {
          const pt = snakeEl.getPointAtLength(Math.min(totalLen, Math.max(0, head)))
          dotEl.setAttribute('cx', pt.x.toFixed(1))
          dotEl.setAttribute('cy', pt.y.toFixed(1))
          dotEl.style.opacity = p < 0.9 ? '1' : `${Math.max(0, (1 - p) / 0.1).toFixed(2)}`
        }
      },
      onComplete: () => {
        snakeEl.style.strokeDasharray = `${lenTo.toFixed(2)} ${(totalLen + 28).toFixed(2)}`
        snakeEl.style.strokeDashoffset = `${(-lenBridgeEnd).toFixed(2)}`
        if (dotEl) dotEl.style.opacity = '0'
      },
    })

    return () => animRef.current?.stop()
  }, [desiredTarget, shouldReduceMotion])

  // Resnap resting knotted coil cleanly if nav width changes or fonts finish loading
  useEffect(() => {
    let lastNavWidth = navRef.current?.offsetWidth ?? 0

    const resnap = () => {
      const target = desiredTargetRef.current
      const snakeEl = snakeRef.current
      if (!target || !snakeEl) return
      const box = getBox(target)
      if (!box) return
      const { fullD } = buildSnakeTransition(null, box)
      snakeEl.setAttribute('d', fullD)
      const totalLen = snakeEl.getTotalLength()
      animRef.current?.stop()
      snakeEl.style.opacity = '1'
      snakeEl.style.strokeDasharray = `${totalLen.toFixed(2)} ${(totalLen + 28).toFixed(2)}`
      snakeEl.style.strokeDashoffset = '0'
      if (headDotRef.current) headDotRef.current.style.opacity = '0'
    }

    let ro: ResizeObserver | null = null
    if (navRef.current && 'ResizeObserver' in window) {
      ro = new ResizeObserver(() => {
        const nextWidth = navRef.current?.offsetWidth ?? 0
        if (nextWidth === lastNavWidth) return
        lastNavWidth = nextWidth
        resnap()
      })
      ro.observe(navRef.current)
    }
    window.addEventListener('resize', resnap)
    document.fonts?.ready.then(resnap)

    return () => {
      ro?.disconnect()
      window.removeEventListener('resize', resnap)
    }
  }, [])

  const handleNavPointerMove = (e: ReactPointerEvent<HTMLElement>) => {
    if (shouldReduceMotion || !navRef.current || window.innerWidth <= 650) return
    const rect = navRef.current.getBoundingClientRect()
    const nx = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1
    const ny = ((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 - 1
    rawMouseX.set(nx * 2.5)
    rawMouseY.set(ny * 2)
  }

  const handleNavMouseLeave = () => {
    setHovered(null)
    rawMouseX.set(0)
    rawMouseY.set(0)
  }

  return (
    <header
      className="site-header"
      ref={header}
      onKeyDown={(event) => {
        if (event.key === 'Escape' && menuOpen) {
          setMenuOpen(false)
          toggle.current?.focus()
        }
      }}
    >
      <div className="container nav-inner">
        <a
          className="identity"
          href="#top"
          onClick={() => {
            setMenuOpen(false)
            setHovered(null)
            clickLockRef.current = { href: '', until: performance.now() + 1800 }
            setActive('')
          }}
        >
          <span className="identity-mark" aria-hidden="true">{PORTFOLIO.profile.initials}<b>.</b></span>
          <span>{PORTFOLIO.profile.name}</span>
        </a>
        <button
          className="icon-button menu-toggle"
          type="button"
          ref={toggle}
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={menuOpen}
          aria-controls="site-navigation"
          onClick={() => setMenuOpen(!menuOpen)}
        >
          {menuOpen ? <X size={21} /> : <Menu size={21} />}
        </button>
        <nav
          id="site-navigation"
          ref={navRef}
          aria-label="Main navigation"
          data-open={menuOpen}
          onPointerMove={handleNavPointerMove}
          onMouseLeave={handleNavMouseLeave}
        >
          <svg ref={svgRef} className="nav-string-svg" aria-hidden="true">
            <path ref={measureRef} fill="none" stroke="none" />
            <path
              ref={snakeRef}
              fill="none"
              stroke="var(--pencil-cobalt)"
              strokeWidth={1.9}
              strokeLinecap="round"
              strokeLinejoin="round"
              style={{ opacity: 0 }}
            />
            <circle ref={headDotRef} r={2.8} fill="var(--pencil-cobalt)" style={{ opacity: 0 }} />
          </svg>

          {links.map(({ href, label }) => (
            <a
              key={href}
              href={href}
              ref={(el) => {
                linkRefs.current[href] = el
              }}
              aria-current={active === href ? 'location' : undefined}
              onMouseEnter={() => {
                if (!menuOpen) setHovered(href)
              }}
              onClick={() => {
                clickLockRef.current = { href, until: performance.now() + 2000 }
                setActive(href)
                setHovered(null)
                if (menuOpen) {
                  setMenuOpen(false)
                  document.getElementById(href.slice(1))?.focus({ preventScroll: true })
                }
              }}
            >
              {label}
            </a>
          ))}
        </nav>
        <button className="button button-outline nav-resume" type="button" onClick={() => {
          setMenuOpen(false)
          onOpenResume()
        }}>
          Résumé <ArrowUpRight size={16} aria-hidden="true" />
        </button>
      </div>
    </header>
  )
}
