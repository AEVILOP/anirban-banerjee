import { useCallback, useLayoutEffect, useRef, useState } from 'react'
import { ScanLine } from 'lucide-react'
import { gsap, prefersReducedMotion } from '@/lib/gsap'
import { PORTFOLIO } from '@/data/portfolio'
import LanyardBadge from '@/components/ui/lanyard-badge'
import './experience.css'

const office = 'IDEAPT DIGITAL'
const SCAN_HOLD_MS = 1000
const RESCAN_COOLDOWN_MS = 950

const internship =
  PORTFOLIO.experience.items.find(item => item.type === 'work') ?? PORTFOLIO.experience.items[0]

type ScanPhase = 'idle' | 'scanning'

export function Experience() {
  const { name, initials, portraitUrl } = PORTFOLIO.profile
  const [portraitFailed, setPortraitFailed] = useState(false)
  const [unlocked, setUnlocked] = useState(false)
  const [scanPhase, setScanPhase] = useState<ScanPhase>('idle')

  const sectionRef = useRef<HTMLElement>(null)
  const narrativeRef = useRef<HTMLDivElement>(null)
  const hasMountedRef = useRef(false)
  const unlockedRef = useRef(false)
  const phaseRef = useRef<ScanPhase>('idle')
  const scanStartRef = useRef<number | null>(null)
  const cooldownUntilRef = useRef(0)
  const progressBarRef = useRef<HTMLSpanElement | null>(null)
  const timerReadoutRef = useRef<HTMLElement | null>(null)
  const lastLabelRef = useRef<string | null>(null)

  unlockedRef.current = unlocked
  phaseRef.current = scanPhase

  useLayoutEffect(() => {
    if (!sectionRef.current || prefersReducedMotion()) return
    const ctx = gsap.context(() => {
      gsap.from('.office-badge-rig', {
        opacity: 0,
        duration: 0.78,
        ease: 'power3.out',
        clearProps: 'opacity',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 80%',
          once: true,
        },
      })
      gsap.from('.punch-scanner .scanner-bezel-top, .punch-scanner .scanner-screen', {
        opacity: 0,
        y: 12,
        duration: 0.65,
        stagger: 0.1,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 80%',
          once: true,
        },
      })
    }, sectionRef)
    return () => ctx.revert()
  }, [])

  useLayoutEffect(() => {
    const el = narrativeRef.current
    if (!el) return
    const items = el.querySelectorAll('.office-narrative-item')

    if (!hasMountedRef.current) {
      hasMountedRef.current = true
      gsap.set(el, { opacity: 0, x: -48, pointerEvents: 'none' })
      gsap.set(items, { opacity: 0, y: 18 })
      return
    }

    if (prefersReducedMotion()) {
      gsap.set(el, { opacity: unlocked ? 1 : 0, x: 0, pointerEvents: unlocked ? 'auto' : 'none' })
      gsap.set(items, { opacity: unlocked ? 1 : 0, y: 0 })
      return
    }

    const ctx = gsap.context(() => {
      if (unlocked) {
        const tl = gsap.timeline()
        tl.to(el, {
          opacity: 1,
          x: 0,
          pointerEvents: 'auto',
          duration: 0.65,
          delay: 0.12,
          ease: 'power3.out',
        }).to(
          items,
          {
            opacity: 1,
            y: 0,
            duration: 0.56,
            stagger: 0.065,
            ease: 'power3.out',
          },
          '<0.08',
        )
      } else {
        gsap.to(items, {
          opacity: 0,
          y: 14,
          duration: 0.28,
          ease: 'power2.in',
        })
        gsap.to(el, {
          opacity: 0,
          x: -48,
          pointerEvents: 'none',
          duration: 0.42,
          ease: 'power2.in',
        })
      }
    }, narrativeRef)

    return () => ctx.revert()
  }, [unlocked])

  const updateScanVisuals = useCallback((ratio: number, label: string | null) => {
    const bar = progressBarRef.current
    if (bar) bar.style.transform = `scaleX(${Math.max(0, Math.min(1, ratio)).toFixed(3)})`
    const readout = timerReadoutRef.current
    if (readout && label !== null && label !== lastLabelRef.current) {
      lastLabelRef.current = label
      readout.textContent = label
    }
  }, [])

  const toggleAccess = useCallback(() => {
    const next = !unlockedRef.current
    unlockedRef.current = next
    phaseRef.current = 'idle'
    scanStartRef.current = null
    cooldownUntilRef.current = performance.now() + RESCAN_COOLDOWN_MS
    updateScanVisuals(next ? 1 : 0, next ? 'Re-hold 1.0s to hide' : 'Hold ID on screen 1.0s')
    setScanPhase('idle')
    setUnlocked(next)
  }, [updateScanVisuals])

  const handleCardFrame = useCallback(
    (frame: {
      cardX: number
      cardY: number
      cardBottomY: number
      dragging: boolean
      stageWidth: number
      stageHeight: number
      releaseDrag: () => void
    }) => {
      const now = performance.now()
      if (now < cooldownUntilRef.current) return

      // Only scans while the dragged card physically rests inside the inner screen box
      const centerX = frame.stageWidth * 0.5
      const dx = Math.abs(frame.cardX - centerX)
      const inScreen =
        frame.dragging &&
        dx < 124 &&
        frame.cardBottomY > frame.stageHeight - 132 &&
        frame.cardBottomY - 276 < frame.stageHeight - 28

      if (inScreen) {
        if (phaseRef.current !== 'scanning') {
          phaseRef.current = 'scanning'
          scanStartRef.current = now
          setScanPhase('scanning')
        }
        const elapsed = now - (scanStartRef.current ?? now)
        const ratio = Math.min(1, elapsed / SCAN_HOLD_MS)
        const seconds = Math.min(1, elapsed / 1000).toFixed(1)
        updateScanVisuals(ratio, `Scanning ${seconds}s / 1.0s`)

        if (elapsed >= SCAN_HOLD_MS) {
          frame.releaseDrag()
          toggleAccess()
        }
        return
      }

      if (phaseRef.current !== 'idle') {
        scanStartRef.current = null
        phaseRef.current = 'idle'
        updateScanVisuals(
          unlockedRef.current ? 1 : 0,
          unlockedRef.current ? 'Re-hold 1.0s to hide' : 'Hold ID on screen 1.0s',
        )
        setScanPhase('idle')
      }
    },
    [toggleAccess, updateScanVisuals],
  )

  const screenTitle =
    scanPhase === 'scanning'
      ? unlocked
        ? 'LOCKING ACCESS'
        : 'SCANNING ID CARD'
      : unlocked
        ? 'ACCESS GRANTED'
        : 'PLACE ID ON SCREEN'

  const screenDefaultSub = unlocked ? 'Re-hold 1.0s to hide' : 'Hold ID on screen 1.0s'

  return (
    <section
      ref={sectionRef}
      id="experience"
      className="site-section office-experience"
      aria-label="Experience badge scanner"
      tabIndex={-1}
    >
      <div className="container office-arena" data-scanned={unlocked ? 'true' : 'false'}>
        {/* Left side: GSAP slides and animates experience in when scanned, hides cleanly when re-scanned */}
        <div
          ref={narrativeRef}
          className="office-narrative"
          aria-hidden={!unlocked}
        >
          <p className="eyebrow section-label office-narrative-item">
            Experience · Verified Access
          </p>

          <h2 id="experience-heading" className="office-narrative-item">
            IDEAPT
            <br />
            DIGITAL<span aria-hidden="true">.</span>
          </h2>

          <div className="office-role-row office-narrative-item">
            <strong>{internship.role}</strong>
            <span>{internship.period}</span>
          </div>

          <p className="office-summary office-narrative-item">
            {internship.summary}
          </p>

          <ul className="office-points office-narrative-item">
            {internship.responsibilities.map(item => (
              <li key={item}>{item}</li>
            ))}
          </ul>

          <div className="office-stack office-narrative-item">
            {internship.technologies.map(tech => (
              <span key={tech}>{tech}</span>
            ))}
          </div>
        </div>

        {/* Center -> smooth GPU slide to right when scanned; re-scanning returns to center */}
        <div className="office-badge-rig">
          {/* Layer 1: Realistic outer scanner chassis with recessed inner screen box */}
          <div
            className="punch-scanner"
            data-phase={scanPhase}
            data-unlocked={unlocked ? 'true' : 'false'}
            aria-live="polite"
          >
            <div className="scanner-bezel-top">
              <span className="scanner-screw" aria-hidden="true" />
              <span className="scanner-model">RX-04 · OPTICAL ID TERMINAL</span>
              <span className="scanner-status-dot" aria-hidden="true" />
            </div>

            {/* Box inside the box: inner recessed optical glass screen */}
            <div className="scanner-screen">
              <span className="screen-corner screen-tl" aria-hidden="true" />
              <span className="screen-corner screen-tr" aria-hidden="true" />
              <span className="screen-corner screen-bl" aria-hidden="true" />
              <span className="screen-corner screen-br" aria-hidden="true" />

              <div className="screen-content">
                <ScanLine size={18} className="screen-glyph" aria-hidden="true" />
                <strong>{screenTitle}</strong>
                <small ref={timerReadoutRef}>{screenDefaultSub}</small>
              </div>

              <span className="screen-progress" aria-hidden="true">
                <span
                  ref={progressBarRef}
                  className="screen-progress-fill"
                  style={{ transform: unlocked ? 'scaleX(1)' : 'scaleX(0)' }}
                />
              </span>
            </div>
          </div>

          {/* Layer 2: Hanging physical ID card + lanyard */}
          <LanyardBadge
            className="office-stage"
            name={name}
            title={office}
            strapText={office}
            strapLabel="IDEAPT DIGITAL"
            strapColor="#171916"
            inkColor="#FF711A"
            cardColor="#F6F8F4"
            cardWidth={184}
            height="clamp(560px, 74svh, 660px)"
            bottomClearance={194}
            flipButton={false}
            onCardFrame={handleCardFrame}
            front={
              <div className="office-id">
                <strong className="office-wordmark">{office}</strong>
                <div className="office-portrait">
                  <img
                    src={
                      portraitUrl && !portraitFailed
                        ? portraitUrl.startsWith('http') || portraitUrl.startsWith('/')
                          ? portraitUrl
                          : import.meta.env.BASE_URL + portraitUrl
                        : import.meta.env.BASE_URL + 'office-portrait-placeholder.svg'
                    }
                    alt={portraitUrl && !portraitFailed ? name : 'Placeholder portrait'}
                    draggable={false}
                    onError={() => {
                      if (portraitUrl) setPortraitFailed(true)
                    }}
                  />
                </div>
                <small>Office ID</small>
                <strong className="office-holder">{name}</strong>
              </div>
            }
            back={
              <div className="office-id office-id-back">
                <strong className="office-wordmark">{office}</strong>
                <b aria-hidden="true">{initials}</b>
                <small>Cardholder</small>
                <strong className="office-holder">{name}</strong>
              </div>
            }
          />

          {/* Layer 3: Optical green laser beam sweeping across the card when placed over screen */}
          <div
            className="scanner-beam-overlay"
            data-phase={scanPhase}
            aria-hidden="true"
          >
            <span className="scanner-green-wash" />
            <span className="scanner-green-laser" />
          </div>
        </div>
      </div>
    </section>
  )
}
