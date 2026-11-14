import { useEffect, useState, type ReactNode } from 'react'

// Tap once to arm, tap again within a few seconds to act.
// Used instead of window.confirm(), which some browsers and webviews
// suppress (it returns false instantly with no dialog shown).

type Props = {
  onConfirm: () => void
  children: ReactNode
  confirmLabel?: ReactNode
  className?: string
  disabled?: boolean
  'aria-label'?: string
}

function ConfirmButton({ onConfirm, children, confirmLabel = 'Tap again to confirm', className, disabled, ...rest }: Props) {
  const [armed, setArmed] = useState(false)

  useEffect(() => {
    if (!armed) return
    const t = window.setTimeout(() => setArmed(false), 3000)
    return () => clearTimeout(t)
  }, [armed])

  return (
    <button
      className={armed ? `${className ?? ''} armed` : className}
      disabled={disabled}
      aria-label={armed ? undefined : rest['aria-label']}
      onClick={() => {
        if (armed) {
          setArmed(false)
          onConfirm()
        } else {
          setArmed(true)
        }
      }}
    >
      {armed ? confirmLabel : children}
    </button>
  )
}

export default ConfirmButton
