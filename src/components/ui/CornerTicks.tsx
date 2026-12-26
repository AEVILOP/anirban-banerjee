import { cn } from '@/lib/utils'

interface CornerTicksProps {
  className?: string
  accent?: boolean
}

/**
 * Restrained 6px drafting registration marks for featured engineering surfaces.
 * Keeps the motorsport / architectural precision subtle without visual clutter.
 */
export function CornerTicks({ className, accent = false }: CornerTicksProps) {
  const color = accent ? 'border-[#FF4938]/75' : 'border-[#3A3A41]'
  return (
    <div className={cn('pointer-events-none absolute inset-0', className)} aria-hidden="true">
      <span className={cn('absolute -top-px -left-px h-2 w-2 border-t border-l', color)} />
      <span className={cn('absolute -top-px -right-px h-2 w-2 border-t border-r', color)} />
      <span className={cn('absolute -bottom-px -left-px h-2 w-2 border-b border-l', color)} />
      <span className={cn('absolute -bottom-px -right-px h-2 w-2 border-b border-r', color)} />
    </div>
  )
}
