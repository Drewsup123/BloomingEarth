import { lazy, Suspense, useEffect, useState, type CSSProperties } from 'react'
import { useMediaQuery } from '../../hooks/useMediaQuery'
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion'
import { useWebGLSupport } from '../../hooks/useWebGLSupport'
import { withBase } from '../../lib/withBase'
import { preloadMicroPlates } from '../craft/preloadMicroPlates'
import { subscribeScrollScene } from './scrollProgress'
import './SceneCanvas.css'

const HERO_POSTER_URL = withBase('/images/hero-poster.jpg')

const LiveCanvas = lazy(() =>
  import('./LiveCanvas').then((mod) => ({ default: mod.LiveCanvas })),
)

type SceneCanvasProps = {
  /** Start loading the 3D bundle even while overlays (e.g. age gate) are visible. */
  eager?: boolean
}

function clamp01(n: number) {
  return Math.min(1, Math.max(0, n))
}

export function SceneCanvas({ eager = true }: SceneCanvasProps) {
  const webgl = useWebGLSupport()
  const reducedMotion = usePrefersReducedMotion()
  const isNarrow = useMediaQuery('(max-width: 768px)')
  const isCoarse = useMediaQuery('(pointer: coarse)')
  const isMobile = isNarrow || isCoarse
  const [shouldMount, setShouldMount] = useState(eager)
  const [dimmed, setDimmed] = useState(false)
  const [optical, setOptical] = useState(0)
  const useFallback = !webgl || reducedMotion

  useEffect(() => {
    // Dynamic import keeps three/drei out of the initial JS bundle while still
    // warming fast + HQ GLB and local Draco caches behind the age gate.
    void import('./preloadBudModels').then((mod) => mod.preloadBudModels(isMobile))
  }, [isMobile])

  useEffect(() => {
    // Tiny WebP plates — warm after mount so Craft feels instantaneous.
    preloadMicroPlates()
  }, [])

  useEffect(() => {
    if (eager || shouldMount) return
    const timer = window.setTimeout(() => setShouldMount(true), 400)
    return () => window.clearTimeout(timer)
  }, [eager, shouldMount])

  useEffect(() => {
    return subscribeScrollScene((state) => {
      setDimmed(state.section === 'rest')
      setOptical(state.craftOptical)
    })
  }, [])

  const bloom = clamp01(optical)
  // 3D softens & scales in as the microscope takes over, then fades cleanly.
  const opticalBlur = reducedMotion ? 0 : bloom * 10
  const opticalScale = 1 + bloom * 0.12
  const opticalOpacity = dimmed ? 0 : 1 - bloom * 0.92
  const dimClass = dimmed ? 'is-dimmed' : ''
  const opticalClass = bloom > 0.02 ? 'is-optical-dive' : ''

  const opticalStyle = {
    '--scene-optical-blur': `${opticalBlur}px`,
    '--scene-optical-scale': opticalScale,
    '--scene-optical-opacity': opticalOpacity,
    '--scene-optical-vignette': bloom,
  } as CSSProperties

  if (useFallback) {
    return (
      <div
        className={`scene-canvas scene-canvas--fallback ${dimClass} ${opticalClass}`}
        style={opticalStyle}
        aria-hidden="true"
      >
        <img src={HERO_POSTER_URL} alt="" className="scene-canvas__poster" />
        <div className="scene-canvas__vignette" />
        <div className="scene-canvas__optical-vignette" />
      </div>
    )
  }

  if (!shouldMount) {
    return <div className="scene-canvas scene-canvas--placeholder" aria-hidden="true" />
  }

  return (
    <div
      className={`scene-canvas ${dimClass} ${opticalClass}`}
      style={opticalStyle}
      aria-hidden="true"
      data-testid="scene-canvas"
      data-optical={bloom.toFixed(3)}
    >
      <Suspense
        fallback={
          <img
            src={HERO_POSTER_URL}
            alt=""
            className="scene-canvas__poster scene-canvas__poster--loading"
          />
        }
      >
        <LiveCanvas isMobile={isMobile} reducedEffects={isMobile} dprCap={2} />
      </Suspense>
      <div className="scene-canvas__optical-vignette" />
    </div>
  )
}
