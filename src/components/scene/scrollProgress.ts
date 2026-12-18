/** Shared scroll progress for the pinned 3D scene + craft loupe portal. */
export type ScrollSceneState = {
  progress: number
  section: 'hero' | 'story' | 'craft' | 'rest'
  /**
   * 0–1 craft sticky scrub driving the loupe portal:
   * glide → expand → 40×/80×/120× → contract.
   */
  craftPortal: number
  /** @deprecated derived alias — coverage of the microscopic fill (0–1). */
  craftOptical: number
  /** @deprecated derived alias — magnification band progress inside phase 3. */
  craftMagnify: number
}

type Listener = (state: ScrollSceneState) => void

let state: ScrollSceneState = {
  progress: 0,
  section: 'hero',
  craftPortal: 0,
  craftOptical: 0,
  craftMagnify: 0,
}
const listeners = new Set<Listener>()

function deriveAliases(portal: number): Pick<ScrollSceneState, 'craftOptical' | 'craftMagnify'> {
  // Optical coverage rises as the loupe expands past the small lens.
  const optical =
    portal <= 0.2 ? portal * 0.15 : portal < 0.38 ? 0.03 + ((portal - 0.2) / 0.18) * 0.97 : 1
  // Magnify band mapped from phase 3 onto 0–1 for legacy callers/tests.
  let magnify = 0
  if (portal >= 0.38 && portal <= 0.82) {
    magnify = (portal - 0.38) / 0.44
  } else if (portal > 0.82) {
    magnify = 1
  }
  return {
    craftOptical: Math.min(1, Math.max(0, optical)),
    craftMagnify: Math.min(1, Math.max(0, magnify)),
  }
}

export function getScrollSceneState(): ScrollSceneState {
  return state
}

export function setScrollSceneState(next: Partial<ScrollSceneState>): void {
  const merged = { ...state, ...next }
  if (next.craftPortal != null) {
    Object.assign(merged, deriveAliases(next.craftPortal))
  }
  state = merged
  listeners.forEach((listener) => listener(state))
}

export function subscribeScrollScene(listener: Listener): () => void {
  listeners.add(listener)
  listener(state)
  return () => {
    listeners.delete(listener)
  }
}
