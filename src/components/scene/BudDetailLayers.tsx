import { useLayoutEffect } from 'react'
import * as THREE from 'three'
import {
  DETAIL_SEED,
  PISTIL_COLORS,
  PISTIL_COUNTS,
  TRICHOME_COLORS,
  TRICHOME_COUNTS,
} from './budDetailConfig'
import {
  collectSurfaceTriangles,
  sampleBudSurface,
  samplePistilClusters,
} from './budSurfaceSampling'
import { createPistilHairGeometry } from './pistilHairGeometry'
import { createRng, rngRange } from './seededRng'
import { createTrichomeGeometry } from './trichomeGeometry'

type BudDetailLayersProps = {
  /** Cloned bud root (local space; details parented here). */
  budRoot: THREE.Object3D
  reducedEffects?: boolean
}

const _dummy = new THREE.Object3D()
const _quat = new THREE.Quaternion()
const _yAxis = new THREE.Vector3(0, 1, 0)
const _curl = new THREE.Vector3()
const _lift = new THREE.Vector3()
const _color = new THREE.Color()

function hexColors(hexes: readonly string[]): THREE.Color[] {
  return hexes.map((h) => new THREE.Color(h))
}

function orientFromNormal(
  normal: THREE.Vector3,
  tilt: number,
  twist: number,
  curlAmount: number,
): THREE.Quaternion {
  _lift.copy(normal).normalize()
  const radial = new THREE.Vector3(normal.x, 0, normal.z)
  if (radial.lengthSq() < 1e-6) radial.set(1, 0, 0)
  radial.normalize()
  const tangent = new THREE.Vector3().crossVectors(_lift, radial).normalize()
  if (tangent.lengthSq() < 1e-6) tangent.set(0, 0, 1)

  _curl
    .copy(_lift)
    .addScaledVector(tangent, curlAmount)
    .addScaledVector(radial, tilt * 0.28)
    .normalize()

  _quat.setFromUnitVectors(_yAxis, _curl)
  const twistQ = new THREE.Quaternion().setFromAxisAngle(_curl, twist)
  return _quat.multiply(twistQ)
}

/**
 * Two InstancedMesh layers (pistils + trichomes) sampled from the bud surface.
 * Zero network cost; dispose geometries/materials on unmount.
 */
export function BudDetailLayers({
  budRoot,
  reducedEffects = false,
}: BudDetailLayersProps) {
  useLayoutEffect(() => {
    const triangles = collectSurfaceTriangles(budRoot)
    if (triangles.length === 0) return

    const hairCount = reducedEffects ? PISTIL_COUNTS.mobile : PISTIL_COUNTS.desktop
    const trichomeCount = reducedEffects
      ? TRICHOME_COUNTS.mobile
      : TRICHOME_COUNTS.desktop

    const hairGeom = createPistilHairGeometry()
    const trichomeGeom = createTrichomeGeometry()
    const hairMat = new THREE.MeshStandardMaterial({
      color: '#9e5624',
      roughness: 0.84,
      metalness: 0.02,
      envMapIntensity: 0.4,
      side: THREE.DoubleSide,
      vertexColors: false,
    })
    // Glassy translucent frost — muted body blends with the bud; only rims sparkle.
    const trichomeMat = new THREE.MeshPhysicalMaterial({
      color: '#9aab90',
      transparent: true,
      opacity: 0.44,
      depthWrite: false,
      roughness: 0.06,
      metalness: 0.12,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      ior: 1.5,
      envMapIntensity: 3.8,
      specularIntensity: 1.2,
      reflectivity: 0.75,
      sheen: 0.15,
      sheenColor: new THREE.Color('#c8d4bc'),
      sheenRoughness: 0.3,
      side: THREE.DoubleSide,
    })

    const hairMesh = new THREE.InstancedMesh(hairGeom, hairMat, hairCount)
    hairMesh.instanceMatrix.setUsage(THREE.StaticDrawUsage)
    hairMesh.castShadow = false
    hairMesh.receiveShadow = false
    hairMesh.frustumCulled = false
    hairMesh.renderOrder = 1

    const trichomeMesh = new THREE.InstancedMesh(trichomeGeom, trichomeMat, trichomeCount)
    trichomeMesh.instanceMatrix.setUsage(THREE.StaticDrawUsage)
    trichomeMesh.castShadow = false
    trichomeMesh.receiveShadow = false
    trichomeMesh.frustumCulled = false
    trichomeMesh.renderOrder = 2

    const pistilPalette = hexColors(PISTIL_COLORS)
    const trichomePalette = hexColors(TRICHOME_COLORS)

    const hairSamples = samplePistilClusters(triangles, hairCount, DETAIL_SEED)
    const hairRng = createRng(DETAIL_SEED ^ 0x1111)

    const hairColors = new Float32Array(hairCount * 3)
    for (let i = 0; i < hairCount; i++) {
      const sample = hairSamples[i % hairSamples.length]
      // Soft muted accents — mostly follow the surface normal for smooth arcs
      const height = rngRange(hairRng, 0.13, 0.25)
      const lean = rngRange(hairRng, 0.12, 0.4)
      const twist = rngRange(hairRng, -0.45, 0.45)
      const curl = rngRange(hairRng, 0.12, 0.4)

      _dummy.position.copy(sample.position).addScaledVector(sample.normal, 0.006)
      _dummy.quaternion.copy(orientFromNormal(sample.normal, lean, twist, curl))
      const thick = rngRange(hairRng, 0.28, 0.44)
      _dummy.scale.set(thick, height, thick)
      _dummy.updateMatrix()
      hairMesh.setMatrixAt(i, _dummy.matrix)

      const c = pistilPalette[i % pistilPalette.length]
      _color
        .copy(c)
        .offsetHSL(
          rngRange(hairRng, -0.02, 0.025),
          rngRange(hairRng, -0.06, 0.04),
          rngRange(hairRng, -0.06, 0.05),
        )
      _color.toArray(hairColors, i * 3)
    }
    hairMesh.instanceMatrix.needsUpdate = true
    hairMesh.instanceColor = new THREE.InstancedBufferAttribute(hairColors, 3)
    hairMesh.instanceColor.needsUpdate = true

    const crystalSamples = sampleBudSurface(triangles, {
      count: trichomeCount,
      seed: DETAIL_SEED ^ 0xc0ff,
      ridgeBias: 0.85,
      minY: -1.05,
    })
    const crystalRng = createRng(DETAIL_SEED ^ 0x2222)

    const trichomeColors = new Float32Array(trichomeCount * 3)
    for (let i = 0; i < trichomeCount; i++) {
      const sample = crystalSamples[i % crystalSamples.length]
      // Tiny glassy heads — specular glint only; body stays subtle against calyxes
      const tall = rngRange(crystalRng, 0.01, 0.02)
      const tilt = rngRange(crystalRng, 0.04, 0.3)
      const twist = rngRange(crystalRng, -Math.PI, Math.PI)
      const curl = rngRange(crystalRng, 0.02, 0.18)

      _dummy.position.copy(sample.position).addScaledVector(sample.normal, 0.003)
      _dummy.quaternion.copy(orientFromNormal(sample.normal, tilt, twist, curl))
      const xz = rngRange(crystalRng, 0.85, 1.15)
      _dummy.scale.set(xz * tall, tall, xz * tall)
      _dummy.updateMatrix()
      trichomeMesh.setMatrixAt(i, _dummy.matrix)

      const c = trichomePalette[i % trichomePalette.length]
      _color
        .copy(c)
        .offsetHSL(
          rngRange(crystalRng, -0.015, 0.02),
          rngRange(crystalRng, -0.04, 0.03),
          rngRange(crystalRng, -0.04, 0.04),
        )
        // Pull luminance down so translucent bodies blend into calyxes (not chalk beads)
        .multiplyScalar(rngRange(crystalRng, 0.55, 0.72))
      _color.toArray(trichomeColors, i * 3)
    }
    trichomeMesh.instanceMatrix.needsUpdate = true
    trichomeMesh.instanceColor = new THREE.InstancedBufferAttribute(trichomeColors, 3)
    trichomeMesh.instanceColor.needsUpdate = true

    budRoot.add(hairMesh)
    budRoot.add(trichomeMesh)

    return () => {
      budRoot.remove(hairMesh)
      budRoot.remove(trichomeMesh)
      hairMesh.dispose()
      trichomeMesh.dispose()
      hairGeom.dispose()
      trichomeGeom.dispose()
      hairMat.dispose()
      trichomeMat.dispose()
    }
  }, [budRoot, reducedEffects])

  return null
}
