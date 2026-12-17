import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react'
import logo from '../../assets/blooming-earth-logo.png'
import { isAgeGateValid, persistAgeGate } from './ageGateStorage'
import './AgeGate.css'

type AgeGateProps = {
  onVerified?: () => void
}

type GateView = 'prompt' | 'denied'

const FOCUSABLE =
  'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'

export function AgeGate({ onVerified }: AgeGateProps) {
  const [open, setOpen] = useState(() => !isAgeGateValid())
  const [view, setView] = useState<GateView>('prompt')
  const dialogRef = useRef<HTMLDivElement>(null)
  const previouslyFocused = useRef<HTMLElement | null>(null)
  const titleId = useId()
  const descId = useId()

  useEffect(() => {
    if (!open) return

    previouslyFocused.current = document.activeElement as HTMLElement | null
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const frame = requestAnimationFrame(() => {
      const first = dialogRef.current?.querySelector<HTMLElement>(FOCUSABLE)
      first?.focus()
    })

    return () => {
      cancelAnimationFrame(frame)
      document.body.style.overflow = previousOverflow
      previouslyFocused.current?.focus?.()
    }
  }, [open])

  useEffect(() => {
    if (!open) return

    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key !== 'Tab' || !dialogRef.current) return
      const focusable = Array.from(
        dialogRef.current.querySelectorAll<HTMLElement>(FOCUSABLE),
      ).filter((el) => {
        if (el.hasAttribute('disabled')) return false
        if (el.getAttribute('aria-hidden') === 'true') return false
        // offsetParent is unreliable in jsdom; still skip truly hidden nodes in browsers.
        const style = window.getComputedStyle(el)
        return style.display !== 'none' && style.visibility !== 'hidden'
      })

      if (focusable.length === 0) {
        event.preventDefault()
        return
      }

      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      const active = document.activeElement as HTMLElement | null

      if (event.shiftKey && active === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && active === last) {
        event.preventDefault()
        first.focus()
      }
    }

    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [open, view])

  if (!open) return null

  const handleYes = () => {
    persistAgeGate()
    setOpen(false)
    onVerified?.()
  }

  const handleNo = () => {
    setView('denied')
  }

  const handleDialogKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Escape') {
      event.preventDefault()
    }
  }

  return (
    <div className="age-gate" data-testid="age-gate">
      <div className="age-gate__backdrop" aria-hidden="true" />
      <div
        ref={dialogRef}
        className="age-gate__dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descId}
        onKeyDown={handleDialogKeyDown}
      >
        <img
          className="age-gate__logo"
          src={logo}
          alt="Blooming Earth"
          width={160}
          height={160}
        />

        {view === 'prompt' ? (
          <>
            <h1 id={titleId} className="age-gate__title">
              Are you 21 or older?
            </h1>
            <p id={descId} className="age-gate__copy">
              Blooming Earth is a licensed cannabis dispensary. You must be of legal age
              to enter this site.
            </p>
            <div className="age-gate__actions">
              <button type="button" className="btn btn--solid" onClick={handleYes}>
                Yes
              </button>
              <button type="button" className="btn" onClick={handleNo}>
                No
              </button>
            </div>
          </>
        ) : (
          <>
            <h1 id={titleId} className="age-gate__title">
              Thank you for your honesty
            </h1>
            <p id={descId} className="age-gate__copy">
              We only welcome visitors who are 21 years of age or older. Please return when
              you meet the legal age requirement.
            </p>
            <button
              type="button"
              className="btn"
              onClick={() => setView('prompt')}
            >
              Go back
            </button>
          </>
        )}
      </div>
    </div>
  )
}
