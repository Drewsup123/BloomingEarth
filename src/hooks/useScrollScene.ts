import { useEffect } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { setScrollSceneState } from '../components/scene/scrollProgress'
import { framingSectionFromProgress } from './framingSection'
import { usePrefersReducedMotion } from './usePrefersReducedMotion'

gsap.registerPlugin(ScrollTrigger)

// Mobile URL-bar show/hide must not reflow pin math mid-scroll (flash/jump).
ScrollTrigger.config({ ignoreMobileResize: true })

/**
 * Maps scroll through Hero → Story → Craft into a 0–1 progress value
 * consumed by the fixed R3F scene, plus a single craftPortal scrub
 * for the loupe portal (glide → expand → magnify → contract).
 */
export function useScrollScene(): void {
  const reducedMotion = usePrefersReducedMotion()

  useEffect(() => {
    if (reducedMotion) {
      setScrollSceneState({
        progress: 0.2,
        section: 'hero',
        craftPortal: 0,
      })
      return
    }

    const story = document.querySelector('#story')
    const craft = document.querySelector('#craft')
    const strains = document.querySelector('#strains')
    if (!story || !craft || !strains) return

    const ctx = gsap.context(() => {
      // 3D bud framing: Hero → Story → approach Craft pin.
      // Keep section in hero|story|craft only — never `rest` here, or the
      // fixed canvas dims before the loupe exists (blank gap).
      ScrollTrigger.create({
        trigger: story,
        start: 'top bottom',
        endTrigger: craft,
        end: 'top top',
        scrub: true,
        onUpdate: (self) => {
          const p = self.progress
          setScrollSceneState({
            progress: p,
            section: framingSectionFromProgress(p),
          })
        },
      })

      // Single continuous portal scrub across the sticky craft track.
      ScrollTrigger.create({
        trigger: craft,
        start: 'top top',
        end: 'bottom bottom',
        scrub: true,
        onUpdate: (self) => {
          setScrollSceneState({
            craftPortal: self.progress,
            section: 'craft',
          })
        },
        onLeave: () => {
          setScrollSceneState({ craftPortal: 1 })
        },
        onLeaveBack: () => {
          setScrollSceneState({ craftPortal: 0 })
        },
      })

      // Only Strains+ dims the 3D canvas — after the loupe has contracted
      // and the bud is already framed behind it.
      ScrollTrigger.create({
        trigger: strains,
        start: 'top center',
        onEnter: () =>
          setScrollSceneState({
            section: 'rest',
            craftPortal: 1,
          }),
        onLeaveBack: () => setScrollSceneState({ section: 'craft' }),
      })
    })

    ScrollTrigger.refresh()

    // Debounced refresh for desktop resize / orientation change only.
    // ignoreMobileResize already suppresses URL-bar viewport thrash.
    let refreshTimer = 0
    const scheduleRefresh = () => {
      window.clearTimeout(refreshTimer)
      refreshTimer = window.setTimeout(() => ScrollTrigger.refresh(), 180)
    }
    window.addEventListener('orientationchange', scheduleRefresh)
    window.addEventListener('resize', scheduleRefresh)

    return () => {
      window.clearTimeout(refreshTimer)
      window.removeEventListener('orientationchange', scheduleRefresh)
      window.removeEventListener('resize', scheduleRefresh)
      ctx.revert()
    }
  }, [reducedMotion])
}
