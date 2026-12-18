import { useGLTF } from '@react-three/drei'
import {
  BUD_FAST_URL,
  DRACO_DECODER_PATH,
  resolveHqBudModelUrl,
} from './modelConfig'

useGLTF.setDecoderPath(DRACO_DECODER_PATH)

/**
 * Warm the fast GLB (+ matching HQ) and Draco decoder caches.
 * Safe to call while the age gate is open so first paint stays instant.
 */
export function preloadBudModels(isMobile = false) {
  useGLTF.preload(BUD_FAST_URL, DRACO_DECODER_PATH, false)
  useGLTF.preload(resolveHqBudModelUrl(isMobile), DRACO_DECODER_PATH, false)
}
