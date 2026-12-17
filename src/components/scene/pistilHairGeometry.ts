import * as THREE from 'three'

/**
 * Delicate tapered pistil with a very smooth gentle Catmull-Rom curve.
 * 12 spaced samples → soft botanical arcs (no bent-wire kinks).
 */
export function createPistilHairGeometry(): THREE.BufferGeometry {
  // Mild lateral drift only — aggressive S-curves read as angular kinks when instanced
  const curve = new THREE.CatmullRomCurve3(
    [
      new THREE.Vector3(0.0, 0.0, 0.0),
      new THREE.Vector3(0.02, 0.18, 0.01),
      new THREE.Vector3(0.045, 0.4, 0.012),
      new THREE.Vector3(0.055, 0.62, 0.0),
      new THREE.Vector3(0.035, 0.82, -0.015),
      new THREE.Vector3(0.0, 1.0, -0.01),
    ],
    false,
    'catmullrom',
    0.35,
  )

  const spine = curve.getSpacedPoints(11)
  const radialSegments = 4
  const positions: number[] = []
  const normals: number[] = []
  const indices: number[] = []

  const tangent = new THREE.Vector3()
  const normal = new THREE.Vector3()
  const binormal = new THREE.Vector3()
  const prevBinormal = new THREE.Vector3(1, 0, 0)

  for (let i = 0; i < spine.length; i++) {
    const p = spine[i]
    const t = i / (spine.length - 1)
    const radius = THREE.MathUtils.lerp(0.0075, 0.0009, Math.pow(t, 1.45))

    if (i < spine.length - 1) tangent.subVectors(spine[i + 1], p).normalize()
    else tangent.subVectors(p, spine[i - 1]).normalize()

    binormal.crossVectors(tangent, prevBinormal)
    if (binormal.lengthSq() < 1e-8) {
      binormal.set(1, 0, 0).cross(tangent)
    }
    binormal.normalize()
    normal.crossVectors(binormal, tangent).normalize()
    prevBinormal.copy(binormal)

    for (let r = 0; r < radialSegments; r++) {
      const ang = (r / radialSegments) * Math.PI * 2
      const cx = Math.cos(ang)
      const sx = Math.sin(ang)
      positions.push(
        p.x + (binormal.x * cx + normal.x * sx) * radius,
        p.y + (binormal.y * cx + normal.y * sx) * radius,
        p.z + (binormal.z * cx + normal.z * sx) * radius,
      )
      const nx = binormal.x * cx + normal.x * sx
      const ny = binormal.y * cx + normal.y * sx
      const nz = binormal.z * cx + normal.z * sx
      const len = Math.hypot(nx, ny, nz) || 1
      normals.push(nx / len, ny / len, nz / len)
    }
  }

  for (let i = 0; i < spine.length - 1; i++) {
    for (let r = 0; r < radialSegments; r++) {
      const a = i * radialSegments + r
      const b = i * radialSegments + ((r + 1) % radialSegments)
      const c = (i + 1) * radialSegments + r
      const d = (i + 1) * radialSegments + ((r + 1) % radialSegments)
      indices.push(a, c, b, b, c, d)
    }
  }

  const tipIndex = positions.length / 3
  const tip = spine[spine.length - 1]
  positions.push(tip.x, tip.y + 0.01, tip.z)
  normals.push(0, 1, 0)
  const lastRing = (spine.length - 1) * radialSegments
  for (let r = 0; r < radialSegments; r++) {
    indices.push(lastRing + r, tipIndex, lastRing + ((r + 1) % radialSegments))
  }

  const geom = new THREE.BufferGeometry()
  geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geom.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3))
  geom.setIndex(indices)
  geom.computeVertexNormals()
  geom.computeBoundingSphere()
  return geom
}
