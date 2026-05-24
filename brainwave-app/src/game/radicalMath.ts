/** √ 표현식 파싱·비교 (소수 입력 불가) */

export interface RadicalValue {
  /** |z|² = coeff² × radicand (정수) */
  coeff: number
  radicand: number
}

export function radicalSquaredValue({ coeff, radicand }: RadicalValue): number {
  return coeff * coeff * radicand
}

export function magnitudeFromRadical(v: RadicalValue): number {
  return v.coeff * Math.sqrt(v.radicand)
}

/** 소수점 포함 여부 — 소수 입력은 오답 */
export function hasDecimalInput(raw: string): boolean {
  return /\d+\.\d+/.test(raw.trim())
}

/**
 * "5", "√25", "√12", "2√3", "2*√3" 등 파싱
 * 실패 또는 소수면 null
 */
export function parseMathExpression(raw: string): RadicalValue | null {
  const s = raw.trim().replace(/\s+/g, '').replace(/\*/g, '')
  if (!s || hasDecimalInput(raw)) return null

  // 정수만: "5"
  if (/^\d+$/.test(s)) {
    const n = parseInt(s, 10)
    if (n < 0) return null
    return { coeff: n, radicand: 1 }
  }

  // √n
  const sqrtOnly = s.match(/^√(\d+)$/)
  if (sqrtOnly) {
    const rad = parseInt(sqrtOnly[1], 10)
    if (rad <= 0) return null
    return { coeff: 1, radicand: rad }
  }

  // k√n
  const scaled = s.match(/^(\d+)√(\d+)$/)
  if (scaled) {
    const coeff = parseInt(scaled[1], 10)
    const rad = parseInt(scaled[2], 10)
    if (coeff <= 0 || rad <= 0) return null
    return { coeff, radicand: rad }
  }

  return null
}

/** 두 √ 표현이 같은 실수 값인지 (정확 비교) */
export function radicalValuesEqual(a: RadicalValue, b: RadicalValue): boolean {
  return radicalSquaredValue(a) === radicalSquaredValue(b)
}

const MAX_DISPLAY_RADICAND = 24
const MAX_DISPLAY_COEFF = 4

/** 정수 |z|를 간단한 √ 표기 (큰 루트는 정수로만 표시) */
export function formatMagnitudeRadical(mag: number): string {
  const n = Math.round(mag)
  if (Math.abs(mag - n) > 1e-6) return String(Math.round(mag * 10) / 10)

  const sq = n * n
  let best: { coeff: number; rad: number } | null = null

  for (let rad = 1; rad <= Math.min(sq, MAX_DISPLAY_RADICAND); rad++) {
    if (sq % rad !== 0) continue
    const coeff = Math.sqrt(sq / rad)
    if (!Number.isInteger(coeff) || coeff > MAX_DISPLAY_COEFF) continue
    if (!best || rad < best.rad || (rad === best.rad && coeff < best.coeff)) {
      best = { coeff, rad }
    }
  }

  if (!best) return String(n)
  if (best.rad === 1) return String(best.coeff)
  if (best.coeff === 1) return `√${best.rad}`
  return `${best.coeff}√${best.rad}`
}
