import {
  Component,
  Suspense,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ErrorInfo,
  type ReactNode,
} from 'react'
import { useGLTF } from '@react-three/drei'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import {
  BUD_BASE_ROTATION,
  BUD_BASE_SCALE,
  BUD_FAST_URL,
  DRACO_DECODER_PATH,
} from './modelConfig'
import { ProceduralBud } from './ProceduralBud'

useGLTF.setDecoderPath(DRACO_DECODER_PATH)

type BudModelProps = {
  /** HQ GLB to swap in silently after `bud-fast.glb` paints. */
  hqModelUrl: string
  autoRotate?: boolean
  rotationSpeed?: number
}

function tuneMaterials(root: THREE.Object3D, maxAnisotropy: number) {
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh
    if (!mesh.isMesh) return
    mesh.castShadow = true
    mesh.receiveShadow = true

    const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material]
    materials.forEach((mat) => {
      if (!(mat instanceof THREE.MeshStandardMaterial)) return
      mat.side = THREE.DoubleSide
      mat.metalness = 0
      // Authored metallicRoughness map drives frost tips; keep a gentle env lift so
      // warm-gold / teal rims catch trichomes without plastic specular.
      mat.envMapIntensity = 0.78
      for (const map of [mat.map, mat.normalMap, mat.roughnessMap]) {
        if (!map) continue
        map.anisotropy = maxAnisotropy
        map.needsUpdate = true
      }
      mat.needsUpdate = true
    })
  })
}

function ExternalBud({
  modelUrl,
  autoRotate = false,
  rotationSpeed = 0.12,
  visible = true,
  onReady,
}: {
  modelUrl: string
  autoRotate?: boolean
  rotationSpeed?: number
  visible?: boolean
  /** Fired once materials are tuned and GPU textures/programs are warmed. */
  onReady?: () => void
}) {
  const group = useRef<THREE.Group>(null)
  const { gl, camera, scene } = useThree()
  const readySent = useRef(false)
  // Pass Draco path string so decoding uses local `/draco/` (not the Google CDN).
  const { scene: gltfScene } = useGLTF(modelUrl, DRACO_DECODER_PATH, false)
  const cloned = useMemo(() => gltfScene.clone(true), [gltfScene])

  useLayoutEffect(() => {
    const maxAnisotropy = Math.min(gl.capabilities.getMaxAnisotropy(), 8)
    tuneMaterials(cloned, maxAnisotropy)

    // Upload textures + compile programs while still hidden so the reveal
    // frame never shows an untextured / unlit mesh flash.
    cloned.traverse((obj) => {
      const mesh = obj as THREE.Mesh
      if (!mesh.isMesh) return
      const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material]
      for (const mat of materials) {
        if (!(mat instanceof THREE.MeshStandardMaterial)) continue
        for (const map of [mat.map, mat.normalMap, mat.roughnessMap, mat.metalnessMap]) {
          if (map) gl.initTexture(map)
        }
      }
    })

    try {
      gl.compile(scene, camera)
    } catch {
      /* compile is best-effort on some WebGL contexts */
    }

    if (!readySent.current) {
      readySent.current = true
      onReady?.()
    }
  }, [camera, cloned, gl, onReady, scene])

  useFrame((_, delta) => {
    if (!autoRotate || !group.current) return
    group.current.rotation.y += delta * rotationSpeed
  })

  return (
    <group
      ref={group}
      scale={BUD_BASE_SCALE}
      rotation={BUD_BASE_ROTATION}
      visible={visible}
      dispose={null}
    >
      <primitive object={cloned} />
    </group>
  )
}

/** Suspends until HQ is cached, then notifies parent — renders nothing (no flash). */
function HqBudLoader({
  hqModelUrl,
  onReady,
}: {
  hqModelUrl: string
  onReady: (url: string) => void
}) {
  useGLTF(hqModelUrl, DRACO_DECODER_PATH, false)
  useLayoutEffect(() => {
    onReady(hqModelUrl)
  }, [hqModelUrl, onReady])
  return null
}

/** Swallow HQ load failures so the fast GLB stays on screen. */
class QuietLoadBoundary extends Component<
  { children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false }

  static getDerivedStateFromError(): { failed: boolean } {
    return { failed: true }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.warn('[BudModel] HQ GLB failed; keeping fast model', error, info)
  }

  render() {
    if (this.state.failed) return null
    return this.props.children
  }
}

type BoundaryProps = {
  fallback: ReactNode
  children: ReactNode
  resetKey: string
}

type BoundaryState = { hasError: boolean }

/** Falls back to the procedural bud if the initial GLB fails to load/decode. */
class ModelErrorBoundary extends Component<BoundaryProps, BoundaryState> {
  state: BoundaryState = { hasError: false }

  static getDerivedStateFromError(): BoundaryState {
    return { hasError: true }
  }

  componentDidUpdate(prev: BoundaryProps) {
    if (prev.resetKey !== this.props.resetKey && this.state.hasError) {
      this.setState({ hasError: false })
    }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.warn('[BudModel] GLB failed, using procedural fallback', error, info)
  }

  render() {
    if (this.state.hasError) return this.props.fallback
    return this.props.children
  }
}

export function BudModel({
  hqModelUrl,
  autoRotate = false,
  rotationSpeed = 0.12,
}: BudModelProps) {
  const [hqUrl, setHqUrl] = useState<string | null>(null)
  const [hqVisible, setHqVisible] = useState(false)
  const hqReadyRef = useRef(false)

  const handleHqCached = (url: string) => {
    if (hqReadyRef.current) return
    hqReadyRef.current = true
    setHqUrl(url)
  }

  const handleHqPainted = () => {
    // Reveal HQ only after materials/textures are ready; keep fast mesh
    // rendered in the same commit so there is never a blank frame.
    setHqVisible(true)
  }

  // Free the fast GLB only after its mesh has unmounted (HQ already showing).
  useEffect(() => {
    if (!hqVisible) return
    let frames = 0
    let raf = 0
    let cancelled = false
    const tick = () => {
      if (cancelled) return
      frames += 1
      if (frames < 3) {
        raf = requestAnimationFrame(tick)
        return
      }
      useGLTF.clear(BUD_FAST_URL)
    }
    raf = requestAnimationFrame(tick)
    return () => {
      cancelled = true
      cancelAnimationFrame(raf)
    }
  }, [hqVisible])

  const fallback = (
    <ProceduralBud autoRotate={autoRotate} rotationSpeed={rotationSpeed} />
  )

  return (
    <>
      {/* Keep fast mesh mounted until HQ is visible — same-commit handoff */}
      {!hqVisible && (
        <ModelErrorBoundary resetKey={BUD_FAST_URL} fallback={fallback}>
          <Suspense fallback={fallback}>
            <ExternalBud
              modelUrl={BUD_FAST_URL}
              autoRotate={autoRotate}
              rotationSpeed={rotationSpeed}
            />
          </Suspense>
        </ModelErrorBoundary>
      )}

      {hqUrl && (
        <ModelErrorBoundary resetKey={hqUrl} fallback={hqVisible ? fallback : null}>
          <Suspense fallback={null}>
            <ExternalBud
              modelUrl={hqUrl}
              autoRotate={autoRotate}
              rotationSpeed={rotationSpeed}
              visible={hqVisible}
              onReady={handleHqPainted}
            />
          </Suspense>
        </ModelErrorBoundary>
      )}

      {!hqUrl && (
        <QuietLoadBoundary>
          <Suspense fallback={null}>
            <HqBudLoader hqModelUrl={hqModelUrl} onReady={handleHqCached} />
          </Suspense>
        </QuietLoadBoundary>
      )}
    </>
  )
}
