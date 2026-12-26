import { useLayoutEffect, useRef, useState, type RefObject } from 'react'
import { useMotionValue, useReducedMotion } from 'motion/react'
import { LinePath } from '@/components/ui/svg-follow-scroll'

interface Turn { x: number; y: number }
interface Road { width: number; height: number; d: string; turns: Turn[] }

// Keep each bend beside its chapter. Vary the detours between them, while
// keeping y monotonic so each scroll position intersects the ink only once.
function traceRoad(width: number, height: number, turns: Turn[], narrow: boolean) {
  const start = { x: width * (narrow ? .045 : .77), y: 5 }
  let previous = start
  let d = `M ${start.x} ${start.y}`
  turns.forEach((turn, i) => {
    const gap = turn.y - previous.y
    const left = i % 2 === 0
    const sway = [.13, .06, .18, .10, .04][i % 5]
    const edge = narrow ? width * (.025 + sway * .28) : width * (left && i > 0 ? .07 + sway : .93 - sway)
    const shoulder = narrow ? turn.x * .46 : width * (left ? .52 + sway : .48 - sway)
    const crestY = previous.y + gap * (.28 + sway)
    d += ` C ${previous.x} ${previous.y + gap * .14}, ${edge} ${previous.y + gap * .12}, ${edge} ${crestY}`
    d += ` C ${edge} ${crestY + gap * .15}, ${shoulder} ${previous.y + gap * .65}, ${shoulder} ${previous.y + gap * .74}`
    d += ` C ${shoulder} ${previous.y + gap * .85}, ${turn.x} ${turn.y - gap * .12}, ${turn.x} ${turn.y}`
    previous = turn
  })
  const endX = narrow ? width * .045 : width * (turns.length % 2 ? .71 : .29)
  const tail = height - previous.y - 5
  return d + ` C ${previous.x} ${previous.y + tail * .44}, ${endX} ${previous.y + tail * .48}, ${endX} ${height - 5}`
}

export function JourneyRoad({ map, chapterCount }: { map: RefObject<HTMLDivElement | null>; chapterCount: number }) {
  const [road, setRoad] = useState<Road | null>(null)
  const path = useRef<SVGPathElement>(null)
  const progress = useMotionValue(0)
  const reduced = Boolean(useReducedMotion())

  useLayoutEffect(() => {
    const host = map.current
    if (!host) return
    const pins = Array.from(host.querySelectorAll<HTMLElement>('.journey-turn'))
    function measure() {
      if (!host) return
      const { width, height, left, top } = host.getBoundingClientRect()
      if (!width || !height || !pins.length) return
      const turns = pins.map((pin) => {
        const rect = pin.getBoundingClientRect()
        return { x: rect.left - left + rect.width / 2, y: rect.top - top + rect.height / 2 }
      })
      const d = traceRoad(width, height, turns, window.matchMedia('(max-width: 700px)').matches)
      setRoad((old) => old?.d === d && old.width === width && old.height === height ? old : { width, height, turns, d })
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(host)
    host.querySelectorAll('li[data-chapter], .journey-chapters article').forEach((el) => observer.observe(el))
    window.addEventListener('resize', measure)
    return () => { observer.disconnect(); window.removeEventListener('resize', measure) }
  }, [map, chapterCount])

  useLayoutEffect(() => {
    const host = map.current
    const stroke = path.current
    if (!road || !stroke || !host) return
    const stops = Array.from(host.querySelectorAll<HTMLElement>('li[data-chapter]'))
    const length = stroke.getTotalLength()
    if (!length) return
    let frame = 0
    function update() {
      frame = 0
      if (!road || !host || !stroke) return
      const y = window.innerHeight * .64 - host.getBoundingClientRect().top
      let low = 0
      let high = length
      // Arc length, rather than a percentage of section height, keeps the
      // rounded tip and chapter reveal together through broad sideways turns.
      if (!reduced && y > 0 && y < road.height) {
        for (let i = 0; i < 14; i++) {
          const mid = (low + high) / 2
          if (stroke.getPointAtLength(mid).y < y) low = mid
          else high = mid
        }
      }
      progress.set(reduced || y >= road.height ? 1 : y <= 0 ? 0 : (low + high) / (2 * length))
      stops.forEach((stop, i) => stop.toggleAttribute('data-reached', reduced || y >= road.turns[i].y))
      host.setAttribute('data-ink-ready', '')
    }
    function schedule() { if (!frame) frame = requestAnimationFrame(update) }
    update()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    return () => {
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      cancelAnimationFrame(frame)
      host.removeAttribute('data-ink-ready')
    }
  }, [road, map, progress, reduced])

  return road && <LinePath className="journey-ink" geometry={road} pathRef={path}
    scrollYProgress={progress} range={[0, 1]} stroke="var(--ink)"
    strokeWidth={road.width < 680 ? 1.8 : 2.2} reduced={reduced} />
}
