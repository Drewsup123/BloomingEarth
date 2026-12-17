import { describe, expect, it } from 'vitest'
import { createPistilHairGeometry } from './pistilHairGeometry'
import { createTrichomeGeometry } from './trichomeGeometry'

describe('detail geometries', () => {
  it('builds a lightweight tapered pistil strand', () => {
    const geom = createPistilHairGeometry()
    const index = geom.getIndex()
    expect(index).toBeTruthy()
    const tris = (index?.count ?? 0) / 3
    // 12 spine samples × 4 radial sides + tip ≈ smooth delicate strand
    expect(tris).toBeGreaterThanOrEqual(30)
    expect(tris).toBeLessThanOrEqual(140)
    geom.dispose()
  })

  it('builds a lightweight stalk+bulb trichome', () => {
    const geom = createTrichomeGeometry()
    const index = geom.getIndex()
    expect(index).toBeTruthy()
    const tris = (index?.count ?? 0) / 3
    expect(tris).toBeGreaterThanOrEqual(14)
    expect(tris).toBeLessThanOrEqual(200)
    geom.dispose()
  })
})
