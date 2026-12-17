import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react'
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion'
import { scrollToY } from '../../lib/smoothScroll'
import { subscribeScrollScene } from '../scene/scrollProgress'
import {
  MICRO_PLATES,
  plateIndexFromMagnify,
  plateWeightsFromMagnify,
  type MicroPlateId,
} from './microPlates'
import './MicroscopicOpticalStage.css'

type PointerTarget = { x: number; y: number }

function clamp01(n: number) {
  return Math.min(1, Math.max(0, n))
}

function scrollCraftToPlate(index: number) {
  const craft = document.querySelector<HTMLElement>('#craft')
  if (!craft) return

  const range = Math.max(1, craft.offsetHeight - window.innerHeight)
  // Prefer layout offset so chip jumps stay stable while sticky is pinned.
  const craftTop =
    craft.getBoundingClientRect().top + (window.scrollY || window.pageYOffset || 0)
  const progress = MICRO_PLATES[index].scrollTarget
  // Nudge past the pin threshold so the sticky HUD never sits half-offscreen.
  const pinnedProgress = Math.min(0.985, Math.max(0.03, progress))
  scrollToY(craftTop + pinnedProgress * range, 1.05)
}

export function MicroscopicOpticalStage() {
  const reducedMotion = usePrefersReducedMotion()
  const rootRef = useRef<HTMLDivElement>(null)
  const pointerRef = useRef<PointerTarget>({ x: 0, y: 0 })
  const dampedRef = useRef<PointerTarget>({ x: 0, y: 0 })
  const rafRef = useRef<number | null>(null)
  const lockedIdRef = useRef<MicroPlateId | null>(null)

  const [optical, setOptical] = useState(0)
  const [magnify, setMagnify] = useState(0)
  const [activeIndex, setActiveIndex] = useState(0)
  const [weights, setWeights] = useState<[number, number, number]>([1, 0, 0])

  useEffect(() => {
    return subscribeScrollScene((state) => {
      setOptical(state.craftOptical)
      setMagnify(state.craftMagnify)

      const scrollIndex = plateIndexFromMagnify(state.craftMagnify)
      const locked = lockedIdRef.current
      if (locked) {
        const expected = MICRO_PLATES.findIndex((p) => p.id === locked)
        if (expected === scrollIndex) {
          lockedIdRef.current = null
        } else {
          return
        }
      }

      setActiveIndex(scrollIndex)
      setWeights(plateWeightsFromMagnify(state.craftMagnify))
    })
  }, [])

  useEffect(() => {
    if (reducedMotion) return

    const tick = () => {
      const damp = 0.08
      dampedRef.current.x += (pointerRef.current.x - dampedRef.current.x) * damp
      dampedRef.current.y += (pointerRef.current.y - dampedRef.current.y) * damp
      const el = rootRef.current
      if (el) {
        el.style.setProperty('--parallax-x', dampedRef.current.x.toFixed(3))
        el.style.setProperty('--parallax-y', dampedRef.current.y.toFixed(3))
      }
      rafRef.current = requestAnimationFrame(tick)
    }
    rafRef.current = requestAnimationFrame(tick)
    return () => {
      if (rafRef.current != null) cancelAnimationFrame(rafRef.current)
    }
  }, [reducedMotion])

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (reducedMotion) return
    const rect = event.currentTarget.getBoundingClientRect()
    const nx = ((event.clientX - rect.left) / rect.width) * 2 - 1
    const ny = ((event.clientY - rect.top) / rect.height) * 2 - 1
    pointerRef.current = {
      x: Math.max(-1, Math.min(1, nx)) * 0.55,
      y: Math.max(-1, Math.min(1, ny)) * 0.4,
    }
  }

  const onPointerLeave = () => {
    pointerRef.current = { x: 0, y: 0 }
  }

  const handleSelect = (index: number) => {
    const plate = MICRO_PLATES[index]
    lockedIdRef.current = plate.id
    setActiveIndex(index)
    const next: [number, number, number] = [0, 0, 0]
    next[index] = 1
    setWeights(next)
    scrollCraftToPlate(index)
  }

  const bloom = clamp01(optical)
  const stageBlur = reducedMotion ? 0 : (1 - bloom) * 14
  const stageScale = reducedMotion ? 1 : 1.14 - bloom * 0.12
  const activePlate = MICRO_PLATES[activeIndex]
  const interactive = bloom > 0.08

  return (
    <div
      ref={rootRef}
      className={`micro-stage${reducedMotion ? ' micro-stage--reduced' : ''}${
        interactive ? ' is-interactive' : ''
      }`}
      data-testid="microscopic-stage"
      data-optical={bloom.toFixed(3)}
      data-active-plate={activePlate.id}
      style={
        {
          '--micro-opacity': bloom,
          '--optical-progress': magnify,
        } as CSSProperties
      }
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
      aria-hidden={!interactive}
    >
      <div
        className="micro-stage__optics"
        style={
          {
            '--micro-blur': `${stageBlur}px`,
            '--micro-scale': stageScale,
          } as CSSProperties
        }
      >
      <div className="micro-stage__plates" data-testid="micro-plates">
        {MICRO_PLATES.map((plate, index) => {
          const weight = weights[index]
          const isLead = weight === Math.max(...weights)
          // Solo ownership softens only mid-crossfade; settled lead stays razor-sharp.
          const solo = Math.max(0, Math.min(1, (weight - 0.62) / 0.38))
          const zoom = reducedMotion
            ? 1.02
            : isLead
              ? 0.99 + solo * 0.03
              : 1.02 + (1 - weight) * 0.14
          const blur = reducedMotion ? 0 : isLead ? (1 - solo) * 3.5 : 3 + (1 - weight) * 7
          return (
            <div
              key={plate.id}
              className={`micro-stage__plate${isLead ? ' is-lead' : ''}`}
              data-testid={`micro-plate-${plate.id}`}
              data-weight={weight.toFixed(3)}
              style={
                {
                  opacity: weight,
                  '--plate-zoom': zoom,
                  '--plate-blur': `${blur}px`,
                } as CSSProperties
              }
            >
              <img
                src={plate.src}
                alt=""
                draggable={false}
                decoding="async"
                className="micro-stage__image"
              />
            </div>
          )
        })}
      </div>

      <div className="micro-stage__vignette" aria-hidden="true" />
      <div className="micro-stage__speculum" aria-hidden="true" />
      <div
        className={`micro-stage__reticle${bloom > 0.55 ? ' is-pulse' : ''}`}
        aria-hidden="true"
      />
      </div>
      <div className="micro-stage__scrim" aria-hidden="true" />

      <div className="micro-stage__hud">
        <div className="micro-stage__copy">
          <p className="section__eyebrow">The Craft</p>
          <h2 id="craft-title" className="section__title micro-stage__title">
            A closer look at living detail
          </h2>
          <div className="micro-stage__caption" data-testid="micro-caption">
            <p className="micro-stage__mag-label">{activePlate.label}</p>
            <p className="micro-stage__mag-title">{activePlate.title}</p>
            <p className="micro-stage__mag-body">{activePlate.caption}</p>
          </div>
        </div>

        <div
          className="micro-stage__controls"
          role="group"
          aria-label="Magnification"
          data-testid="micro-magnification-switcher"
        >
          <div className="micro-stage__switcher">
            {MICRO_PLATES.map((plate, index) => {
              const selected = index === activeIndex
              return (
                <button
                  key={plate.id}
                  type="button"
                  className={`micro-stage__chip${selected ? ' is-active' : ''}`}
                  aria-pressed={selected}
                  aria-label={`${plate.label} ${plate.title}`}
                  data-testid={`micro-chip-${plate.id}`}
                  onClick={() => handleSelect(index)}
                >
                  {plate.label}
                </button>
              )
            })}
            <span
              className="micro-stage__chip-indicator"
              aria-hidden="true"
              style={{ transform: `translateX(${activeIndex * 100}%)` }}
            />
          </div>
          <div
            className="micro-stage__progress"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(magnify * 100)}
            aria-label="Optical magnification progress"
            data-testid="micro-progress"
          >
            <span
              className="micro-stage__progress-fill"
              style={{ transform: `scaleX(${clamp01(magnify)})` }}
            />
          </div>
        </div>
      </div>
    </div>
  )
}
