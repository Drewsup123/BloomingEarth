import { describe, expect, it } from 'vitest'
import { createRng, rngInt, rngRange } from './seededRng'

describe('seededRng', () => {
  it('is deterministic for the same seed', () => {
    const a = createRng(0xbea7d001)
    const b = createRng(0xbea7d001)
    const seqA = Array.from({ length: 8 }, () => a())
    const seqB = Array.from({ length: 8 }, () => b())
    expect(seqA).toEqual(seqB)
  })

  it('stays in [0, 1)', () => {
    const rng = createRng(123)
    for (let i = 0; i < 100; i++) {
      const v = rng()
      expect(v).toBeGreaterThanOrEqual(0)
      expect(v).toBeLessThan(1)
    }
  })

  it('rngRange / rngInt respect bounds', () => {
    const rng = createRng(42)
    for (let i = 0; i < 40; i++) {
      const r = rngRange(rng, 2, 5)
      expect(r).toBeGreaterThanOrEqual(2)
      expect(r).toBeLessThan(5)
      const n = rngInt(rng, 3, 6)
      expect(n).toBeGreaterThanOrEqual(3)
      expect(n).toBeLessThanOrEqual(6)
    }
  })
})
