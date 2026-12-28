import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { CheckerboardWordmark } from '@/components/ui/CheckerboardWordmark'
import './startup.css'

const reducedMotion = '(prefers-reduced-motion: reduce)'
const introDeadline = 700

export function Startup() {
  const [opening, setOpening] = useState(() =>
    location.pathname === '/' &&
    (location.hash === '' || location.hash === '#top') &&
    !window.matchMedia(reducedMotion).matches,
  )
  const logoRef = useRef<HTMLSpanElement>(null)

  useLayoutEffect(() => {
    if (!opening) return
    const logo = logoRef.current
    const target = document.querySelector('#nav-brand-target .cn-wordmark')
    if (!logo || !target) return

    const start = logo.getBoundingClientRect()
    const end = target.getBoundingClientRect()
    if (!start.width || !end.width) return

    logo.style.setProperty('--startup-x', end.left - start.left + 'px')
    logo.style.setProperty('--startup-y', end.top - start.top + 'px')
    logo.style.setProperty('--startup-scale', String(end.width / start.width))
  }, [opening])

  useEffect(() => {
    if (!opening) return
    // End the intro even if the browser delays or cancels the CSS animation.
    const timeout = window.setTimeout(() => setOpening(false), introDeadline)
    const preference = window.matchMedia(reducedMotion)
    const skipWithMotionPreference = () => {
      if (preference.matches) setOpening(false)
    }
    const skipWithKeyboard = (event: KeyboardEvent) => {
      if (event.key === 'Escape' || event.key === 'Tab') setOpening(false)
    }
    preference.addEventListener('change', skipWithMotionPreference)
    window.addEventListener('keydown', skipWithKeyboard)
    return () => {
      window.clearTimeout(timeout)
      preference.removeEventListener('change', skipWithMotionPreference)
      window.removeEventListener('keydown', skipWithKeyboard)
    }
  }, [opening])

  if (!opening) return null

  return (
    <button type="button" className="portfolio-startup" onClick={() => setOpening(false)}>
      <span
        className="startup-ink-curtain"
        aria-hidden="true"
        onAnimationEnd={() => setOpening(false)}
      />
      <span ref={logoRef} className="startup-fly-logo" aria-hidden="true">
        <CheckerboardWordmark size="splash" className="startup-wordmark-outline" />
        <CheckerboardWordmark size="splash" className="startup-wordmark-fill" />
      </span>
      <span className="startup-skip">Skip intro</span>
    </button>
  )
}
