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
import { BudDetailLayers } from './BudDetailLayers'
import {
  disposeUpgradedBudMaterials,
  upgradeBudMaterials,
} from './budMaterialUpgrade'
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
  /** Mobile / reduced GPU tier for detail instance counts. */
  reducedEffects?: boolean
}

function ExternalBud({
  modelUrl,
  autoRotate = false,
  rotationSpeed = 0.12,
  reducedEffects = false,
}: {
  modelUrl: string
  autoRotate?: boolean
  rotationSpeed?: number
  reducedEffects?: boolean
}) {
  const group = useRef<THREE.Group>(null)
  const { gl } = useThree()
  // Pass Draco path string so decoding uses local `/draco/` (not the Google CDN).
  const { scene } = useGLTF(modelUrl, DRACO_DECODER_PATH, false)
  const cloned = useMemo(() => scene.clone(true), [scene])

  useLayoutEffect(() => {
    const maxAnisotropy = Math.min(gl.capabilities.getMaxAnisotropy(), 8)
    upgradeBudMaterials(cloned, maxAnisotropy)
    return () => disposeUpgradedBudMaterials(cloned)
  }, [cloned, gl])

  useFrame((_, delta) => {
    if (!autoRotate || !group.current) return
    group.current.rotation.y += delta * rotationSpeed
  })

  return (
    <group ref={group} scale={BUD_BASE_SCALE} rotation={BUD_BASE_ROTATION} dispose={null}>
      <primitive object={cloned} />
      <BudDetailLayers budRoot={cloned} reducedEffects={reducedEffects} />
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
  reducedEffects = false,
}: BudModelProps) {
  const [activeUrl, setActiveUrl] = useState(BUD_FAST_URL)
  const hqReadyRef = useRef(false)

  const handleHqReady = (url: string) => {
    if (hqReadyRef.current) return
    hqReadyRef.current = true
    setActiveUrl(url)
  }

  // Free the fast GLB once HQ is mounted (identical bbox → no jump).
  useEffect(() => {
    if (activeUrl === BUD_FAST_URL) return
    useGLTF.clear(BUD_FAST_URL)
  }, [activeUrl])

  const fallback = (
    <ProceduralBud autoRotate={autoRotate} rotationSpeed={rotationSpeed} />
  )

  return (
    <>
      <ModelErrorBoundary resetKey={activeUrl} fallback={fallback}>
        <Suspense fallback={fallback}>
          <ExternalBud
            modelUrl={activeUrl}
            autoRotate={autoRotate}
            rotationSpeed={rotationSpeed}
            reducedEffects={reducedEffects}
          />
        </Suspense>
      </ModelErrorBoundary>
      {activeUrl === BUD_FAST_URL && (
        <QuietLoadBoundary>
          <Suspense fallback={null}>
            <HqBudLoader hqModelUrl={hqModelUrl} onReady={handleHqReady} />
          </Suspense>
        </QuietLoadBoundary>
      )}
    </>
  )
}
