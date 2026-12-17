import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { AgeGate } from './AgeGate'
import {
  AGE_GATE_STORAGE_KEY,
  clearAgeGate,
  isAgeGateValid,
  persistAgeGate,
} from './ageGateStorage'

describe('ageGateStorage', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('persists verification and respects expiry', () => {
    expect(isAgeGateValid()).toBe(false)
    persistAgeGate()
    expect(isAgeGateValid()).toBe(true)

    const stale = Date.now() - 31 * 24 * 60 * 60 * 1000
    localStorage.setItem(
      AGE_GATE_STORAGE_KEY,
      JSON.stringify({ verified: true, verifiedAt: stale }),
    )
    expect(isAgeGateValid()).toBe(false)
  })

  it('clears stored verification', () => {
    persistAgeGate()
    clearAgeGate()
    expect(localStorage.getItem(AGE_GATE_STORAGE_KEY)).toBeNull()
  })
})

describe('AgeGate', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('renders the attestation dialog when unverified', () => {
    render(<AgeGate />)
    expect(screen.getByRole('dialog')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: /21 or older/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /^yes$/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /^no$/i })).toBeInTheDocument()
  })

  it('stores verification and dismisses on Yes', async () => {
    const user = userEvent.setup()
    const onVerified = vi.fn()
    render(<AgeGate onVerified={onVerified} />)

    await user.click(screen.getByRole('button', { name: /^yes$/i }))

    expect(onVerified).toHaveBeenCalledTimes(1)
    expect(screen.queryByTestId('age-gate')).not.toBeInTheDocument()
    expect(isAgeGateValid()).toBe(true)
  })

  it('shows a polite denial message on No', async () => {
    const user = userEvent.setup()
    render(<AgeGate />)

    await user.click(screen.getByRole('button', { name: /^no$/i }))

    expect(
      screen.getByRole('heading', { name: /thank you for your honesty/i }),
    ).toBeInTheDocument()
    expect(screen.getByRole('dialog')).toBeInTheDocument()
    expect(isAgeGateValid()).toBe(false)
  })

  it('does not render when a valid verification exists', () => {
    persistAgeGate()
    render(<AgeGate />)
    expect(screen.queryByTestId('age-gate')).not.toBeInTheDocument()
  })

  it('traps focus within the dialog with Tab', async () => {
    const user = userEvent.setup()
    render(<AgeGate />)

    const yes = screen.getByRole('button', { name: /^yes$/i })
    const no = screen.getByRole('button', { name: /^no$/i })

    yes.focus()
    await user.tab()
    expect(no).toHaveFocus()
    await user.tab()
    expect(yes).toHaveFocus()
    await user.tab({ shift: true })
    expect(no).toHaveFocus()
  })
})
