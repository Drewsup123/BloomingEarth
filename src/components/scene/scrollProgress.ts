/** Shared scroll progress for the pinned 3D scene (0–1 across story + craft). */
export type ScrollSceneState = {
  progress: number
  section: 'hero' | 'story' | 'craft' | 'rest'
}

type Listener = (state: ScrollSceneState) => void

let state: ScrollSceneState = { progress: 0, section: 'hero' }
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
