import Lenis from 'lenis'
import { gsap, ScrollTrigger, prefersReducedMotion } from './gsap'

let lenisInstance: Lenis | null = null
let programmaticNavigating = false
let programmaticTimer = 0

export function initSmoothScroll(): () => void {
  if (typeof window === 'undefined' || prefersReducedMotion()) {
    return () => {}
  }

  const lenis = new Lenis({
    lerp: 0.085,
    smoothWheel: true,
    wheelMultiplier: 0.9,
    touchMultiplier: 1.15,
    autoRaf: false,
  })

  lenisInstance = lenis
  lenis.on('scroll', ScrollTrigger.update)

  const onTick = (time: number) => {
    lenis.raf(time * 1000)
  }

  gsap.ticker.add(onTick)
  gsap.ticker.lagSmoothing(0)

  let alive = true
  document.fonts?.ready.then(() => {
    if (!alive) return
    lenis.resize()
    ScrollTrigger.refresh()
  })

  return () => {
    alive = false
    window.clearTimeout(programmaticTimer)
    programmaticNavigating = false
    gsap.ticker.remove(onTick)
    lenis.off('scroll', ScrollTrigger.update)
    lenis.destroy()
    if (lenisInstance === lenis) {
      lenisInstance = null
    }
  }
}

export function getLenis(): Lenis | null {
  return lenisInstance
}

export function isProgrammaticScroll(): boolean {
  return programmaticNavigating
}

export function setSmoothScrollPaused(paused: boolean): void {
  if (!lenisInstance) return
  if (paused) lenisInstance.stop()
  else lenisInstance.start()
}

export function alignScrollPosition(
  targetY: number,
  options?: { duration?: number; lock?: boolean; onComplete?: () => void },
): void {
  const reduced = prefersReducedMotion()
  const duration = reduced ? 0 : (options?.duration ?? 0.42)

  if (lenisInstance) {
    lenisInstance.scrollTo(targetY, {
      duration,
      immediate: duration === 0,
      force: true,
      lock: options?.lock ?? false,
      onComplete: options?.onComplete,
    })
    return
  }

  window.scrollTo({ top: targetY, behavior: duration === 0 ? 'auto' : 'smooth' })
  options?.onComplete?.()
}

export function scrollToTarget(
  target: number | string | HTMLElement,
  options?: { immediate?: boolean; offset?: number; duration?: number },
): void {
  const reduced = prefersReducedMotion()
  const immediate = Boolean(options?.immediate || reduced)
  const duration = immediate ? 0 : (options?.duration ?? 1.0)
  const offset = options?.offset ?? 0

  window.clearTimeout(programmaticTimer)

  if (lenisInstance) {
    programmaticNavigating = !immediate
    if (programmaticNavigating) {
      programmaticTimer = window.setTimeout(() => {
        programmaticNavigating = false
      }, Math.round(duration * 1000) + 120)
    }

    lenisInstance.scrollTo(target, {
      immediate,
      offset,
      duration,
      force: true,
      onComplete: () => {
        window.clearTimeout(programmaticTimer)
        programmaticNavigating = false
      },
    })
    return
  }

  if (typeof target === 'number') {
    window.scrollTo({ top: target, behavior: immediate ? 'auto' : 'smooth' })
    return
  }

  const el =
    typeof target === 'string'
      ? document.querySelector<HTMLElement>(target)
      : target
  if (el) {
    const top = el.getBoundingClientRect().top + window.scrollY + offset
    window.scrollTo({ top, behavior: immediate ? 'auto' : 'smooth' })
  }
}
