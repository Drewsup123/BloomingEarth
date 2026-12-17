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
    .addScaledVector(radial, tilt * 0.35)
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
      color: '#e08a38',
      roughness: 0.78,
      metalness: 0.04,
      envMapIntensity: 0.55,
      side: THREE.DoubleSide,
      vertexColors: false,
    })
    const trichomeMat = new THREE.MeshPhysicalMaterial({
      color: '#f2f0e4',
      roughness: 0.2,
      metalness: 0.0,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
      ior: 1.5,
      // Keep crystals readable when Environment is disabled on mobile.
      envMapIntensity: 2.8,
      specularIntensity: 1.35,
      reflectivity: 0.7,
      sheen: 0.4,
      sheenColor: new THREE.Color('#f5f2e6'),
      sheenRoughness: 0.28,
      emissive: new THREE.Color('#d8dcc8'),
      emissiveIntensity: 0.12,
    })

    const hairMesh = new THREE.InstancedMesh(hairGeom, hairMat, hairCount)
    hairMesh.instanceMatrix.setUsage(THREE.StaticDrawUsage)
    hairMesh.castShadow = false
    hairMesh.receiveShadow = false
    hairMesh.frustumCulled = false

    const trichomeMesh = new THREE.InstancedMesh(trichomeGeom, trichomeMat, trichomeCount)
    trichomeMesh.instanceMatrix.setUsage(THREE.StaticDrawUsage)
    trichomeMesh.castShadow = false
    trichomeMesh.receiveShadow = false
    trichomeMesh.frustumCulled = false

    const pistilPalette = hexColors(PISTIL_COLORS)
    const trichomePalette = hexColors(TRICHOME_COLORS)

    const hairSamples = samplePistilClusters(triangles, hairCount, DETAIL_SEED)
    const hairRng = createRng(DETAIL_SEED ^ 0x1111)

    const hairColors = new Float32Array(hairCount * 3)
    for (let i = 0; i < hairCount; i++) {
      const sample = hairSamples[i % hairSamples.length]
      // Fine protruding strands — silhouette-breaking organic tufts.
      const height = rngRange(hairRng, 0.18, 0.36)
      const lean = rngRange(hairRng, 0.4, 0.95)
      const twist = rngRange(hairRng, -1.8, 1.8)
      const curl = rngRange(hairRng, 0.75, 1.45)

      _dummy.position.copy(sample.position).addScaledVector(sample.normal, 0.01)
      _dummy.quaternion.copy(orientFromNormal(sample.normal, lean, twist, curl))
      const thick = rngRange(hairRng, 0.48, 0.78)
      _dummy.scale.set(thick, height, thick)
      _dummy.updateMatrix()
      hairMesh.setMatrixAt(i, _dummy.matrix)

      const c = pistilPalette[i % pistilPalette.length]
      _color
        .copy(c)
        .offsetHSL(rngRange(hairRng, -0.03, 0.04), rngRange(hairRng, -0.08, 0.05), rngRange(hairRng, -0.08, 0.08))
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
      // Frost heads readable in Craft macro; dense enough for a frosted hero rim.
      const tall = rngRange(crystalRng, 0.042, 0.075)
      const tilt = rngRange(crystalRng, 0.08, 0.48)
      const twist = rngRange(crystalRng, -Math.PI, Math.PI)
      const curl = rngRange(crystalRng, 0.05, 0.4)

      _dummy.position.copy(sample.position).addScaledVector(sample.normal, 0.01)
      _dummy.quaternion.copy(orientFromNormal(sample.normal, tilt, twist, curl))
      const xz = rngRange(crystalRng, 0.95, 1.4)
      _dummy.scale.set(xz * tall, tall, xz * tall)
      _dummy.updateMatrix()
      trichomeMesh.setMatrixAt(i, _dummy.matrix)

      const c = trichomePalette[i % trichomePalette.length]
      _color
        .copy(c)
        .offsetHSL(
          rngRange(crystalRng, -0.02, 0.03),
          rngRange(crystalRng, -0.05, 0.04),
          rngRange(crystalRng, -0.05, 0.08),
        )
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
