import { withBase } from '../../lib/withBase'

export type MicroPlateId = '40x' | '80x' | '120x'

export type MicroPlate = {
  id: MicroPlateId
  label: string
  title: string
  caption: string
  src: string
  /** Normalized scroll position (0–1) within the craft magnify range. */
  scrollTarget: number
}

export const MICRO_PLATES: readonly MicroPlate[] = [
  {
    id: '40x',
    label: '40×',
    title: 'Trichome Canopy',
    caption: 'Dense frosty bracts and amber pistils under macro studio light.',
    src: withBase('/images/micro/micro-40x.webp'),
    // Keep a hair inside the pinned range so the sticky HUD never unpins.
    scrollTarget: 0.04,
  },
  {
    id: '80x',
    label: '80×',
    title: 'Pistil & Resin Core',
    caption: 'Curled copper stigmas woven through glistening crystal stalks.',
    src: withBase('/images/micro/micro-80x.webp'),
    scrollTarget: 0.5,
  },
  {
    id: '120x',
    label: '120×',
    title: 'Golden Resin Glands',
    caption: 'Translucent glass stalks cradling honey-amber terpene droplets.',
    src: withBase('/images/micro/micro-120x.webp'),
    scrollTarget: 0.96,
  },
] as const

export function plateIndexFromMagnify(progress: number): number {
  if (progress < 0.33) return 0
  if (progress < 0.66) return 1
  return 2
}

/** Soft weights for crossfading three plates from a 0–1 magnify progress. */
export function plateWeightsFromMagnify(progress: number): [number, number, number] {
  const p = Math.min(1, Math.max(0, progress))
  const centers = [0.04, 0.5, 0.96]
  const weights = centers.map((center) => {
    const d = Math.abs(p - center)
    // Narrower falloff keeps settled stages sharp; midpoints still crossfade.
    return Math.max(0, 1 - d / 0.4)
  }) as [number, number, number]
  const sum = weights[0] + weights[1] + weights[2] || 1
  return [weights[0] / sum, weights[1] / sum, weights[2] / sum]
}
