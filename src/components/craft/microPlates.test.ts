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

  it('anchors chip scroll targets inside the magnify portal phase', () => {
    expect(MICRO_PLATES[0].scrollTarget).toBeCloseTo(0.45, 5)
    expect(MICRO_PLATES[1].scrollTarget).toBeCloseTo(0.595, 5)
    expect(MICRO_PLATES[2].scrollTarget).toBeCloseTo(0.745, 5)
  })
})

describe('plateIndexFromMagnify (portal)', () => {
  it('maps portal progress bands onto 40× / 80× / 120×', () => {
    expect(plateIndexFromMagnify(0.4)).toBe(0)
    expect(plateIndexFromMagnify(0.55)).toBe(1)
    expect(plateIndexFromMagnify(0.7)).toBe(2)
  })
})

describe('plateWeightsFromMagnify (portal)', () => {
  it('peaks on the active plate during magnify phase', () => {
    const at40 = plateWeightsFromMagnify(0.45)
    expect(at40[0]).toBeGreaterThan(at40[1])

    const at80 = plateWeightsFromMagnify(0.595)
    expect(at80[1]).toBeGreaterThan(at80[0])
    expect(at80[1]).toBeGreaterThan(at80[2])

    const at120 = plateWeightsFromMagnify(0.745)
    expect(at120[2]).toBeGreaterThan(at120[1])
  })
})
