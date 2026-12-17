/**
 * Single swap point for the cannabis bud model.
 *
 * Drop a Draco- or Meshopt-compressed `.glb` at `public/models/bud.glb`
 * (or update `BUD_MODEL_URL`) and set `USE_EXTERNAL_GLB` to `true`.
 * Until then the scene uses the procedural placeholder in `ProceduralBud.tsx`.
 */
export const USE_EXTERNAL_GLB = false

/** Public URL for the production bud GLB (Draco / Meshopt supported via drei). */
export const BUD_MODEL_URL = '/models/bud.glb'

/** Optional Meshopt / Draco decoder paths (served from drei CDN by default). */
export const DRACO_DECODER_PATH = 'https://www.gstatic.com/draco/versioned/decoders/1.5.7/'
