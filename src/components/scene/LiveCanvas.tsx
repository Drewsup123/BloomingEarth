import { Canvas } from '@react-three/fiber'
import { BudScene } from './BudScene'
import { resolveBudModelUrl } from './modelConfig'

type LiveCanvasProps = {
  reducedEffects?: boolean
  dprCap?: number
  isMobile?: boolean
}

export function LiveCanvas({
  reducedEffects = false,
  dprCap = 1.75,
  isMobile = false,
}: LiveCanvasProps) {
  const modelUrl = resolveBudModelUrl(isMobile)

  return (
    <Canvas
      className="scene-canvas__webgl"
      dpr={[1, dprCap]}
      gl={{
        antialias: !reducedEffects,
        alpha: true,
        powerPreference: reducedEffects ? 'low-power' : 'high-performance',
      }}
      camera={{ position: [0.2, 0.35, 4.2], fov: 40, near: 0.1, far: 50 }}
      style={{ width: '100%', height: '100%' }}
    >
      <BudScene modelUrl={modelUrl} reducedEffects={reducedEffects} />
    </Canvas>
  )
}
