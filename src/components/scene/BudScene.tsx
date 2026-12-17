import { useEffect, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Environment, ContactShadows } from '@react-three/drei'
import * as THREE from 'three'
import { BudModel } from './BudModel'
import { subscribeScrollScene } from './scrollProgress'

type BudSceneProps = {
  reducedEffects?: boolean
}

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t
}

function smoothstep(edge0: number, edge1: number, x: number) {
  const t = THREE.MathUtils.clamp((x - edge0) / (edge1 - edge0), 0, 1)
  return t * t * (3 - 2 * t)
}

export function BudScene({ reducedEffects = false }: BudSceneProps) {
  const group = useRef<THREE.Group>(null)
  const progress = useRef(0)
  const target = useRef(0)

  useEffect(() => {
    return subscribeScrollScene((state) => {
      target.current = state.progress
    })
  }, [])

  useFrame((state, delta) => {
    progress.current = THREE.MathUtils.damp(progress.current, target.current, 4, delta)
    const p = progress.current

    // Hero float-in (handled mostly by parent opacity); idle bob
    const heroLift = 1 - smoothstep(0, 0.08, p)
    const storySpin = smoothstep(0.08, 0.42, p)
    const craftPush = smoothstep(0.42, 0.78, p)
    const restHold = smoothstep(0.78, 1, p)

    if (group.current) {
      const bob = Math.sin(state.clock.elapsedTime * 0.7) * 0.04 * (1 - craftPush)
      group.current.position.set(
        lerp(0.55, 0.15, craftPush + restHold * 0.2),
        lerp(0.05, -0.05, storySpin) + bob,
        lerp(0, 0.35, craftPush),
      )
      group.current.rotation.set(
        lerp(0.12, 0.35, craftPush),
        lerp(0.35, 0.35 + Math.PI * 1.35, storySpin) + restHold * 0.2,
        lerp(-0.08, 0.05, craftPush),
      )
      const scale = lerp(1, 1.55, craftPush) * lerp(1, 0.92, restHold) * lerp(0.86, 1, 1 - heroLift)
      group.current.scale.setScalar(scale)
    }

    // Camera push-in for The Craft
    const cam = state.camera
    cam.position.x = lerp(0.15, 0.05, craftPush)
    cam.position.y = lerp(0.2, 0.08, craftPush)
    cam.position.z = lerp(3.4, 1.55, craftPush)
    cam.lookAt(0.2, 0.05, 0)
  })

  return (
    <>
      <color attach="background" args={['#0a0a0a']} />
      <fog attach="fog" args={['#0a0a0a', 4.5, 11]} />

      <ambientLight intensity={0.35} />
      <directionalLight
        position={[-3.5, 2.5, 2]}
        intensity={1.4}
        color="#5eead4"
      />
      <directionalLight
        position={[3.2, 1.5, 1.5]}
        intensity={1.55}
        color="#d4af37"
      />
      <spotLight
        position={[0, 4, 2]}
        intensity={0.55}
        angle={0.45}
        penumbra={0.8}
        color="#faf9f6"
      />

      {!reducedEffects && (
        <Environment preset="night" environmentIntensity={0.35} />
      )}

      <group ref={group}>
        <BudModel autoRotate={false} />
      </group>

      {!reducedEffects && (
        <ContactShadows
          position={[0, -1.15, 0]}
          opacity={0.45}
          scale={8}
          blur={2.5}
          far={3}
          color="#001a14"
        />
      )}
    </>
  )
}
