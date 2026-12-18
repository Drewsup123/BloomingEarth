/** Scroll-scrubbed botanist's-loupe portal math. `p` is craft sticky progress 0–1. */

export type LoupePortalState = {
  /** Circle radius in CSS px (viewport-relative). */
  radius: number
  /** Circle center X in CSS px. */
  cx: number
  /** Circle center Y in CSS px. */
  cy: number
  /** Gold loupe bezel opacity. */
  loupeOpacity: number
  /** Plate scale inside the lens (slightly magnified when small). */
  plateScale: number
  /** Editorial HUD (copy + switcher) opacity. */
  hudOpacity: number
  /** Soft edge vignette strength once expanded (0–1). */
  vignette: number
  /** Active plate index 0/1/2. */
  plateIndex: number
  /** Crossfade weights for 40× / 80× / 120×. */
  weights: [number, number, number]
  /** Outgoing/incoming plate zoom (no blur flashes). */
  zooms: [number, number, number]
  /** Portal phase label for tests / debugging. */
  phase: 'idle' | 'glide' | 'expand' | 'magnify' | 'contract'
}

function clamp01(n: number) {
  return Math.min(1, Math.max(0, n))
}

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t
}

function easeInOutCubic(t: number) {
  const x = clamp01(t)
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2
}

function easeOutCubic(t: number) {
  const x = clamp01(t)
  return 1 - Math.pow(1 - x, 3)
}

/** Loupe diameter targets: desktop ~240px, phone ~180px. */
export function loupeRadiusForViewport(width: number): number {
  if (width <= 480) return 90
  return Math.min(width * 0.17, 120)
}

/** Radius past every viewport corner. */
export function maxClipRadius(width: number, height: number): number {
  return Math.sqrt((width / 2) ** 2 + (height / 2) ** 2) * 1.2
}

/**
 * Map portal progress through the three magnification bands (phase 3).
 * Bands: 40× 0.38–0.52 · 80× 0.52–0.67 · 120× 0.67–0.82
 */
export function plateIndexFromPortal(p: number): number {
  if (p < 0.52) return 0
  if (p < 0.67) return 1
  return 2
}

/**
 * Stacked plate opacities for 40× → 80× → 120×.
 *
 * Underlying plate stays at opacity 1 while the incoming plate fades 0 → 1
 * on top. Normalized crossfades (both ~0.5) were leaking the dark `#0a0c0a`
 * portal fill and reading as a black flash between magnification bands.
 */
export function plateWeightsFromPortal(p: number): [number, number, number] {
  // During glide/expand, only 40× is inside the loupe.
  if (p < 0.38) return [1, 0, 0]
  if (p >= 0.82) return [0, 0, 1]

  // Soft handoff windows centered on the band boundaries (0.52 / 0.67).
  const to80 = clamp01((p - 0.48) / 0.08)
  const to120 = clamp01((p - 0.63) / 0.08)

  if (to120 > 0) {
    // 80× holds at 1 underneath until 120× fully covers, then drops out.
    return [0, to120 < 1 ? 1 : 0, to120]
  }
  if (to80 > 0) {
    return [to80 < 1 ? 1 : 0, to80, 0]
  }
  return [1, 0, 0]
}

export function plateZoomsFromWeights(
  weights: [number, number, number],
  reducedMotion = false,
): [number, number, number] {
  if (reducedMotion) return [1, 1, 1]
  const max = Math.max(...weights)
  return weights.map((w) => {
    const isLead = w === max && w > 0
    // Lead settles 0.96→1.0; outgoing drifts 1.0→1.08
    return isLead ? lerp(0.96, 1, w) : lerp(1.08, 1, w)
  }) as [number, number, number]
}

/** Absolute craft-track scroll targets for the magnification chips. */
export const PORTAL_SCROLL_TARGETS = [0.45, 0.595, 0.745] as const

export function computeLoupePortal(
  pRaw: number,
  viewport: { width: number; height: number },
  reducedMotion = false,
): LoupePortalState {
  const p = clamp01(pRaw)
  const { width, height } = viewport
  const loupeR = loupeRadiusForViewport(width)
  const maxR = maxClipRadius(width, height)
  // Bud sits slightly right of center in the craft framing.
  const budCx = width * 0.52
  const budCy = height * 0.46
  const startCx = width * 0.68
  const startCy = height * 0.62

  if (reducedMotion) {
    const weights = plateWeightsFromPortal(Math.max(p, 0.45))
    return {
      radius: p < 0.05 ? 0 : maxR,
      cx: budCx,
      cy: budCy,
      loupeOpacity: 0,
      plateScale: 1,
      hudOpacity: p < 0.05 ? 0 : 1,
      vignette: p < 0.05 ? 0 : 1,
      plateIndex: plateIndexFromPortal(Math.max(p, 0.45)),
      weights,
      zooms: plateZoomsFromWeights(weights, true),
      phase: p < 0.05 ? 'idle' : 'magnify',
    }
  }

  if (p <= 0.001) {
    return {
      radius: 0,
      cx: startCx,
      cy: startCy,
      loupeOpacity: 0,
      plateScale: 1.08,
      hudOpacity: 0,
      vignette: 0,
      plateIndex: 0,
      weights: [1, 0, 0],
      zooms: [1.08, 1, 1],
      phase: 'idle',
    }
  }

  // Phase 1 — loupe glides in (0 → 0.20)
  if (p < 0.2) {
    const t = easeOutCubic(p / 0.2)
    const weights: [number, number, number] = [1, 0, 0]
    return {
      radius: loupeR * Math.max(0.001, t),
      cx: lerp(startCx, budCx, t),
      cy: lerp(startCy, budCy, t),
      loupeOpacity: clamp01(t * 1.35),
      plateScale: 1.08,
      hudOpacity: 0,
      vignette: 0,
      plateIndex: 0,
      weights,
      zooms: [1.08, 1, 1],
      phase: 'glide',
    }
  }

  // Phase 2 — expand through the lens (0.20 → 0.38)
  if (p < 0.38) {
    const t = easeInOutCubic((p - 0.2) / 0.18)
    const weights: [number, number, number] = [1, 0, 0]
    return {
      radius: lerp(loupeR, maxR, t),
      cx: budCx,
      cy: budCy,
      loupeOpacity: 1 - t,
      plateScale: lerp(1.08, 1, t),
      hudOpacity: clamp01((t - 0.45) / 0.55),
      vignette: t,
      plateIndex: 0,
      weights,
      zooms: [lerp(1.08, 1, t), 1, 1],
      phase: 'expand',
    }
  }

  // Phase 3 — magnification crossfades (0.38 → 0.82)
  if (p < 0.82) {
    const weights = plateWeightsFromPortal(p)
    return {
      radius: maxR,
      cx: budCx,
      cy: budCy,
      loupeOpacity: 0,
      plateScale: 1,
      hudOpacity: 1,
      vignette: 1,
      plateIndex: plateIndexFromPortal(p),
      weights,
      zooms: plateZoomsFromWeights(weights),
      phase: 'magnify',
    }
  }

  // Phase 4 — contract back through the loupe (0.82 → 1.00)
  const t = easeInOutCubic((p - 0.82) / 0.18)
  const weights: [number, number, number] = [0, 0, 1]
  const fadeOut = clamp01((t - 0.65) / 0.35)
  return {
    radius: lerp(maxR, loupeR, t),
    cx: budCx,
    cy: budCy,
    loupeOpacity: clamp01(t * 1.4) * (1 - fadeOut),
    plateScale: lerp(1, 1.06, t),
    hudOpacity: 1 - t,
    vignette: 1 - t,
    plateIndex: 2,
    weights,
    zooms: [1, 1, lerp(1, 1.06, t)],
    phase: 'contract',
  }
}
