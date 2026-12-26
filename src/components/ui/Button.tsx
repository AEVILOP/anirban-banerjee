import { type ButtonHTMLAttributes, forwardRef } from 'react'
import { cn } from '../../lib/utils'

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost'
  size?: 'sm' | 'md' | 'lg'
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'primary', size = 'md', type = 'button', ...props }, ref) => {
    return (
      <button
        ref={ref}
        type={type}
        className={cn(
          'inline-flex cursor-pointer items-center justify-center gap-2 whitespace-nowrap font-sans font-medium transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF4938] disabled:pointer-events-none disabled:opacity-50',
          size === 'sm' && 'h-9 px-3.5 text-xs tracking-wide',
          size === 'md' && 'h-11 px-5 text-sm',
          size === 'lg' && 'h-12 px-6 text-sm',
          variant === 'primary' &&
            'border border-[#F2F0EB] bg-[#F2F0EB] text-[#0C0C0E] hover:border-[#FF4938] hover:bg-[#FF4938] hover:text-[#F2F0EB]',
          variant === 'secondary' &&
            'border border-[#29292E] bg-[#141417] text-[#F2F0EB] hover:border-[#F2F0EB]/60 hover:bg-[#1B1B1F]',
          variant === 'ghost' &&
            'border border-transparent bg-transparent text-[#929298] hover:text-[#F2F0EB]',
          className,
        )}
        {...props}
      />
    )
  },
)

Button.displayName = 'Button'
