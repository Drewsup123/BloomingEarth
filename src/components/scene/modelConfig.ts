import { withBase } from '../../lib/withBase'

/**
 * Cannabis bud model configuration.
 *
 * Production assets live in `public/models/`:
 * - `bud-desktop.glb` — Draco + WebP, ~213k tris, 2048 maps
 * - `bud-mobile.glb`  — Draco + WebP, ~70k tris, 1024 maps
 *
 * Both require `EXT_texture_webp` + `KHR_draco_mesh_compression`.
 * Draco WASM/JS decoders are vendored at `public/draco/` (copied from three.js).
 * Paths use `withBase` so they resolve under GitHub Pages `/BloomingEarth/`.
 */

/** Local Draco glTF decoder path (no CDN). Trailing slash required. */
export const DRACO_DECODER_PATH = withBase('/draco/')

export const BUD_DESKTOP_URL = withBase('/models/bud-desktop.glb')
export const BUD_MOBILE_URL = withBase('/models/bud-mobile.glb')

/** Prefer mobile GLB below this CSS width (or coarse pointer). */
export const MOBILE_MODEL_MAX_WIDTH = 768

/**
 * Photogrammetry scan bounding box ≈ 2.62 × 3.78 × 2.69 (Y up, stem at bottom).
 * Base scale fits the hero framing; scroll system multiplies on top.
 */
export const BUD_BASE_SCALE = 0.42

/** Initial orientation offset for a flattering hero angle. */
export const BUD_BASE_ROTATION: [number, number, number] = [0.08, -0.35, 0.04]

export function resolveBudModelUrl(isMobile: boolean): string {
  return isMobile ? BUD_MOBILE_URL : BUD_DESKTOP_URL
}
