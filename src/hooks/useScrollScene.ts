import { useEffect } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { setScrollSceneState } from '../components/scene/scrollProgress'
import { usePrefersReducedMotion } from './usePrefersReducedMotion'

gsap.registerPlugin(ScrollTrigger)

/**
 * Maps scroll through Hero → Story → Craft into a 0–1 progress value
 * consumed by the fixed R3F scene.
 */
export function useScrollScene(): void {
  const reducedMotion = usePrefersReducedMotion()

  useEffect(() => {
    if (reducedMotion) {
      setScrollSceneState({ progress: 0.2, section: 'hero' })
      return
    }

    const story = document.querySelector('#story')
    const craft = document.querySelector('#craft')
    const strains = document.querySelector('#strains')
    if (!story || !craft || !strains) return

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: story,
        start: 'top bottom',
        endTrigger: craft,
        end: 'bottom center',
        scrub: true,
        onUpdate: (self) => {
          const p = self.progress
          const section =
            p < 0.08 ? 'hero' : p < 0.45 ? 'story' : p < 0.85 ? 'craft' : 'rest'
          setScrollSceneState({ progress: p, section })
        },
      })

      ScrollTrigger.create({
        trigger: strains,
        start: 'top center',
        onEnter: () => setScrollSceneState({ section: 'rest' }),
        onLeaveBack: () => setScrollSceneState({ section: 'craft' }),
      })
    })

    ScrollTrigger.refresh()

    return () => {
      ctx.revert()
    }
  }, [reducedMotion])
}
