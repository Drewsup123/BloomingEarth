import * as THREE from 'three'
import { STEM_Y_CUTOFF } from './budDetailConfig'
import { createRng, rngRange, type Rng } from './seededRng'

export type SurfaceSample = {
  position: THREE.Vector3
  normal: THREE.Vector3
}

type Triangle = {
  a: THREE.Vector3
  b: THREE.Vector3
  c: THREE.Vector3
  normal: THREE.Vector3
  area: number
  cdf: number
}

function triangleArea(a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3): number {
  const ab = new THREE.Vector3().subVectors(b, a)
  const ac = new THREE.Vector3().subVectors(c, a)
  return ab.cross(ac).length() * 0.5
}

/**
 * Collect triangles in `root` local space (so InstancedMesh children line up).
 * Skips stem-region triangles (all verts below STEM_Y_CUTOFF).
 */
export function collectSurfaceTriangles(root: THREE.Object3D): Triangle[] {
  const triangles: Triangle[] = []
  const tmpA = new THREE.Vector3()
  const tmpB = new THREE.Vector3()
  const tmpC = new THREE.Vector3()
  const tmpN = new THREE.Vector3()
  const n0 = new THREE.Vector3()
  const n1 = new THREE.Vector3()
  const n2 = new THREE.Vector3()
  const normalMatrix = new THREE.Matrix3()
  const invRoot = new THREE.Matrix4()
  const meshToRoot = new THREE.Matrix4()

  root.updateWorldMatrix(true, true)
  invRoot.copy(root.matrixWorld).invert()

  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh
    if (!mesh.isMesh || !mesh.geometry) return
    if ((mesh as THREE.InstancedMesh).isInstancedMesh) return

    const geom = mesh.geometry as THREE.BufferGeometry
    const pos = geom.attributes.position
    if (!pos) return
    const nrm = geom.attributes.normal
    const index = geom.index
    const triCount = index ? index.count / 3 : pos.count / 3
    // Subsample dense HQ meshes so placement stays responsive (~25k tris max).
    const stride = triCount > 30000 ? Math.ceil(triCount / 25000) : 1

    mesh.updateWorldMatrix(true, false)
    meshToRoot.multiplyMatrices(invRoot, mesh.matrixWorld)
    normalMatrix.getNormalMatrix(meshToRoot)

    for (let t = 0; t < triCount; t += stride) {
      const i0 = index ? index.getX(t * 3) : t * 3
      const i1 = index ? index.getX(t * 3 + 1) : t * 3 + 1
      const i2 = index ? index.getX(t * 3 + 2) : t * 3 + 2

      tmpA.fromBufferAttribute(pos, i0).applyMatrix4(meshToRoot)
      tmpB.fromBufferAttribute(pos, i1).applyMatrix4(meshToRoot)
      tmpC.fromBufferAttribute(pos, i2).applyMatrix4(meshToRoot)

      if (tmpA.y < STEM_Y_CUTOFF && tmpB.y < STEM_Y_CUTOFF && tmpC.y < STEM_Y_CUTOFF) {
        continue
      }

      const area = triangleArea(tmpA, tmpB, tmpC)
      if (area < 1e-8) continue

      if (nrm) {
        n0.fromBufferAttribute(nrm, i0)
        n1.fromBufferAttribute(nrm, i1)
        n2.fromBufferAttribute(nrm, i2)
        tmpN.copy(n0).add(n1).add(n2).normalize().applyMatrix3(normalMatrix).normalize()
      } else {
        tmpN.subVectors(tmpB, tmpA).cross(new THREE.Vector3().subVectors(tmpC, tmpA)).normalize()
      }

      triangles.push({
        a: tmpA.clone(),
        b: tmpB.clone(),
        c: tmpC.clone(),
        normal: tmpN.clone(),
        area,
        cdf: 0,
      })
    }
  })

  let total = 0
  for (const tri of triangles) {
    total += tri.area
    tri.cdf = total
  }

  return triangles
}

function pickTriangle(triangles: Triangle[], rng: Rng): Triangle {
  const total = triangles[triangles.length - 1]?.cdf ?? 0
  const r = rng() * total
  let lo = 0
  let hi = triangles.length - 1
  while (lo < hi) {
    const mid = (lo + hi) >> 1
    if (triangles[mid].cdf < r) lo = mid + 1
    else hi = mid
  }
  return triangles[lo]
}

const _outward = new THREE.Vector3()

/** Flip normals that point into the bud so details grow outward. */
function outwardNormal(position: THREE.Vector3, normal: THREE.Vector3): THREE.Vector3 {
  _outward.set(position.x, position.y * 0.15, position.z)
  if (_outward.lengthSq() < 1e-6) _outward.set(0, 1, 0)
  _outward.normalize()
  const n = normal.clone()
  if (n.dot(_outward) < 0) n.negate()
  return n
}

function sampleOnTriangle(tri: Triangle, rng: Rng): SurfaceSample {
  let u = rng()
  let v = rng()
  if (u + v > 1) {
    u = 1 - u
    v = 1 - v
  }
  const w = 1 - u - v
  const position = new THREE.Vector3()
    .addScaledVector(tri.a, w)
    .addScaledVector(tri.b, u)
    .addScaledVector(tri.c, v)
  return { position, normal: outwardNormal(position, tri.normal) }
}

export type SampleOptions = {
  count: number
  seed: number
  ridgeBias?: number
  minY?: number
}

export function sampleBudSurface(
  triangles: Triangle[],
  { count, seed, ridgeBias = 0, minY = STEM_Y_CUTOFF }: SampleOptions,
): SurfaceSample[] {
  if (triangles.length === 0 || count <= 0) return []
  const rng = createRng(seed)
  const samples: SurfaceSample[] = []
  const maxAttempts = count * 24

  for (let attempt = 0; attempt < maxAttempts && samples.length < count; attempt++) {
    const tri = pickTriangle(triangles, rng)
    const sample = sampleOnTriangle(tri, rng)
    if (sample.position.y < minY) continue

    if (ridgeBias > 0) {
      const radial = Math.hypot(sample.position.x, sample.position.z)
      const outward = Math.max(
        0,
        sample.normal.x * sample.position.x + sample.normal.z * sample.position.z,
      )
      const score = radial * 0.55 + outward * 0.45 + sample.position.y * 0.08
      const threshold = rngRange(rng, 0.35, 1.35) * ridgeBias
      if (score < threshold) continue
    }

    samples.push(sample)
  }

  return samples
}

export function samplePistilClusters(
  triangles: Triangle[],
  hairCount: number,
  seed: number,
): SurfaceSample[] {
  if (triangles.length === 0 || hairCount <= 0) return []
  const rng = createRng(seed)
  const avgCluster = 4.2
  const clusterCount = Math.max(8, Math.round(hairCount / avgCluster))
  const centers = sampleBudSurface(triangles, {
    count: clusterCount,
    seed: seed ^ 0x51c1,
    ridgeBias: 0.55,
  })

  const hairs: SurfaceSample[] = []
  const tangent = new THREE.Vector3()
  const bitangent = new THREE.Vector3()
  const up = new THREE.Vector3(0, 1, 0)
  const blended = new THREE.Vector3()

  for (const center of centers) {
    const n = Math.min(6, Math.max(3, Math.floor(rngRange(rng, 3, 6.999))))
    bitangent.crossVectors(up, center.normal)
    if (bitangent.lengthSq() < 1e-6) bitangent.set(1, 0, 0)
    bitangent.normalize()
    tangent.crossVectors(center.normal, bitangent).normalize()

    for (let i = 0; i < n && hairs.length < hairCount; i++) {
      const r = rngRange(rng, 0.01, 0.055)
      const ang = rng() * Math.PI * 2
      const position = center.position
        .clone()
        .addScaledVector(tangent, Math.cos(ang) * r)
        .addScaledVector(bitangent, Math.sin(ang) * r)
        .addScaledVector(center.normal, rngRange(rng, 0.002, 0.01))

      blended
        .copy(center.normal)
        .addScaledVector(tangent, rngRange(rng, -0.35, 0.35))
        .addScaledVector(bitangent, rngRange(rng, -0.35, 0.35))
        .normalize()
      const normal = center.normal.clone().lerp(blended, 0.55).normalize()
      hairs.push({ position, normal })
    }
  }

  if (hairs.length < hairCount) {
    const extra = sampleBudSurface(triangles, {
      count: hairCount - hairs.length,
      seed: seed ^ 0xa11,
      ridgeBias: 0.4,
    })
    hairs.push(...extra)
  }

  return hairs.slice(0, hairCount)
}
