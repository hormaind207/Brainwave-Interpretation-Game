import type { BandId, Complex } from './types'
import { BAND_ORDER } from './patient'

export const FRIENDLY_MAX_MAGNITUDE = 25

/** |z|가 정수이고 25 이하인 피타고라스형 복소수인지 */
export function isIntegerMagnitude(c: Complex): boolean {
  const m = Math.hypot(c.re, c.im)
  return Math.abs(m - Math.round(m)) < 1e-6
}

export function integerMagnitude(c: Complex): number {
  return Math.round(Math.hypot(c.re, c.im))
}

export function assertFriendlyComplex(c: Complex, context: string): void {
  if (!isIntegerMagnitude(c)) {
    const sq = c.re * c.re + c.im * c.im
    throw new Error(`${context}: |z|=√${sq} (정수 아님) — (${c.re}, ${c.im})`)
  }
  const mag = integerMagnitude(c)
  if (mag > FRIENDLY_MAX_MAGNITUDE) {
    throw new Error(`${context}: |z|=${mag} > ${FRIENDLY_MAX_MAGNITUDE}`)
  }
}

export function isFriendlyComplex(c: Complex): boolean {
  if (!Number.isInteger(c.re) || !Number.isInteger(c.im)) return false
  return isIntegerMagnitude(c) && integerMagnitude(c) <= FRIENDLY_MAX_MAGNITUDE
}

/** 실수부·허수부 모두 0이 아닌 복소수 (문제 표시용) */
export function hasZeroComponent(c: Complex): boolean {
  return c.re === 0 || c.im === 0
}

export function isNonZeroFriendlyComplex(c: Complex): boolean {
  return isFriendlyComplex(c) && !hasZeroComponent(c)
}

function nonZeroBucket(mag: number): Complex[] {
  return FRIENDLY_POOL.byMag.get(mag)?.filter((c) => c.re !== 0 && c.im !== 0) ?? []
}

export function pickNonZeroFriendlyWithMagnitude(mag: number): Complex | null {
  const bucket = nonZeroBucket(mag)
  if (!bucket.length) return null
  return bucket[Math.floor(Math.random() * bucket.length)]!
}

export function pickNonZeroFriendlyInMagRange(min: number, max: number): Complex | null {
  const pool: Complex[] = []
  for (let m = min; m <= max; m++) {
    pool.push(...nonZeroBucket(m))
  }
  if (!pool.length) return null
  return pool[Math.floor(Math.random() * pool.length)]!
}

export function addComplex(a: Complex, b: Complex): Complex {
  return { re: a.re + b.re, im: a.im + b.im }
}

export function subComplex(a: Complex, b: Complex): Complex {
  return { re: a.re - b.re, im: a.im - b.im }
}

export function scalarMultComplex(k: number, a: Complex): Complex {
  return { re: k * a.re, im: k * a.im }
}

function buildFriendlyPool(): { all: Complex[]; byMag: Map<number, Complex[]> } {
  const all: Complex[] = []
  const byMag = new Map<number, Complex[]>()
  const seen = new Set<string>()

  for (let m = 1; m <= FRIENDLY_MAX_MAGNITUDE; m++) {
    const bucket: Complex[] = []
    for (let re = -m; re <= m; re++) {
      for (let im = -m; im <= m; im++) {
        if (re * re + im * im !== m * m) continue
        const key = `${re},${im}`
        if (seen.has(key)) continue
        seen.add(key)
        const c = { re, im }
        all.push(c)
        bucket.push(c)
      }
    }
    byMag.set(m, bucket)
  }

  return { all, byMag }
}

const FRIENDLY_POOL = buildFriendlyPool()

export const FRIENDLY_COMPLEXES = FRIENDLY_POOL.all

export function pickFriendlyWithMagnitude(mag: number): Complex | null {
  const bucket = FRIENDLY_POOL.byMag.get(mag)
  if (!bucket?.length) return null
  return bucket[Math.floor(Math.random() * bucket.length)]!
}

export function pickFriendlyInMagRange(min: number, max: number): Complex | null {
  const mags: number[] = []
  for (let m = min; m <= max; m++) {
    if (FRIENDLY_POOL.byMag.has(m)) mags.push(m)
  }
  if (!mags.length) return null
  const mag = mags[Math.floor(Math.random() * mags.length)]!
  return pickFriendlyWithMagnitude(mag)
}

export function randomInt(min: number, max: number): number {
  return min + Math.floor(Math.random() * (max - min + 1))
}

export function randomBand(): BandId {
  return BAND_ORDER[Math.floor(Math.random() * BAND_ORDER.length)]!
}

export function dominantBandFromBands(
  bands: Record<BandId, Complex>,
): { band: BandId; magnitude: number } | null {
  let best: BandId | null = null
  let bestMag = -1
  let tie = false

  for (const id of BAND_ORDER) {
    const mag = integerMagnitude(bands[id])
    if (mag > bestMag) {
      bestMag = mag
      best = id
      tie = false
    } else if (mag === bestMag) {
      tie = true
    }
  }

  if (!best || tie) return null
  return { band: best, magnitude: bestMag }
}
