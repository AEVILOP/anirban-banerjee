import { useLayoutEffect, useRef, useState } from 'react'
import { gsap, prefersReducedMotion } from '@/lib/gsap'
import { PORTFOLIO } from '@/data/portfolio'
import { ResumeModal } from '@/features/resume/ResumeModal'
import { TearSheetHalf, TearUpSign } from './AboutSketchArtwork'
import './about.css'

export function About() {
  const sectionRef = useRef<HTMLElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const curtainRef = useRef<HTMLDivElement>(null)
  const leftSheetRef = useRef<HTMLDivElement>(null)
  const rightSheetRef = useRef<HTMLDivElement>(null)
  const tearSignRef = useRef<HTMLDivElement>(null)
  const contentRef = useRef<HTMLDivElement>(null)

  const [resumeOpen, setResumeOpen] = useState(false)
  const { profile } = PORTFOLIO

  useLayoutEffect(() => {
    const section = sectionRef.current
    const stage = stageRef.current
    if (!section || !stage || prefersReducedMotion()) return

    const mm = gsap.matchMedia()
    const ctx = gsap.context(() => {
      // Desktop: Slow, deliberate tear-up sign & seam draw, then gradual two-sided paper tear
      mm.add('(min-width: 768px)', () => {
        const curtain = curtainRef.current
        const left = leftSheetRef.current
        const right = rightSheetRef.current
        const sign = tearSignRef.current
        const content = contentRef.current
        if (!curtain || !left || !right || !sign || !content) return

        const signLine = sign.querySelector('.tear-sign-line') as SVGGeometryElement | null
        const lineLen = signLine && typeof signLine.getTotalLength === 'function' ? signLine.getTotalLength() : 900
        if (signLine) gsap.set(signLine, { strokeDasharray: lineLen, strokeDashoffset: lineLen })

        gsap.set(curtain, { opacity: 1 })
        gsap.set(sign, { opacity: 0, scale: 0.94 })
        gsap.set([left, right], { xPercent: 0, rotate: 0, opacity: 1 })
        gsap.set(left, { transformOrigin: '0% 50%' })
        gsap.set(right, { transformOrigin: '100% 50%' })
        gsap.set(content, { scale: 0.96, opacity: 0.25 })

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: stage,
            start: 'top top',
            end: '+=280%',
            scrub: 0.9,
            pin: true,
            pinSpacing: true,
            anticipatePin: 1,
            invalidateOnRefresh: true,
          },
        })

        // 1. Center tear-up sign & dashed line draw very slowly (0..38)
        tl.to(sign, { opacity: 1, scale: 1, duration: 18, ease: 'power1.out' }, 6)
        if (signLine) {
          tl.to(signLine, { strokeDashoffset: 0, duration: 30, ease: 'none' }, 8)
        }

        // 2. Gradual, slow two-sided paper tear revealing About Me cleanly (42..96)
        tl.to(sign, { opacity: 0, duration: 14, ease: 'power1.out' }, 38)
          .to(left, { xPercent: -102, rotate: -1.8, duration: 54, ease: 'power1.inOut' }, 42)
          .to(right, { xPercent: 102, rotate: 1.8, duration: 54, ease: 'power1.inOut' }, 42)
          .to(content, { scale: 1, opacity: 1, duration: 48, ease: 'power1.out' }, 48)
          .to(curtain, { opacity: 0, duration: 10, ease: 'none' }, 90)
      })

      // Mobile (< 768px): clean simple entrance without pinning
      mm.add('(max-width: 767px)', () => {
        gsap.from('.about-simple-copy > *', {
          y: 20,
          opacity: 0,
          duration: 0.75,
          stagger: 0.09,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: stage,
            start: 'top 80%',
            once: true,
          },
        })
      })
    }, sectionRef)

    return () => {
      mm.revert()
      ctx.revert()
    }
  }, [])

  return (
    <>
      <section
        ref={sectionRef}
        id="about"
        className="about-section"
        aria-labelledby="about-heading"
        tabIndex={-1}
      >
        <div ref={stageRef} className="about-stage">
          {/* Tear-Up Curtain Overlay (Desktop slow scroll-driven split) */}
          <div ref={curtainRef} className="about-tear-curtain" aria-hidden="true">
            <div ref={leftSheetRef} className="tear-half tear-half-left">
              <TearSheetHalf side="left" />
            </div>
            <div ref={rightSheetRef} className="tear-half tear-half-right">
              <TearSheetHalf side="right" />
            </div>
            <div ref={tearSignRef} className="tear-sign-wrap">
              <TearUpSign className="tear-sign-svg" />
              <span className="tear-sign-pill">TEAR HERE</span>
            </div>
          </div>

          {/* Clean, Simple, Image-Free About Me Content */}
          <div ref={contentRef} className="about-simple-wrap">
            <div className="container about-simple-copy">
              <p className="about-eyebrow">01 / ABOUT ME</p>
              <h2 id="about-heading" className="about-heading">
                About me<span>.</span>
              </h2>
              <p className="about-p">
                I&apos;m Anirban Banerjee, an engineering graduate and full-stack developer working with the MERN stack. I enjoy building applications cleanly from the database schema up to the user interface.
              </p>
              <p className="about-p">
                My focus is steadily moving deeper into backend engineering, APIs, and reliable system design — understanding what happens beneath the surface and keeping software calm and maintainable.
              </p>

              <div className="about-actions">
                {profile.resumeUrl ? (
                  <a className="about-link-btn" href={profile.resumeUrl} download>
                    <span>View résumé</span>
                    <span aria-hidden="true">→</span>
                  </a>
                ) : (
                  <button
                    type="button"
                    className="about-link-btn"
                    onClick={() => setResumeOpen(true)}
                  >
                    <span>View résumé</span>
                    <span aria-hidden="true">→</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      <ResumeModal open={resumeOpen} onClose={() => setResumeOpen(false)} />
    </>
  )
}
