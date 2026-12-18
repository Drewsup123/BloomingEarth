import { useEffect, useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import { ContactShadows, Environment } from '@react-three/drei'
import * as THREE from 'three'
import { BudModel } from './BudModel'
import { subscribeScrollScene } from './scrollProgress'

type BudSceneProps = {
  hqModelUrl: string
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
export function BudScene({ hqModelUrl, reducedEffects = false }: BudSceneProps) {
  const group = useRef<THREE.Group>(null)
  const progress = useRef(0)
  const target = useRef(0)
  const envIntensity = useRef(0)
  const [envReady, setEnvReady] = useState(false)

  useEffect(() => {
    return subscribeScrollScene((state) => {
      target.current = state.progress
    })
  }, [])

  useEffect(() => {
    if (reducedEffects) return
    // Delay Environment mount one frame so the first paint uses only the
    // deterministic lights — then ramp intensity to avoid a lighting pop.
    const id = requestAnimationFrame(() => setEnvReady(true))
    return () => cancelAnimationFrame(id)
  }, [reducedEffects])

  useFrame((state, delta) => {
    progress.current = THREE.MathUtils.damp(progress.current, target.current, 4, delta)
    const p = progress.current

    const heroLift = 1 - smoothstep(0, 0.08, p)
    const storySpin = smoothstep(0.08, 0.42, p)
    const craftPush = smoothstep(0.42, 0.78, p)
    // Soft settle at craft entry — keep the bud fully framed (no 0.9 scale-down
    // that shrank it during the Story→Craft handoff).
    const craftSettle = smoothstep(0.78, 1, p)

    if (group.current) {
      const bob = Math.sin(state.clock.elapsedTime * 0.65) * 0.03 * (1 - craftPush)
      // Slightly less offset on reduced (mobile) so the bud stays in frame.
      const heroX = reducedEffects ? 0.42 : 0.68
      group.current.position.set(
        lerp(heroX, 0.1, craftPush + craftSettle * 0.08),
        lerp(-0.1, -0.06, storySpin) + bob,
        lerp(0, 0.15, craftPush),
      )
      group.current.rotation.set(
        lerp(0.05, 0.18, craftPush),
        lerp(0.2, 0.2 + Math.PI * 1.2, storySpin) + craftSettle * 0.08,
        lerp(-0.05, 0.03, craftPush),
      )
      const scale =
        lerp(1, reducedEffects ? 1.28 : 1.38, craftPush) *
        lerp(1, 0.98, craftSettle) *
        lerp(0.9, 1, 1 - heroLift)
      group.current.scale.setScalar(scale)
    }

    const cam = state.camera
    cam.position.x = lerp(0.15, 0.04, craftPush)
    cam.position.y = lerp(0.32, 0.18, craftPush)
    // ~17% closer than prior craft macro so the HQ scan fills the frame while
    // staying in the sharpest photogrammetry detail sweet spot.
    cam.position.z = lerp(reducedEffects ? 4.6 : 4.35, reducedEffects ? 1.95 : 1.7, craftPush)
    cam.lookAt(reducedEffects ? 0.2 : 0.32, 0.05, 0)

    if (envReady && !reducedEffects) {
      envIntensity.current = THREE.MathUtils.damp(envIntensity.current, 0.48, 2.2, delta)
      // Drive intensity on the scene so we can ramp without React re-renders.
      state.scene.environmentIntensity = envIntensity.current
    }
  })

  return (
    <>
      <color attach="background" args={['#0a0a0a']} />
      <fog attach="fog" args={['#0a0a0a', 7, 16]} />

      {/* Soft teal fill — keeps shadows from going pure black */}
      <ambientLight intensity={0.38} color="#a8c4bc" />
      <hemisphereLight args={['#7eb5ac', '#201408', 0.55]} />

      {/* Cool teal fill / rim from camera-left */}
      <directionalLight position={[-4.5, 3.4, 2.6]} intensity={1.45} color="#6fd4c8" />

      {/* Warm gold key / rim from camera-right — catches frost tips */}
      <directionalLight position={[4.0, 2.6, 2.0]} intensity={2.15} color="#e0bf55" />

      {/* Backlight to lift trichome frost via the derived roughness map */}
      <directionalLight position={[0.4, 1.4, -3.8]} intensity={0.95} color="#f7edd2" />

      <spotLight
        position={[0.3, 5.4, 2.8]}
        intensity={0.7}
        angle={0.48}
        penumbra={0.8}
        color="#faf9f6"
      />

      {envReady && !reducedEffects && (
        <Environment preset="apartment" environmentIntensity={0} />
      )}

      <group ref={group}>
        <BudModel
          hqModelUrl={hqModelUrl}
          autoRotate={false}
          reducedEffects={reducedEffects}
        />
      </group>

      {!reducedEffects && (
        <ContactShadows
          position={[0, -1.55, 0]}
          opacity={0.38}
          scale={10}
          blur={2.6}
          far={4}
          color="#001410"
        />
      )}
    </>
  )
}
