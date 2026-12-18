import { describe, expect, it } from 'vitest'
import { framingSectionFromProgress } from './framingSection'

describe('framingSectionFromProgress', () => {
  it('labels hero / story / craft across the approach scrub', () => {
    expect(framingSectionFromProgress(0)).toBe('hero')
    expect(framingSectionFromProgress(0.07)).toBe('hero')
    expect(framingSectionFromProgress(0.08)).toBe('story')
    expect(framingSectionFromProgress(0.54)).toBe('story')
    expect(framingSectionFromProgress(0.55)).toBe('craft')
    expect(framingSectionFromProgress(0.94)).toBe('craft')
  })

  it('never dims to rest during the final approach into #craft', () => {
    // Regression: p ≥ 0.95 used to map to `rest`, hiding the 3D canvas
    // before the loupe portal started — blank gap between bud and loupe.
    expect(framingSectionFromProgress(0.95)).toBe('craft')
    expect(framingSectionFromProgress(0.99)).toBe('craft')
    expect(framingSectionFromProgress(1)).toBe('craft')
  })
})
