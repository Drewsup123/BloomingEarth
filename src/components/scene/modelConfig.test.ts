import { describe, expect, it } from 'vitest'
import {
  BUD_FAST_URL,
  BUD_HQ_DESKTOP_URL,
  BUD_HQ_MOBILE_URL,
  DRACO_DECODER_PATH,
  resolveHqBudModelUrl,
} from './modelConfig'

describe('modelConfig', () => {
  it('points Draco decoding at the local public path', () => {
    expect(DRACO_DECODER_PATH).toBe('/draco/')
  })

  it('resolves progressive fast + HQ GLB urls', () => {
    expect(BUD_FAST_URL).toBe('/models/bud-fast.glb')
    expect(BUD_HQ_MOBILE_URL).toBe('/models/bud-hq-mobile.glb')
    expect(BUD_HQ_DESKTOP_URL).toBe('/models/bud-hq-desktop.glb')
    expect(resolveHqBudModelUrl(false)).toBe(BUD_HQ_DESKTOP_URL)
    expect(resolveHqBudModelUrl(true)).toBe(BUD_HQ_MOBILE_URL)
  })
})
