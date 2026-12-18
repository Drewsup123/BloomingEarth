import { Canvas } from '@react-three/fiber'
import { BudScene } from './BudScene'
import { resolveHqBudModelUrl } from './modelConfig'

type LiveCanvasProps = {
  reducedEffects?: boolean
  dprCap?: number
  isMobile?: boolean
}

export function LiveCanvas({
  reducedEffects = false,
  dprCap = 2,
  isMobile = false,
}: LiveCanvasProps) {
  const hqModelUrl = resolveHqBudModelUrl(isMobile)
  // Match BudScene's first hero frame so mount does not lerp-snap from a
  // mismatched default camera (visible as a 1-frame jump / flash).
  const heroZ = reducedEffects ? 4.6 : 4.35

  return (
    <Canvas
      className="scene-canvas__webgl"
      dpr={[1, dprCap]}
      gl={{
        antialias: !reducedEffects,
        alpha: true,
        powerPreference: reducedEffects ? 'low-power' : 'high-performance',
      }}
      camera={{ position: [0.15, 0.32, heroZ], fov: 40, near: 0.1, far: 50 }}
      style={{ width: '100%', height: '100%' }}
    >
      <BudScene hqModelUrl={hqModelUrl} reducedEffects={reducedEffects} />
    </Canvas>
  )
}
