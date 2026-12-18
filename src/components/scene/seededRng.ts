/** Mulberry32 — fast deterministic PRNG in [0, 1). */
export type Rng = () => number

export function createRng(seed: number): Rng {
  let s = seed >>> 0
  return () => {
    s = (s + 0x6d2b79f5) >>> 0
    let t = Math.imul(s ^ (s >>> 15), 1 | s)
    t = (Math.imul(t ^ (t >>> 7), 61 | t) ^ t) >>> 0
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function rngRange(rng: Rng, min: number, max: number): number {
  return min + (max - min) * rng()
}

export function rngInt(rng: Rng, minInclusive: number, maxInclusive: number): number {
  return Math.floor(rngRange(rng, minInclusive, maxInclusive + 1 - 1e-9))
}
