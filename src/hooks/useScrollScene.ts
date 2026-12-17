import { useEffect } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { setScrollSceneState } from '../components/scene/scrollProgress'
import { usePrefersReducedMotion } from './usePrefersReducedMotion'

gsap.registerPlugin(ScrollTrigger)

/**
 * Maps scroll through Hero → Story → Craft into a 0–1 progress value
 * consumed by the fixed R3F scene, plus craft optical / magnify channels
 * for the microscopic stage handoff.
 */
export function useScrollScene(): void {
  const reducedMotion = usePrefersReducedMotion()

  useEffect(() => {
    if (reducedMotion) {
      setScrollSceneState({
        progress: 0.2,
        section: 'hero',
        craftOptical: 0,
        craftMagnify: 0,
      })
      return
    }

    const story = document.querySelector('#story')
    const craft = document.querySelector('#craft')
    const strains = document.querySelector('#strains')
    if (!story || !craft || !strains) return

    const ctx = gsap.context(() => {
      // 3D bud framing: Hero → Story → dive as Craft pins.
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

      // Optical dive in: 3D softens / micro blooms as Craft approaches pin.
      ScrollTrigger.create({
        trigger: craft,
        start: 'top 85%',
        end: 'top top',
        scrub: true,
        onUpdate: (self) => {
          if (self.progress > 0.35) {
            setScrollSceneState({
              craftOptical: self.progress,
              section: 'craft',
            })
          } else {
            setScrollSceneState({ craftOptical: self.progress })
          }
        },
      })

      // Magnification scrub while the sticky viewport is pinned.
      ScrollTrigger.create({
        trigger: craft,
        start: 'top top',
        end: 'bottom bottom',
        scrub: true,
        onUpdate: (self) => {
          setScrollSceneState({
            craftOptical: 1,
            craftMagnify: self.progress,
            section: 'craft',
          })
        },
      })

      // Optical pull-back as Craft leaves toward Strains.
      ScrollTrigger.create({
        trigger: craft,
        start: 'bottom bottom',
        end: 'bottom top',
        scrub: true,
        onUpdate: (self) => {
          setScrollSceneState({
            craftOptical: 1 - self.progress,
            craftMagnify: 1,
          })
        },
      })

      ScrollTrigger.create({
        trigger: strains,
        start: 'top center',
        onEnter: () =>
          setScrollSceneState({
            section: 'rest',
            craftOptical: 0,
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
