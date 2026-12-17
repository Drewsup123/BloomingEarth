/** Shared scroll progress for the pinned 3D scene (0–1 across story + craft). */
export type ScrollSceneState = {
  progress: number
  section: 'hero' | 'story' | 'craft' | 'rest'
  /**
   * 0–1 optical handoff: 0 = 3D bud sharp, 1 = microscopic stage fully in focus.
   * Rises on craft enter, holds through the sticky showcase, falls on exit.
   */
  craftOptical: number
  /** 0–1 progress through the 40× → 80× → 120× magnification stages. */
  craftMagnify: number
}

type Listener = (state: ScrollSceneState) => void

let state: ScrollSceneState = {
  progress: 0,
  section: 'hero',
  craftOptical: 0,
  craftMagnify: 0,
}
const listeners = new Set<Listener>()

export function getScrollSceneState(): ScrollSceneState {
  return state
}

export function setScrollSceneState(next: Partial<ScrollSceneState>): void {
  state = { ...state, ...next }
  listeners.forEach((listener) => listener(state))
}

export function subscribeScrollScene(listener: Listener): () => void {
  listeners.add(listener)
  listener(state)
  return () => {
    listeners.delete(listener)
  }
}
