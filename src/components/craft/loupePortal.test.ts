import { describe, expect, it } from 'vitest'
import {
  computeLoupePortal,
  plateIndexFromPortal,
  plateWeightsFromPortal,
  PORTAL_SCROLL_TARGETS,
} from './loupePortal'

const vp = { width: 1280, height: 720 }

describe('computeLoupePortal', () => {
  it('starts idle with zero radius before the loupe glides in', () => {
    const s = computeLoupePortal(0, vp)
    expect(s.phase).toBe('idle')
    expect(s.radius).toBe(0)
    expect(s.loupeOpacity).toBe(0)
  })

  it('glides the loupe in over the bud during phase 1', () => {
    const s = computeLoupePortal(0.12, vp)
    expect(s.phase).toBe('glide')
    expect(s.radius).toBeGreaterThan(20)
    expect(s.radius).toBeLessThanOrEqual(120)
    expect(s.loupeOpacity).toBeGreaterThan(0.4)
    expect(s.weights[0]).toBe(1)
    expect(s.hudOpacity).toBe(0)
  })

  it('expands the clip circle through the lens in phase 2', () => {
    const mid = computeLoupePortal(0.29, vp)
    expect(mid.phase).toBe('expand')
    expect(mid.radius).toBeGreaterThan(120)
    expect(mid.loupeOpacity).toBeGreaterThan(0)
    expect(mid.loupeOpacity).toBeLessThan(1)
  })

  it('fills the viewport and crossfades plates in phase 3', () => {
    const at40 = computeLoupePortal(0.45, vp)
    expect(at40.phase).toBe('magnify')
    expect(at40.loupeOpacity).toBe(0)
    expect(at40.plateIndex).toBe(0)
    expect(at40.hudOpacity).toBe(1)

    const at80 = computeLoupePortal(0.595, vp)
    expect(at80.plateIndex).toBe(1)
    expect(at80.weights[1]).toBeGreaterThan(at80.weights[0])

    const at120 = computeLoupePortal(0.745, vp)
    expect(at120.plateIndex).toBe(2)
  })

  it('contracts back through the loupe in phase 4', () => {
    const s = computeLoupePortal(0.92, vp)
    expect(s.phase).toBe('contract')
    expect(s.radius).toBeLessThan(computeLoupePortal(0.5, vp).radius)
    expect(s.loupeOpacity).toBeGreaterThan(0)
  })
})

describe('plate helpers', () => {
  it('maps portal bands onto 40× / 80× / 120×', () => {
    expect(plateIndexFromPortal(0.4)).toBe(0)
    expect(plateIndexFromPortal(0.6)).toBe(1)
    expect(plateIndexFromPortal(0.75)).toBe(2)
  })

  it('keeps 40× solo before magnify phase', () => {
    expect(plateWeightsFromPortal(0.1)).toEqual([1, 0, 0])
  })

  it('never reveals the dark portal fill during plate crossfades', () => {
    for (let p = 0.38; p <= 0.82; p += 0.01) {
      const w = plateWeightsFromPortal(Number(p.toFixed(2)))
      // Stacked crossfade: at least one plate stays fully opaque underneath.
      expect(Math.max(w[0], w[1], w[2])).toBe(1)
    }
  })

  it('fades the incoming plate on top while the outgoing stays opaque', () => {
    const mid4080 = plateWeightsFromPortal(0.52)
    expect(mid4080[0]).toBe(1)
    expect(mid4080[1]).toBeGreaterThan(0)
    expect(mid4080[1]).toBeLessThan(1)
    expect(mid4080[2]).toBe(0)

    const mid80120 = plateWeightsFromPortal(0.67)
    expect(mid80120[0]).toBe(0)
    expect(mid80120[1]).toBe(1)
    expect(mid80120[2]).toBeGreaterThan(0)
    expect(mid80120[2]).toBeLessThan(1)
  })

  it('exposes chip scroll targets inside phase 3', () => {
    expect(PORTAL_SCROLL_TARGETS[0]).toBeGreaterThanOrEqual(0.38)
    expect(PORTAL_SCROLL_TARGETS[0]).toBeLessThan(0.52)
    expect(PORTAL_SCROLL_TARGETS[1]).toBeGreaterThanOrEqual(0.52)
    expect(PORTAL_SCROLL_TARGETS[1]).toBeLessThan(0.67)
    expect(PORTAL_SCROLL_TARGETS[2]).toBeGreaterThanOrEqual(0.67)
    expect(PORTAL_SCROLL_TARGETS[2]).toBeLessThanOrEqual(0.82)
  })
})
