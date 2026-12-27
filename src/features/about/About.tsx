import { useLayoutEffect, useRef } from 'react'
import { gsap, prefersReducedMotion } from '@/lib/gsap'
import { PORTFOLIO } from '@/data/portfolio'
import { TearSheetHalf, TearUpSign } from './AboutSketchArtwork'
import './about.css'

export function About({ onOpenResume }: { onOpenResume: () => void }) {
  const sectionRef = useRef<HTMLElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const curtainRef = useRef<HTMLDivElement>(null)
  const leftSheetRef = useRef<HTMLDivElement>(null)
  const rightSheetRef = useRef<HTMLDivElement>(null)
  const tearSignRef = useRef<HTMLDivElement>(null)
  const contentRef = useRef<HTMLDivElement>(null)

  const { profile } = PORTFOLIO

  useLayoutEffect(() => {
    const section = sectionRef.current
    const stage = stageRef.current
    if (!section || !stage || prefersReducedMotion()) return

    const mm = gsap.matchMedia()
    const ctx = gsap.context(() => {
      // Desktop: Tactile top-to-bottom score & asymmetric 3D wing tear revealing About Me
      mm.add('(min-width: 768px)', () => {
        const curtain = curtainRef.current
        const left = leftSheetRef.current
        const right = rightSheetRef.current
        const sign = tearSignRef.current
        const content = contentRef.current
        if (!curtain || !left || !right || !sign || !content) return

        const maskRect = sign.querySelector('.tear-seam-mask-rect')
        const pill = sign.querySelector('.tear-sign-pill')
        const deckleEdges = curtain.querySelectorAll('.tear-deckle-edge')
        const copyItems = content.querySelectorAll('.about-eyebrow, #about-heading, .about-p, .about-actions, .about-desk-figure')

        gsap.set(curtain, { opacity: 1 })
        gsap.set(sign, { opacity: 1 })
        if (maskRect) gsap.set(maskRect, { attr: { height: 0 } })
        if (pill) gsap.set(pill, { opacity: 0.9, y: 0 })
        if (deckleEdges.length) gsap.set(deckleEdges, { opacity: 0 })
        gsap.set([left, right], { xPercent: 0, rotateZ: 0, rotateY: 0, opacity: 1, force3D: true })
        gsap.set(content, { scale: 0.97, opacity: 0.35 })
        gsap.set(copyItems, { y: 18, opacity: 0.2 })

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: stage,
            start: 'top top+=72',
            end: '+=165%',
            scrub: true,
            pin: true,
            pinSpacing: true,
            anticipatePin: 1,
          },
        })

        // 1. Score line unzips quickly top-to-bottom as seam cracks open (0..22)
        if (maskRect) {
          tl.to(maskRect, { attr: { height: 1000 }, duration: 22, ease: 'power1.inOut' }, 0)
        }
        if (deckleEdges.length) {
          tl.to(deckleEdges, { opacity: 1, duration: 10, ease: 'power1.out' }, 10)
        }
        if (pill) {
          tl.to(pill, { y: -12, opacity: 0, duration: 14, ease: 'power1.in' }, 14)
        }

        // 2. Asymmetric 3D paper peel opening smoothly via single keyframes sequence (no tween conflict)
        tl.to(sign, { opacity: 0, duration: 10, ease: 'none' }, 24)
          .to(
            left,
            {
              keyframes: [
                { xPercent: -4.5, rotateZ: -1.3, rotateY: -6, duration: 14, ease: 'power1.out' },
                { xPercent: -102, rotateZ: -3.2, rotateY: -22, opacity: 0.85, duration: 58, ease: 'power2.inOut' },
              ],
            },
            14,
          )
          .to(
            right,
            {
              keyframes: [
                { xPercent: 4.5, rotateZ: 1.5, rotateY: 7, duration: 14, ease: 'power1.out' },
                { xPercent: 102, rotateZ: 3.4, rotateY: 24, opacity: 0.85, duration: 58, ease: 'power2.inOut' },
              ],
            },
            16,
          )
          .to(content, { scale: 1, opacity: 1, duration: 50, ease: 'power2.out' }, 32)
          .to(copyItems, { y: 0, opacity: 1, stagger: 5, duration: 34, ease: 'power2.out' }, 36)
          .to(curtain, { opacity: 0, duration: 14, ease: 'none' }, 80)
          // Brief clean resting beat (94..100) so the reader sees full About Me before unpinning
          .to({}, { duration: 6 }, 94)
      })

      // Mobile (< 768px): clean single-column reveal without pinning
      mm.add('(max-width: 767px)', () => {
        gsap.from('.about-simple-copy > *, .about-desk-figure', {
          y: 20,
          opacity: 0,
          duration: 0.72,
          stagger: 0.08,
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
    <section
      ref={sectionRef}
      id="about"
      className="about-section"
      aria-labelledby="about-heading"
      tabIndex={-1}
    >
      <div ref={stageRef} className="about-stage">
        {/* Physical Paper Tear Curtain Overlay */}
        <div ref={curtainRef} className="about-tear-curtain" aria-hidden="true">
          <div ref={leftSheetRef} className="tear-half tear-half-left">
            <TearSheetHalf side="left" />
          </div>
          <div ref={rightSheetRef} className="tear-half tear-half-right">
            <TearSheetHalf side="right" />
          </div>
          <div ref={tearSignRef} className="tear-sign-wrap">
            <TearUpSign className="tear-sign-svg" />
            <span className="tear-sign-pill">SCROLL TO TEAR</span>
          </div>
        </div>

        {/* Clean, Uncluttered About Me Content + Desk Sketch */}
        <div ref={contentRef} className="about-simple-wrap">
          <div className="container about-simple-grid">
            <div className="about-simple-copy">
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
                    onClick={onOpenResume}
                  >
                    <span>View résumé</span>
                    <span aria-hidden="true">→</span>
                  </button>
                )}
              </div>
            </div>

            <figure className="about-desk-figure">
              <img
                src={`${import.meta.env.BASE_URL}about-desk-sketch.png`}
                alt="Hand-sketched illustration of Anirban's dual-screen coding desk, mechanical keyboard, notebook, and headphones"
                loading="lazy"
                decoding="async"
              />
            </figure>
          </div>
        </div>
      </div>
    </section>
  )
}
