import { describe, expect, it } from 'vitest'
import {
  BUD_DESKTOP_URL,
  BUD_MOBILE_URL,
  DRACO_DECODER_PATH,
  resolveBudModelUrl,
} from './modelConfig'

describe('modelConfig', () => {
  it('points Draco decoding at the local public path', () => {
    expect(DRACO_DECODER_PATH).toBe('/draco/')
  })

  it('resolves desktop vs mobile GLB urls', () => {
    expect(resolveBudModelUrl(false)).toBe(BUD_DESKTOP_URL)
    expect(resolveBudModelUrl(true)).toBe(BUD_MOBILE_URL)
    expect(BUD_DESKTOP_URL).toBe('/models/bud-desktop.glb')
    expect(BUD_MOBILE_URL).toBe('/models/bud-mobile.glb')
  })
})
