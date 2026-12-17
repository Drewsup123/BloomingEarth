import {
  Component,
  Suspense,
  useLayoutEffect,
  useMemo,
  useRef,
  type ErrorInfo,
  type ReactNode,
} from 'react'
import { useGLTF } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { BUD_BASE_ROTATION, BUD_BASE_SCALE, DRACO_DECODER_PATH } from './modelConfig'
import { ProceduralBud } from './ProceduralBud'

useGLTF.setDecoderPath(DRACO_DECODER_PATH)

type BudModelProps = {
  modelUrl: string
  autoRotate?: boolean
  rotationSpeed?: number
}

function tuneMaterials(root: THREE.Object3D) {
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
      // Photogrammetry albedo is rich; lift env response slightly for frost sparkle
      // without tipping into plastic specular.
      mat.roughness = Math.min(0.95, Math.max(0.62, (mat.roughness || 1) * 0.92))
      mat.envMapIntensity = 0.65
      mat.needsUpdate = true
    })
  })
}

function ExternalBud({
  modelUrl,
  autoRotate = false,
  rotationSpeed = 0.12,
}: BudModelProps) {
  const group = useRef<THREE.Group>(null)
  // Pass Draco path string so decoding uses local `/draco/` (not the Google CDN).
  const { scene } = useGLTF(modelUrl, DRACO_DECODER_PATH, false)
  const cloned = useMemo(() => scene.clone(true), [scene])

  useLayoutEffect(() => {
    tuneMaterials(cloned)
  }, [cloned])

  useFrame((_, delta) => {
    if (!autoRotate || !group.current) return
    group.current.rotation.y += delta * rotationSpeed
  })

  return (
    <group ref={group} scale={BUD_BASE_SCALE} rotation={BUD_BASE_ROTATION} dispose={null}>
      <primitive object={cloned} />
    </group>
  )
}

type BoundaryProps = {
  fallback: ReactNode
  children: ReactNode
  resetKey: string
}

type BoundaryState = { hasError: boolean }

/** Falls back to the procedural bud if the GLB fails to load/decode. */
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

export function BudModel(props: BudModelProps) {
  const fallback = (
    <ProceduralBud autoRotate={props.autoRotate} rotationSpeed={props.rotationSpeed} />
  )

  return (
    <ModelErrorBoundary resetKey={props.modelUrl} fallback={fallback}>
      <Suspense fallback={fallback}>
        <ExternalBud {...props} />
      </Suspense>
    </ModelErrorBoundary>
  )
}

