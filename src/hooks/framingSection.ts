import type { ScrollSceneState } from '../components/scene/scrollProgress'

/**
 * Map Hero→Story→Craft approach progress onto a section label.
 * Never returns `rest` — that is reserved for Strains+ so the fixed 3D bud
 * stays visible through the entire Craft pin (including loupe idle / glide).
 */
export function framingSectionFromProgress(p: number): ScrollSceneState['section'] {
  if (p < 0.08) return 'hero'
  if (p < 0.55) return 'story'
  return 'craft'
}
