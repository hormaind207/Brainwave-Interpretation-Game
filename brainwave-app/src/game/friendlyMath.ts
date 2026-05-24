import type { Complex } from './types'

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
