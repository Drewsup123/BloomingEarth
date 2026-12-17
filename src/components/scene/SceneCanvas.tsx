import { lazy, Suspense, useEffect, useState } from 'react'
import { useMediaQuery } from '../../hooks/useMediaQuery'
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion'
import { useWebGLSupport } from '../../hooks/useWebGLSupport'
import { withBase } from '../../lib/withBase'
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

export function SceneCanvas({ eager = true }: SceneCanvasProps) {
  const webgl = useWebGLSupport()
  const reducedMotion = usePrefersReducedMotion()
  const isNarrow = useMediaQuery('(max-width: 768px)')
  const isCoarse = useMediaQuery('(pointer: coarse)')
  const isMobile = isNarrow || isCoarse
  const [shouldMount, setShouldMount] = useState(eager)
  const [dimmed, setDimmed] = useState(false)
  const useFallback = !webgl || reducedMotion

  useEffect(() => {
    // Dynamic import keeps three/drei out of the initial JS bundle while still
    // warming fast + HQ GLB and local Draco caches behind the age gate.
    void import('./preloadBudModels').then((mod) => mod.preloadBudModels(isMobile))
  }, [isMobile])

  useEffect(() => {
    if (eager || shouldMount) return
    const timer = window.setTimeout(() => setShouldMount(true), 400)
    return () => window.clearTimeout(timer)
  }, [eager, shouldMount])

  useEffect(() => {
    return subscribeScrollScene((state) => {
      setDimmed(state.section === 'rest')
    })
  }, [])

  const dimClass = dimmed ? 'is-dimmed' : ''

  if (useFallback) {
    return (
      <div
        className={`scene-canvas scene-canvas--fallback ${dimClass}`}
        aria-hidden="true"
      >
        <img
          src={HERO_POSTER_URL}
          alt=""
          className="scene-canvas__poster"
        />
        <div className="scene-canvas__vignette" />
      </div>
    )
  }

  if (!shouldMount) {
    return <div className="scene-canvas scene-canvas--placeholder" aria-hidden="true" />
  }

  return (
    <div className={`scene-canvas ${dimClass}`} aria-hidden="true">
      <Suspense
        fallback={
          <img
            src={HERO_POSTER_URL}
            alt=""
            className="scene-canvas__poster scene-canvas__poster--loading"
          />
        }
      >
        <LiveCanvas
          isMobile={isMobile}
          reducedEffects={isMobile}
          dprCap={2}
        />
      </Suspense>
    </div>
  )
}
