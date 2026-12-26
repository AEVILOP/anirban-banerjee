import { useCallback, useEffect, useState } from 'react'
import { Elias } from '@/components/ui/elias-author-hero'
import { PORTFOLIO } from '@/data/portfolio'
import App from './App'
import './startup.css'

const motionPreference = '(prefers-reduced-motion: reduce)'
const [first, ...surname] = PORTFOLIO.profile.name.trim().split(/\s+/)
const name = { first, last: surname.join(' ') }
const timing = { drawAt: 0, drawDuration: .36, floodAt: .24, floodDuration: .44, openAt: .44, openDuration: .48, fontTimeout: .2 }

export function Startup() {
  const [opening, setOpening] = useState(() =>
    (!location.hash || location.hash === '#top') && !window.matchMedia(motionPreference).matches,
  )
  const finishOpening = useCallback(() => setOpening(false), [])

  useEffect(() => {
    if (!opening) return
    const preference = window.matchMedia(motionPreference)
    const onPreferenceChange = () => { if (preference.matches) finishOpening() }
    preference.addEventListener('change', onPreferenceChange)
    return () => preference.removeEventListener('change', onPreferenceChange)
  }, [opening, finishOpening])

  return opening ? (
    <div className="portfolio-startup" role="status">
      <span className="sr-only">Loading portfolio</span>
      <Elias name={name} splash={timing} className="portfolio-opening" onSplashComplete={finishOpening} />
    </div>
  ) : <App />
}
