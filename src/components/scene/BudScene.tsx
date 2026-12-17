import { useEffect, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { ContactShadows, Environment } from '@react-three/drei'
import * as THREE from 'three'
import { BudModel } from './BudModel'
import { subscribeScrollScene } from './scrollProgress'

type BudSceneProps = {
  modelUrl: string
  reducedEffects?: boolean
}

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t
}

function smoothstep(edge0: number, edge1: number, x: number) {
  const t = THREE.MathUtils.clamp((x - edge0) / (edge1 - edge0), 0, 1)
  return t * t * (3 - 2 * t)
}

/**
 * Scroll-driven framing tuned for the photogrammetry bud
 * (bbox ~2.62×3.78×2.69 at BUD_BASE_SCALE).
 */
export function BudScene({ modelUrl, reducedEffects = false }: BudSceneProps) {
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

    const heroLift = 1 - smoothstep(0, 0.08, p)
    const storySpin = smoothstep(0.08, 0.42, p)
    const craftPush = smoothstep(0.42, 0.78, p)
    const restHold = smoothstep(0.78, 1, p)

    if (group.current) {
      const bob = Math.sin(state.clock.elapsedTime * 0.65) * 0.03 * (1 - craftPush)
      group.current.position.set(
        lerp(0.72, 0.18, craftPush + restHold * 0.15),
        lerp(-0.12, -0.08, storySpin) + bob,
        lerp(0, 0.2, craftPush),
      )
      group.current.rotation.set(
        lerp(0.05, 0.22, craftPush),
        lerp(0.15, 0.15 + Math.PI * 1.25, storySpin) + restHold * 0.15,
        lerp(-0.06, 0.04, craftPush),
      )
      const scale =
        lerp(1, 1.45, craftPush) * lerp(1, 0.9, restHold) * lerp(0.88, 1, 1 - heroLift)
      group.current.scale.setScalar(scale)
    }

    const cam = state.camera
    cam.position.x = lerp(0.2, 0.05, craftPush)
    cam.position.y = lerp(0.35, 0.2, craftPush)
    cam.position.z = lerp(4.2, 1.85, craftPush)
    cam.lookAt(0.35, 0.05, 0)
  })

  return (
    <>
      <color attach="background" args={['#0a0a0a']} />
      <fog attach="fog" args={['#0a0a0a', 5.5, 14]} />

      {/* Soft teal fill — keeps shadows from going pure black */}
      <ambientLight intensity={0.22} color="#9bb8b0" />
      <hemisphereLight args={['#6a9e96', '#1a1208', 0.35]} />

      {/* Cool teal key from camera-left */}
      <directionalLight position={[-4.2, 3.2, 2.4]} intensity={1.15} color="#5ec4b8" />

      {/* Warm gold key / rim from camera-right */}
      <directionalLight position={[3.8, 2.4, 1.8]} intensity={1.65} color="#d4af37" />

      {/* Subtle backlight to lift trichome frost */}
      <directionalLight position={[0.5, 1.2, -3.5]} intensity={0.55} color="#f3e7c7" />

      <spotLight
        position={[0.2, 5.2, 2.5]}
        intensity={0.45}
        angle={0.42}
        penumbra={0.85}
        color="#faf9f6"
      />

      {!reducedEffects && <Environment preset="warehouse" environmentIntensity={0.28} />}

      <group ref={group}>
        <BudModel modelUrl={modelUrl} autoRotate={false} />
      </group>

      {!reducedEffects && (
        <ContactShadows
          position={[0, -1.55, 0]}
          opacity={0.42}
          scale={10}
          blur={2.6}
          far={4}
          color="#001410"
        />
      )}
    </>
  )
}
