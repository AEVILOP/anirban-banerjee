import { prefersReducedMotion } from './gsap'

export function scrollToTarget(
  target: number | string,
  options?: { immediate?: boolean; offset?: number },
): void {
  let top: number
  if (typeof target === 'number') {
    top = target
  } else {
    const element = document.querySelector(target)
    if (!element) return
    top = element.getBoundingClientRect().top + window.scrollY + (options?.offset ?? 0)
  }

  window.scrollTo({
    top,
    behavior: options?.immediate || prefersReducedMotion() ? 'instant' : 'smooth',
  })
}
