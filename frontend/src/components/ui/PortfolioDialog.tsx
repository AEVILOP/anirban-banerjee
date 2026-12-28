import { X } from 'lucide-react'
import { useLayoutEffect, useRef, type ReactNode } from 'react'
import './portfolio-dialog.css'

interface PortfolioDialogProps {
  open: boolean
  labelId: string
  className?: string
  title: string
  onClose: () => void
  children: ReactNode
}

export function PortfolioDialog({ open, labelId, className = '', title, onClose, children }: PortfolioDialogProps) {
  const dialog = useRef<HTMLDialogElement>(null)

  useLayoutEffect(() => {
    const element = dialog.current
    if (!element) return
    if (open && !element.open) element.showModal()
    if (!open && element.open) element.close()
  }, [open])

  return (
    <dialog
      ref={dialog}
      className={'portfolio-dialog ' + className}
      aria-labelledby={labelId}
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      onClick={(event) => {
        const bounds = event.currentTarget.getBoundingClientRect()
        const onBackdrop = event.clientX < bounds.left || event.clientX > bounds.right
          || event.clientY < bounds.top || event.clientY > bounds.bottom
        if (event.target === event.currentTarget && onBackdrop) onClose()
      }}
    >
      <div className="dialog-bar">
        <span>{title}</span>
        <button type="button" className="icon-button" aria-label={'Close ' + title.toLowerCase()} onClick={onClose}>
          <X size={22} aria-hidden="true" />
        </button>
      </div>
      {children}
    </dialog>
  )
}
