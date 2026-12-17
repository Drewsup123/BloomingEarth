/** Procedural GPU detail layers — zero network bytes, tiered for device class. */

export const STEM_Y_CUTOFF = -1.35

/** Deterministic seed so hairs/trichomes match across loads. */
export const DETAIL_SEED = 0xbea7d001

export const PISTIL_COUNTS = {
  mobile: 1200,
  desktop: 2400,
} as const

export const TRICHOME_COUNTS = {
  mobile: 4200,
  desktop: 9500,
} as const

/** Warm amber → copper pistil palette (sRGB hex) — avoid pure fire-engine red. */
export const PISTIL_COLORS = [
  '#d97228',
  '#e08a38',
  '#c47830',
  '#b54516',
  '#e0a04a',
  '#a85020',
] as const

/** Frosty ivory / icy-green / champagne trichome heads. */
export const TRICHOME_COLORS = [
  '#f4f6ee',
  '#eef5e4',
  '#faf5e4',
  '#f0ddb0',
  '#e8f0dc',
  '#f5e6c8',
] as const
