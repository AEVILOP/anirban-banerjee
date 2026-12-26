import type { Transition, Variants } from 'motion/react'

/**
 * Shared motion curve — inspired by damped mechanical precision:
 * brisk departure, crisp settle, zero bounce.
 */
export const MOTION_EASE = [0.22, 1, 0.36, 1] as const

export const MOTION_TRANSITION: Transition = {
  duration: 0.58,
  ease: MOTION_EASE,
}

export const MOTION_FAST: Transition = {
  duration: 0.28,
  ease: MOTION_EASE,
}

export const VIEWPORT_CONFIG = {
  once: true,
  amount: 0.16,
} as const

export const fadeUpVariants: Variants = {
  hidden: { opacity: 0, y: 18 },
  visible: {
    opacity: 1,
    y: 0,
    transition: MOTION_TRANSITION,
  },
}

export const staggerContainer: Variants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.06,
      delayChildren: 0.04,
    },
  },
}
