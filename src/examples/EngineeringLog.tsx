import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { MOTION_EASE } from '@/lib/motion'
import { cn } from '@/lib/utils'

const ENGINEERING_NOTES = [
  {
    header: 'API Contract',
    text: 'Validate every boundary early, return predictable status codes, and keep error envelopes boring and consistent.',
  },
  {
    header: 'Data Modeling',
    text: 'Schema decisions outlive frameworks. Model ownership, lifecycle states, and query-aligned indexes up front.',
  },
  {
    header: 'Failure Paths',
    text: 'The happy path is half the job. Wrap external calls with timeouts, clear fallbacks, and isolated adapters.',
  },
  {
    header: 'Backend Craft',
    text: 'Good backend engineering shows up in how calm the frontend feels — lean payloads and zero guesswork.',
  },
] as const

const pad = (value: number) => String(value).padStart(2, '0')

/**
 * Adapted from Elias's self-writing letter card — transformed into a restrained
 * dark-surface engineering note sheet that cycles through backend principles.
 * Static under prefers-reduced-motion; pauses when scrolled off screen.
 */
export function EngineeringLog() {
  const [index, setIndex] = useState(0)
  const [typed, setTyped] = useState(0)
  const [stage, setStage] = useState<'typing' | 'logged'>('typing')
  const [onScreen, setOnScreen] = useState(true)
  const containerRef = useRef<HTMLDivElement>(null)
  const shouldReduceMotion = useReducedMotion()

  const note = ENGINEERING_NOTES[index]
  const shown = shouldReduceMotion ? note.text : note.text.slice(0, typed)
  const isFinished = shown.length === note.text.length

  useEffect(() => {
    const el = containerRef.current
    if (!el) return
    let visible = true
    const update = () => setOnScreen(visible && !document.hidden)
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      update()
    })
    observer.observe(el)
    document.addEventListener('visibilitychange', update)
    return () => {
      observer.disconnect()
      document.removeEventListener('visibilitychange', update)
    }
  }, [])

  useEffect(() => {
    if (shouldReduceMotion || !onScreen) return

    let delay = 36
    let step: () => void

    if (stage === 'typing' && typed < note.text.length) {
      const prev = note.text[typed - 1] ?? ''
      delay = 34 + (/[,.—]/.test(prev) ? 210 : 0)
      step = () => setTyped((c) => c + 1)
    } else if (stage === 'typing') {
      delay = 900
      step = () => setStage('logged')
    } else {
      delay = 2800
      step = () => {
        setIndex((current) => (current + 1) % ENGINEERING_NOTES.length)
        setTyped(0)
        setStage('typing')
      }
    }

    const timer = window.setTimeout(step, delay)
    return () => window.clearTimeout(timer)
  }, [shouldReduceMotion, onScreen, stage, typed, note.text])

  const handleNext = () => {
    setIndex((current) => (current + 1) % ENGINEERING_NOTES.length)
    setTyped(0)
    setStage('typing')
  }

  return (
    <div
      ref={containerRef}
      className="relative border border-[#29292E] bg-[#141417] p-5 sm:p-6"
    >
      <div className="mb-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="h-1.5 w-1.5 bg-[#FF4938]" aria-hidden="true" />
          <span className="font-mono-tabular text-[10px] uppercase tracking-[0.16em] text-[#929298]">
            Engineering Note · {note.header}
          </span>
        </div>

        <span
          className={cn(
            'inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border font-mono-tabular text-[8px] font-medium uppercase tracking-[0.12em] transition-all duration-300',
            stage === 'logged' || shouldReduceMotion
              ? 'rotate-0 border-[#FF4938] bg-[#FF4938] text-[#F2F0EB]'
              : isFinished
                ? 'rotate-6 border-[#FF4938] text-[#FF4938]'
                : 'rotate-12 border-[#29292E] text-[#66666D]',
          )}
          aria-hidden="true"
        >
          {stage === 'logged' || shouldReduceMotion ? 'OK' : 'LOG'}
        </span>
      </div>

      <p className="sr-only">
        {note.header}: {note.text}
      </p>

      <div className="min-h-[4.75rem]" aria-hidden="true">
        <AnimatePresence mode="wait" initial={false}>
          <motion.p
            key={index}
            initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
            transition={{ duration: 0.22, ease: MOTION_EASE }}
            className="font-mono-tabular text-[13px] leading-[1.65] text-[#F2F0EB]/90"
          >
            {shown}
            {!shouldReduceMotion && stage === 'typing' && (
              <span className="eng-caret ml-1 inline-block h-[1.05em] w-[0.5em] bg-[#FF4938] align-[-0.18em]" />
            )}
          </motion.p>
        </AnimatePresence>
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-[#29292E] pt-3">
        <span className="font-mono-tabular text-[10px] uppercase tracking-[0.14em] text-[#66666D]">
          Note {pad(index + 1)} / {pad(ENGINEERING_NOTES.length)}
        </span>
        <button
          type="button"
          onClick={handleNext}
          className="cursor-pointer font-mono-tabular text-[10px] uppercase tracking-[0.14em] text-[#929298] transition-colors hover:text-[#FF4938]"
        >
          Next →
        </button>
      </div>
    </div>
  )
}
