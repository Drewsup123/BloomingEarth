import { MICRO_PLATES } from './microPlates'

let preloadStarted = false

/**
 * Warm the three microscopic WebP plates early so the Craft optical stage
 * never paints an empty `#0a0c0a` portal. Safe to call multiple times.
 */
export function preloadMicroPlates(): void {
  if (preloadStarted || typeof window === 'undefined') return
  preloadStarted = true

  const run = () => {
    for (const plate of MICRO_PLATES) {
      const img = new Image()
      img.decoding = 'async'
      img.src = plate.src
      // Kick decode as soon as bytes land — don't wait for first paint in Craft.
      void img.decode?.().catch(() => {
        /* decode failures still leave the browser cache warm */
      })
    }
  }

  // Start immediately; also schedule a near-idle pass so a busy main thread
  // still warms plates before the user reaches #craft.
  run()
  const idle = (
    window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number
    }
  ).requestIdleCallback

  if (typeof idle === 'function') {
    idle(() => run(), { timeout: 400 })
  } else {
    window.setTimeout(run, 120)
  }
}
