export const AGE_GATE_STORAGE_KEY = 'blooming-earth.age-verified'
export const AGE_GATE_TTL_MS = 30 * 24 * 60 * 60 * 1000

export type AgeGateRecord = {
  verified: true
  verifiedAt: number
}

export function readAgeGateRecord(
  storage: Pick<Storage, 'getItem'> = localStorage,
): AgeGateRecord | null {
  try {
    const raw = storage.getItem(AGE_GATE_STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as Partial<AgeGateRecord>
    if (parsed.verified !== true || typeof parsed.verifiedAt !== 'number') {
      return null
    }
    return { verified: true, verifiedAt: parsed.verifiedAt }
  } catch {
    return null
  }
}

export function isAgeGateValid(
  now = Date.now(),
  storage: Pick<Storage, 'getItem'> = localStorage,
): boolean {
  const record = readAgeGateRecord(storage)
  if (!record) return false
  return now - record.verifiedAt < AGE_GATE_TTL_MS
}

export function persistAgeGate(
  storage: Pick<Storage, 'setItem'> = localStorage,
  verifiedAt = Date.now(),
): void {
  const record: AgeGateRecord = { verified: true, verifiedAt }
  storage.setItem(AGE_GATE_STORAGE_KEY, JSON.stringify(record))
}

export function clearAgeGate(storage: Pick<Storage, 'removeItem'> = localStorage): void {
  storage.removeItem(AGE_GATE_STORAGE_KEY)
}
