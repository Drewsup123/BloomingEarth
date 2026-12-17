import * as THREE from 'three'

const SPARKLE_CHUNK = /* glsl */ `
{
  vec3 sparkleWorld = vSparkleWorldPosition;
  vec3 sparkleN = normalize(vSparkleWorldNormal);
  float sparkleHash = fract(sin(dot(sparkleWorld.xyz * 92.0, vec3(12.9898, 78.233, 37.719))) * 43758.5453);
  float sparkleHash2 = fract(sin(dot(sparkleWorld.zyx * 140.0, vec3(39.346, 11.135, 83.157))) * 24634.6345);
  float sparkleMask = step(0.88, sparkleHash) * step(0.72, sparkleHash2);
  vec3 sparkleViewDir = normalize(cameraPosition - sparkleWorld);
  float sparkleNdotV = max(0.0, dot(sparkleN, sparkleViewDir));
  float sparkleFresnel = pow(1.0 - sparkleNdotV, 3.0);
  float sparkleGlint = pow(sparkleNdotV, 40.0) * sparkleMask + sparkleFresnel * sparkleMask * 0.35;
  outgoingLight += vec3(0.92, 0.96, 0.86) * sparkleGlint * 0.6;
}
`

/**
 * Replace cloned-mesh standard materials with MeshPhysicalMaterial upgrades.
 * Preserves authored maps (including roughnessMap). Never disposes GLTF-cache materials.
 */
export function upgradeBudMaterials(root: THREE.Object3D, maxAnisotropy: number) {
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh
    if (!mesh.isMesh) return
    if ((mesh as THREE.InstancedMesh).isInstancedMesh) return
    mesh.castShadow = true
    mesh.receiveShadow = true

    const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material]
    const upgraded = materials.map((mat) => {
      if (!(mat instanceof THREE.MeshStandardMaterial)) return mat

      const phys = new THREE.MeshPhysicalMaterial()
      phys.userData.budUpgraded = true

      // Preserve authored PBR maps exactly (shared with GLTF cache — do not dispose)
      phys.map = mat.map
      phys.normalMap = mat.normalMap
      phys.roughnessMap = mat.roughnessMap
      phys.metalnessMap = mat.metalnessMap
      phys.aoMap = mat.aoMap
      phys.emissiveMap = mat.emissiveMap
      phys.color.copy(mat.color)
      phys.emissive.copy(mat.emissive)
      phys.emissiveIntensity = mat.emissiveIntensity
      phys.roughness = mat.roughnessMap ? 1 : mat.roughness
      phys.metalness = 0
      phys.opacity = mat.opacity
      phys.transparent = mat.transparent
      phys.alphaTest = mat.alphaTest
      phys.envMap = mat.envMap
      if (mat.normalScale) phys.normalScale.copy(mat.normalScale)

      phys.side = THREE.DoubleSide
      phys.envMapIntensity = 0.82
      phys.normalScale.set(1.35, 1.35)
      phys.sheen = 0.45
      phys.sheenRoughness = 0.6
      phys.sheenColor.set('#e4edd8')
      phys.clearcoat = 0.22
      phys.clearcoatRoughness = 0.35
      phys.ior = 1.45

      for (const map of [phys.map, phys.normalMap, phys.roughnessMap]) {
        if (!map) continue
        map.anisotropy = maxAnisotropy
        map.needsUpdate = true
      }

      injectMicroSparkle(phys)
      phys.needsUpdate = true
      return phys
    })

    mesh.material = Array.isArray(mesh.material) ? upgraded : upgraded[0]
  })
}

/** Dispose only materials we created (textures stay with the GLTF cache). */
export function disposeUpgradedBudMaterials(root: THREE.Object3D) {
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh
    if (!mesh.isMesh) return
    const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material]
    for (const mat of materials) {
      if (mat && mat.userData?.budUpgraded) mat.dispose()
    }
  })
}

function injectMicroSparkle(mat: THREE.MeshPhysicalMaterial) {
  mat.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
varying vec3 vSparkleWorldPosition;
varying vec3 vSparkleWorldNormal;`,
      )
      .replace(
        '#include <worldpos_vertex>',
        `#include <worldpos_vertex>
vSparkleWorldPosition = (modelMatrix * vec4(transformed, 1.0)).xyz;
vSparkleWorldNormal = normalize(mat3(modelMatrix) * objectNormal);`,
      )

    const varyings = `#include <common>
varying vec3 vSparkleWorldPosition;
varying vec3 vSparkleWorldNormal;`

    if (shader.fragmentShader.includes('#include <opaque_fragment>')) {
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', varyings)
        .replace(
          '#include <opaque_fragment>',
          `${SPARKLE_CHUNK}
#include <opaque_fragment>`,
        )
    } else {
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', varyings)
        .replace(
          '#include <output_fragment>',
          `${SPARKLE_CHUNK}
#include <output_fragment>`,
        )
    }
  }
  mat.customProgramCacheKey = () => 'bud-micro-sparkle-v1'
}
