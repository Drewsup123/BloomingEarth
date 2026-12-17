import { describe, expect, it } from 'vitest'
import { withBase } from './withBase'

describe('withBase', () => {
  it('prefixes paths with Vite BASE_URL (defaults to / in tests)', () => {
    expect(withBase('/models/bud-fast.glb')).toBe('/models/bud-fast.glb')
    expect(withBase('draco/')).toBe('/draco/')
    expect(withBase('/images/hero-poster.jpg')).toBe('/images/hero-poster.jpg')
  })
})
