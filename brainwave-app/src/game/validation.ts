import type { ComplexProblem, AbsoluteValueProblem, Complex } from './types'
import {
  parseMathExpression,
  radicalValuesEqual,
  type RadicalValue,
} from './radicalMath'

export {
  parseMathExpression,
  formatMagnitudeRadical,
  magnitudeFromRadical,
} from './radicalMath'

/**
 * 복소수의 절댓값을 반환 (a^2 + b^2의 양의 제곱근)
 */
export function magnitude(z: Complex): number {
  return Math.hypot(z.re, z.im)
}

/**
 * Stage 1~3의 복소수 답안 검증
 */
export function validateComplexAnswer(problem: ComplexProblem, answer: Complex): boolean {
  return problem.correctAnswer.re === answer.re && problem.correctAnswer.im === answer.im
}

/**
 * Stage 4: √ 표기 정확 비교 (소수 불가)
 */
export function validateAbsoluteValues(
  problem: AbsoluteValueProblem,
  inputs: string[],
): boolean[] {
  return problem.bands.map((band, idx) => {
    const parsed = parseMathExpression(inputs[idx] ?? '')
    if (!parsed) return false
    const target: RadicalValue = { coeff: band.correctAnswer, radicand: 1 }
    return radicalValuesEqual(parsed, target)
  })
}
