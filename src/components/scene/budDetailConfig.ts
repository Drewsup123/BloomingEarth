/** Procedural GPU detail layers — zero network bytes, tiered for device class. */

export const STEM_Y_CUTOFF = -1.35

/** Deterministic seed so hairs/trichomes match across loads. */
export const DETAIL_SEED = 0xbea7d001

/** Sparse natural accents — green/purple calyxes must dominate hero. */
export const PISTIL_COUNTS = {
  mobile: 580,
  desktop: 1020,
} as const

/** Dense fine frost — shimmer up close, subtle sheen at hero distance. */
export const TRICHOME_COUNTS = {
  mobile: 5200,
  desktop: 10500,
} as const

/** Muted cured-pistil amber / copper / ginger (no bright tomato red). */
export const PISTIL_COLORS = [
  '#9e5624',
  '#b36a30',
  '#7f4118',
  '#c27b3a',
  '#6b3514',
] as const

/** Pale crystal-sage / champagne-amber (darkened at instance time so only rims sparkle). */
export const TRICHOME_COLORS = [
  '#d4e0cc',
  '#e2e8d8',
  '#eadfc4',
  '#d8be88',
] as const
