import { Canvas } from '@react-three/fiber'
import { BudScene } from './BudScene'

type LiveCanvasProps = {
  reducedEffects?: boolean
  dprCap?: number
}

export function LiveCanvas({ reducedEffects = false, dprCap = 1.75 }: LiveCanvasProps) {
  return (
    <Canvas
      className="scene-canvas__webgl"
      dpr={[1, dprCap]}
      gl={{
        antialias: !reducedEffects,
        alpha: true,
        powerPreference: reducedEffects ? 'low-power' : 'high-performance',
      }}
      camera={{ position: [0.15, 0.2, 3.4], fov: 42, near: 0.1, far: 40 }}
      style={{ width: '100%', height: '100%' }}
    >
      <BudScene reducedEffects={reducedEffects} />
    </Canvas>
  )
}
