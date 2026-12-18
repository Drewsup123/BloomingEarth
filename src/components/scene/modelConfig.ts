import { withBase } from '../../lib/withBase'

/**
 * Cannabis bud model configuration.
 *
 * Production assets live in `public/models/` (identical bbox, +Y up, origin-centered):
 * - `bud-fast.glb`       — Draco + WebP, ~70k tris, 1K maps (instant first paint)
 * - `bud-hq-mobile.glb`  — Draco + WebP, ~213k tris, 2K diffuse/normal + 1K roughness
 * - `bud-hq-desktop.glb` — Draco + WebP, ~213k tris, 4K diffuse/normal + 2K roughness
 *
 * All require `EXT_texture_webp` + `KHR_draco_mesh_compression`.
 * Draco WASM/JS decoders are vendored at `public/draco/` (copied from three.js).
 * Paths use `withBase` so they resolve under GitHub Pages `/BloomingEarth/`.
 */

/** Local Draco glTF decoder path (no CDN). Trailing slash required. */
export const DRACO_DECODER_PATH = withBase('/draco/')

/** Instant first-paint GLB (always loaded first). */
export const BUD_FAST_URL = withBase('/models/bud-fast.glb')

/** Crisp mobile/narrow/coarse-pointer upgrade. */
export const BUD_HQ_MOBILE_URL = withBase('/models/bud-hq-mobile.glb')

/** Razor-sharp desktop upgrade. */
export const BUD_HQ_DESKTOP_URL = withBase('/models/bud-hq-desktop.glb')

/** Prefer mobile HQ below this CSS width (or coarse pointer). */
export const MOBILE_MODEL_MAX_WIDTH = 768

/**
 * Photogrammetry scan bounding box ≈ 2.62 × 3.78 × 2.69 (Y up, stem at bottom).
 * Base scale fits the hero framing; scroll system multiplies on top.
 * All three LOD files share this identical bbox for seamless progressive swap.
 */
export const BUD_BASE_SCALE = 0.42

/** Initial orientation offset for a flattering hero angle. */
export const BUD_BASE_ROTATION: [number, number, number] = [0.08, -0.35, 0.04]

/** HQ target after the fast GLB is on screen. */
export function resolveHqBudModelUrl(isMobile: boolean): string {
  return isMobile ? BUD_HQ_MOBILE_URL : BUD_HQ_DESKTOP_URL
}
