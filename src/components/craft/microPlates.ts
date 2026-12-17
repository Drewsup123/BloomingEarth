import { withBase } from '../../lib/withBase'
import { PORTAL_SCROLL_TARGETS } from './loupePortal'

export type MicroPlateId = '40x' | '80x' | '120x'

export type MicroPlate = {
  id: MicroPlateId
  label: string
  title: string
  caption: string
  src: string
  /** Normalized scroll position (0–1) within the craft portal scrub. */
  scrollTarget: number
}

export const MICRO_PLATES: readonly MicroPlate[] = [
  {
    id: '40x',
    label: '40×',
    title: 'Trichome Canopy',
    caption: 'Dense frosty bracts and amber pistils under macro studio light.',
    src: withBase('/images/micro/micro-40x.webp'),
    scrollTarget: PORTAL_SCROLL_TARGETS[0],
  },
  {
    id: '80x',
    label: '80×',
    title: 'Pistil & Resin Core',
    caption: 'Curled copper stigmas woven through glistening crystal stalks.',
    src: withBase('/images/micro/micro-80x.webp'),
    scrollTarget: PORTAL_SCROLL_TARGETS[1],
  },
  {
    id: '120x',
    label: '120×',
    title: 'Golden Resin Glands',
    caption: 'Translucent glass stalks cradling honey-amber terpene droplets.',
    src: withBase('/images/micro/micro-120x.webp'),
    scrollTarget: PORTAL_SCROLL_TARGETS[2],
  },
] as const

export { plateIndexFromPortal as plateIndexFromMagnify } from './loupePortal'
export { plateWeightsFromPortal as plateWeightsFromMagnify } from './loupePortal'
