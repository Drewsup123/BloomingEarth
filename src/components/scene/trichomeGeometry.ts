import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

/**
 * Tiny capitate-stalked trichome: slender stalk + delicate bulbous resin head.
 * Unit height ≈ 1; instances shrink ~55–60% vs the prior oversized map-pin pass.
 */
export function createTrichomeGeometry(): THREE.BufferGeometry {
  // Thinner stalk relative to prior geometry (~58% smaller overall proportions)
  const stalk = new THREE.CylinderGeometry(0.012, 0.022, 0.5, 5, 1, false)
  stalk.translate(0, 0.25, 0)

  const head = new THREE.SphereGeometry(0.085, 7, 5)
  head.translate(0, 0.58, 0)

  const neck = new THREE.SphereGeometry(0.028, 5, 4)
  neck.translate(0, 0.5, 0)

  const merged = mergeGeometries([stalk, neck, head], false)
  stalk.dispose()
  neck.dispose()
  head.dispose()

  if (!merged) {
    return new THREE.SphereGeometry(0.085, 7, 5)
  }

  merged.computeVertexNormals()
  merged.computeBoundingSphere()
  return merged
}
