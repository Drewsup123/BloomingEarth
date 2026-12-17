import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

/**
 * Capitate-stalked trichome: slender tapered stalk + smooth bulbous resin head.
 * Merged into one BufferGeometry for a single InstancedMesh draw call.
 */
export function createTrichomeGeometry(): THREE.BufferGeometry {
  const stalk = new THREE.CylinderGeometry(0.02, 0.042, 0.48, 6, 1, false)
  stalk.translate(0, 0.24, 0)

  const head = new THREE.SphereGeometry(0.2, 8, 6)
  head.translate(0, 0.62, 0)

  const neck = new THREE.SphereGeometry(0.06, 6, 4)
  neck.translate(0, 0.48, 0)

  const merged = mergeGeometries([stalk, neck, head], false)
  stalk.dispose()
  neck.dispose()
  head.dispose()

  if (!merged) {
    // Fallback — should not happen
    return new THREE.SphereGeometry(0.2, 8, 6)
  }

  merged.computeVertexNormals()
  merged.computeBoundingSphere()
  return merged
}
