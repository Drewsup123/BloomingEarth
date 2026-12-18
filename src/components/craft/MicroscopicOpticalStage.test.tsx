import { act, cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { setScrollSceneState } from '../scene/scrollProgress'
import { MicroscopicOpticalStage } from './MicroscopicOpticalStage'
import { MICRO_PLATES } from './microPlates'

vi.mock('../../lib/smoothScroll', () => ({
  scrollToY: vi.fn(),
}))

describe('MicroscopicOpticalStage', () => {
  beforeEach(() => {
    setScrollSceneState({
      progress: 0.7,
      section: 'craft',
      craftPortal: 0.45,
    })

    document.getElementById('craft')?.remove()
    const craft = document.createElement('section')
    craft.id = 'craft'
    Object.defineProperty(craft, 'offsetHeight', { value: 2800, configurable: true })
    document.body.appendChild(craft)
  })

  afterEach(() => {
    cleanup()
    document.getElementById('craft')?.remove()
    vi.clearAllMocks()
  })

  it('renders the loupe portal, plates, and magnification switcher', () => {
    render(<MicroscopicOpticalStage />)

    expect(screen.getByTestId('microscopic-stage')).toBeInTheDocument()
    expect(screen.getByTestId('micro-loupe-portal')).toBeInTheDocument()
    expect(screen.getByTestId('micro-loupe-ring')).toBeInTheDocument()
    expect(screen.getByTestId('micro-plates')).toBeInTheDocument()
    expect(screen.getByTestId('micro-magnification-switcher')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: /closer look/i })).toBeInTheDocument()

    for (const plate of MICRO_PLATES) {
      const img = screen.getByTestId(`micro-plate-${plate.id}`).querySelector('img')
      expect(img).toHaveAttribute('src', plate.src)
      expect(screen.getByTestId(`micro-chip-${plate.id}`)).toHaveTextContent(plate.label)
    }
  })

  it('defaults to the 40× Trichome Canopy caption in magnify phase', () => {
    render(<MicroscopicOpticalStage />)
    expect(screen.getByTestId('microscopic-stage')).toHaveAttribute('data-active-plate', '40x')
    expect(screen.getByTestId('microscopic-stage')).toHaveAttribute('data-phase', 'magnify')
    expect(screen.getByTestId('micro-caption')).toHaveTextContent(/Trichome Canopy/i)
    expect(screen.getByTestId('micro-chip-40x')).toHaveAttribute('aria-pressed', 'true')
  })

  it('updates the active stage from craft portal progress', () => {
    render(<MicroscopicOpticalStage />)

    act(() => {
      setScrollSceneState({ craftPortal: 0.595 })
    })
    expect(screen.getByTestId('microscopic-stage')).toHaveAttribute('data-active-plate', '80x')
    expect(screen.getByTestId('micro-caption')).toHaveTextContent(/Pistil & Resin Core/i)
    expect(screen.getByTestId('micro-chip-80x')).toHaveAttribute('aria-pressed', 'true')

    act(() => {
      setScrollSceneState({ craftPortal: 0.745 })
    })
    expect(screen.getByTestId('microscopic-stage')).toHaveAttribute('data-active-plate', '120x')
    expect(screen.getByTestId('micro-caption')).toHaveTextContent(/Golden Resin Glands/i)
  })

  it('shows the loupe ring while gliding over the bud', () => {
    render(<MicroscopicOpticalStage />)
    act(() => {
      setScrollSceneState({ craftPortal: 0.12 })
    })
    expect(screen.getByTestId('microscopic-stage')).toHaveAttribute('data-phase', 'glide')
    const ring = screen.getByTestId('micro-loupe-ring')
    expect(Number.parseFloat(ring.style.opacity)).toBeGreaterThan(0.4)
    expect(Number.parseFloat(ring.style.width)).toBeGreaterThan(40)
  })

  it('lets the magnification chips select 40× / 80× / 120×', async () => {
    const user = userEvent.setup()
    const { scrollToY } = await import('../../lib/smoothScroll')

    render(<MicroscopicOpticalStage />)

    await user.click(screen.getByTestId('micro-chip-120x'))
    expect(screen.getByTestId('microscopic-stage')).toHaveAttribute('data-active-plate', '120x')
    expect(screen.getByTestId('micro-chip-120x')).toHaveAttribute('aria-pressed', 'true')
    expect(scrollToY).toHaveBeenCalled()

    await user.click(screen.getByTestId('micro-chip-80x'))
    expect(screen.getByTestId('microscopic-stage')).toHaveAttribute('data-active-plate', '80x')
  })

  it('loads plate images through withBase public paths', () => {
    render(<MicroscopicOpticalStage />)
    expect(screen.getByTestId('micro-plate-40x').querySelector('img')?.getAttribute('src')).toBe(
      '/images/micro/micro-40x.webp',
    )
    expect(screen.getByTestId('micro-plate-80x').querySelector('img')?.getAttribute('src')).toBe(
      '/images/micro/micro-80x.webp',
    )
    expect(screen.getByTestId('micro-plate-120x').querySelector('img')?.getAttribute('src')).toBe(
      '/images/micro/micro-120x.webp',
    )
  })
})
