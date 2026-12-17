import type Lenis from 'lenis'

let lenisInstance: Lenis | null = null

export function setLenisInstance(instance: Lenis | null): void {
  lenisInstance = instance
}

/** Smoothly scroll the document to an absolute Y offset (Lenis when available). */
export function scrollToY(y: number, duration = 1.15): void {
  if (lenisInstance) {
    lenisInstance.scrollTo(y, { duration, programmatic: true, force: true })
    return
  }
  window.scrollTo({ top: y, behavior: 'smooth' })
}
