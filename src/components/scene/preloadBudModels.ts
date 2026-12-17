import { useGLTF } from '@react-three/drei'
import {
  BUD_DESKTOP_URL,
  BUD_MOBILE_URL,
  DRACO_DECODER_PATH,
} from './modelConfig'

useGLTF.setDecoderPath(DRACO_DECODER_PATH)

/** Warm the GLB + Draco decoder caches (safe to call while the age gate is open). */
export function preloadBudModels() {
  useGLTF.preload(BUD_DESKTOP_URL, DRACO_DECODER_PATH, false)
  useGLTF.preload(BUD_MOBILE_URL, DRACO_DECODER_PATH, false)
}
