import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion'
import { scrollToY } from '../../lib/smoothScroll'
import { subscribeScrollScene } from '../scene/scrollProgress'
import { MICRO_PLATES, type MicroPlateId } from './microPlates'
import { computeLoupePortal } from './loupePortal'
import './MicroscopicOpticalStage.css'

function scrollCraftToPlate(index: number) {
  const craft = document.querySelector<HTMLElement>('#craft')
  if (!craft) return

  const range = Math.max(1, craft.offsetHeight - window.innerHeight)
  const craftTop =
    craft.getBoundingClientRect().top + (window.scrollY || window.pageYOffset || 0)
  const progress = MICRO_PLATES[index].scrollTarget
  scrollToY(craftTop + progress * range, 1.05)
}

export function MicroscopicOpticalStage() {
  const reducedMotion = usePrefersReducedMotion()
  const lockedIdRef = useRef<MicroPlateId | null>(null)
  const [portalP, setPortalP] = useState(0)
  const [viewport, setViewport] = useState(() => ({
    width: typeof window !== 'undefined' ? window.innerWidth : 1280,
    height: typeof window !== 'undefined' ? window.innerHeight : 800,
  }))
  const [activeIndex, setActiveIndex] = useState(0)
  const [weights, setWeights] = useState<[number, number, number]>([1, 0, 0])
  const [zooms, setZooms] = useState<[number, number, number]>([1.08, 1, 1])

  useEffect(() => {
    const onResize = () => {
      setViewport({ width: window.innerWidth, height: window.innerHeight })
    }
    onResize()
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  useEffect(() => {
    return subscribeScrollScene((state) => {
      setPortalP(state.craftPortal)
      const next = computeLoupePortal(
        state.craftPortal,
        { width: window.innerWidth, height: window.innerHeight },
        reducedMotion,
      )

      const locked = lockedIdRef.current
      if (locked) {
        const expected = MICRO_PLATES.findIndex((p) => p.id === locked)
        if (expected === next.plateIndex) {
          lockedIdRef.current = null
        } else {
          // Keep portal geometry scrubbing; hold chip selection until scroll catches up.
          return
        }
      }

      setActiveIndex(next.plateIndex)
      setWeights(next.weights)
      setZooms(next.zooms)
    })
  }, [reducedMotion])

  const handleSelect = (index: number) => {
    const plate = MICRO_PLATES[index]
    lockedIdRef.current = plate.id
    setActiveIndex(index)
    const next: [number, number, number] = [0, 0, 0]
    next[index] = 1
    setWeights(next)
    setZooms([1, 1, 1].map((_, i) => (i === index ? 1 : 1.04)) as [number, number, number])
    scrollCraftToPlate(index)
  }

  const loupe = computeLoupePortal(portalP, viewport, reducedMotion)
  const activePlate = MICRO_PLATES[activeIndex]
  const visible = loupe.radius > 1 || loupe.hudOpacity > 0.05
  const clip = `circle(${Math.max(0, loupe.radius)}px at ${loupe.cx}px ${loupe.cy}px)`

  return (
    <div
      className={`micro-stage${reducedMotion ? ' micro-stage--reduced' : ''}${
        visible ? ' is-active' : ''
      }`}
      data-testid="microscopic-stage"
      data-portal={portalP.toFixed(3)}
      data-phase={loupe.phase}
      data-active-plate={activePlate.id}
      data-optical={loupe.vignette.toFixed(3)}
      style={
        {
          '--loupe-opacity': loupe.loupeOpacity,
          '--hud-opacity': loupe.hudOpacity,
          '--plate-scale': loupe.plateScale,
          '--vignette-opacity': loupe.vignette,
        } as CSSProperties
      }
      aria-hidden={!visible}
    >
      {/* Circular portal — transparent outside so the 3D bud stays visible */}
      <div
        className="micro-stage__portal"
        data-testid="micro-loupe-portal"
        style={{ clipPath: clip, WebkitClipPath: clip }}
      >
        <div
          className="micro-stage__plates"
          data-testid="micro-plates"
          style={{ transform: `scale(${loupe.plateScale})` }}
        >
          {MICRO_PLATES.map((plate, index) => {
            const weight = weights[index]
            return (
              <div
                key={plate.id}
                className="micro-stage__plate"
                data-testid={`micro-plate-${plate.id}`}
                data-weight={weight.toFixed(3)}
                style={
                  {
                    opacity: weight,
                    '--plate-zoom': zooms[index],
                  } as CSSProperties
                }
              >
                <img
                  src={plate.src}
                  alt=""
                  draggable={false}
                  decoding="async"
                  loading="eager"
                  fetchPriority={index === 0 ? 'high' : 'auto'}
                  className="micro-stage__image"
                />
              </div>
            )
          })}
        </div>
        <div className="micro-stage__vignette" aria-hidden="true" />
        <div className="micro-stage__scrim" aria-hidden="true" />
      </div>

      {/* Brushed champagne-gold botanist's loupe bezel */}
      <div
        className="micro-stage__loupe"
        data-testid="micro-loupe-ring"
        aria-hidden="true"
        style={{
          width: Math.max(0, loupe.radius * 2),
          height: Math.max(0, loupe.radius * 2),
          left: loupe.cx,
          top: loupe.cy,
          opacity: loupe.loupeOpacity,
        }}
      >
        <span className="micro-stage__loupe-rim" />
        <span className="micro-stage__loupe-glass" />
        <span className="micro-stage__loupe-ticks" />
      </div>

      <div className="micro-stage__hud" style={{ opacity: loupe.hudOpacity }}>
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
            aria-valuenow={Math.round(
              Math.min(1, Math.max(0, (portalP - 0.38) / 0.44)) * 100,
            )}
            aria-label="Optical magnification progress"
            data-testid="micro-progress"
          >
            <span
              className="micro-stage__progress-fill"
              style={{
                transform: `scaleX(${Math.min(1, Math.max(0, (portalP - 0.38) / 0.44))})`,
              }}
            />
          </div>
        </div>
      </div>
    </div>
  )
}
