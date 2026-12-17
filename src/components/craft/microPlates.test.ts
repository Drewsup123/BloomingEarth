import { describe, expect, it } from 'vitest'
import {
  MICRO_PLATES,
  plateIndexFromMagnify,
  plateWeightsFromMagnify,
} from './microPlates'

describe('MICRO_PLATES', () => {
  it('exposes three magnification stages with withBase asset paths', () => {
    expect(MICRO_PLATES).toHaveLength(3)
    expect(MICRO_PLATES.map((p) => p.id)).toEqual(['40x', '80x', '120x'])
    expect(MICRO_PLATES.map((p) => p.label)).toEqual(['40×', '80×', '120×'])

    for (const plate of MICRO_PLATES) {
      expect(plate.src).toMatch(/^\/images\/micro\/micro-\d+x\.webp$/)
      expect(plate.title.length).toBeGreaterThan(0)
      expect(plate.caption.length).toBeGreaterThan(0)
    }

    expect(MICRO_PLATES[0].src).toBe('/images/micro/micro-40x.webp')
    expect(MICRO_PLATES[1].src).toBe('/images/micro/micro-80x.webp')
    expect(MICRO_PLATES[2].src).toBe('/images/micro/micro-120x.webp')
  })
})

describe('plateIndexFromMagnify', () => {
  it('maps progress bands onto 40× / 80× / 120×', () => {
    expect(plateIndexFromMagnify(0)).toBe(0)
    expect(plateIndexFromMagnify(0.04)).toBe(0)
    expect(plateIndexFromMagnify(0.32)).toBe(0)
    expect(plateIndexFromMagnify(0.33)).toBe(1)
    expect(plateIndexFromMagnify(0.5)).toBe(1)
    expect(plateIndexFromMagnify(0.65)).toBe(1)
    expect(plateIndexFromMagnify(0.66)).toBe(2)
    expect(plateIndexFromMagnify(0.96)).toBe(2)
    expect(plateIndexFromMagnify(1)).toBe(2)
  })
})

describe('plateWeightsFromMagnify', () => {
  it('peaks on the active plate and sums to ~1', () => {
    const atStart = plateWeightsFromMagnify(0)
    expect(atStart[0]).toBeGreaterThan(atStart[1])
    expect(atStart[0]).toBeGreaterThan(atStart[2])
    expect(atStart[0] + atStart[1] + atStart[2]).toBeCloseTo(1, 5)

    const atMid = plateWeightsFromMagnify(0.5)
    expect(atMid[1]).toBeGreaterThan(atMid[0])
    expect(atMid[1]).toBeGreaterThan(atMid[2])

    const atEnd = plateWeightsFromMagnify(1)
    expect(atEnd[2]).toBeGreaterThan(atEnd[0])
    expect(atEnd[2]).toBeGreaterThan(atEnd[1])
  })
})
