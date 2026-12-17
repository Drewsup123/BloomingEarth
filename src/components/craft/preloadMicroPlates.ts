import { MICRO_PLATES } from './microPlates'

let preloadStarted = false

/**
 * Warm the three microscopic WebP plates after first paint so the Craft
 * optical stage appears without a hitch. Safe to call multiple times.
 */
export function preloadMicroPlates(): void {
  if (preloadStarted || typeof window === 'undefined') return
  preloadStarted = true

  const run = () => {
    for (const plate of MICRO_PLATES) {
      const img = new Image()
      img.decoding = 'async'
      img.src = plate.src
    }
  }

  const idle = (
    window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number
    }
  ).requestIdleCallback

  if (typeof idle === 'function') {
    idle(() => run(), { timeout: 1800 })
  } else {
    window.setTimeout(run, 600)
  }
}
