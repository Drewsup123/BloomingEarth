import { useEffect } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { setScrollSceneState } from '../components/scene/scrollProgress'
import { usePrefersReducedMotion } from './usePrefersReducedMotion'

gsap.registerPlugin(ScrollTrigger)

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
      ScrollTrigger.create({
        trigger: story,
        start: 'top bottom',
        endTrigger: craft,
        end: 'top top',
        scrub: true,
        onUpdate: (self) => {
          const p = self.progress
          const section =
            p < 0.08 ? 'hero' : p < 0.55 ? 'story' : p < 0.95 ? 'craft' : 'rest'
          setScrollSceneState({ progress: p, section })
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

    return () => {
      ctx.revert()
    }
  }, [reducedMotion])
}
