import { Suspense, useMemo, useRef } from 'react'
import { useGLTF } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { BUD_MODEL_URL, USE_EXTERNAL_GLB } from './modelConfig'
import { ProceduralBud } from './ProceduralBud'

type BudModelProps = {
  autoRotate?: boolean
  rotationSpeed?: number
}

/**
 * Loads a GLB with Draco + Meshopt support via drei's useGLTF
 * (`useDraco` + `useMeshopt` flags).
 */
function ExternalBud({ autoRotate = false, rotationSpeed = 0.15 }: BudModelProps) {
  const group = useRef<THREE.Group>(null)
  // true, true => Draco decoder + Meshopt decoder
  const { scene } = useGLTF(BUD_MODEL_URL, true, true)
  const cloned = useMemo(() => scene.clone(true), [scene])

  useFrame((_, delta) => {
    if (!autoRotate || !group.current) return
    group.current.rotation.y += delta * rotationSpeed
  })

  return (
    <group ref={group}>
      <primitive object={cloned} scale={1.1} />
    </group>
  )
}

export function BudModel(props: BudModelProps) {
  if (!USE_EXTERNAL_GLB) {
    return <ProceduralBud {...props} />
  }

  return (
    <Suspense fallback={<ProceduralBud {...props} />}>
      <ExternalBud {...props} />
    </Suspense>
  )
}

if (USE_EXTERNAL_GLB) {
  useGLTF.preload(BUD_MODEL_URL, true, true)
}
