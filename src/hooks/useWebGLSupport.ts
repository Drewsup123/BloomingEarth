import { useMemo } from 'react'

export function detectWebGLSupport(): boolean {
  if (typeof document === 'undefined') return false
  try {
    const canvas = document.createElement('canvas')
    return !!(
      canvas.getContext('webgl') ||
      canvas.getContext('experimental-webgl') ||
      canvas.getContext('webgl2')
    )
  } catch {
    return false
  }
}

export function useWebGLSupport(): boolean {
  return useMemo(() => detectWebGLSupport(), [])
}
