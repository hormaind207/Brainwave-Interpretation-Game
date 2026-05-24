import type { BandId, Complex, Patient, StageProblem } from './types'
import { BAND_META } from './patient'
import { assertFriendlyComplex } from './friendlyMath'

export interface StageSpec {
  target: BandId
  operandB?: Complex
  answer: Complex
  scalar?: number
}

export function buildStageProblems(
  patient: Patient,
  stage1: StageSpec,
  stage2: StageSpec,
  stage3: StageSpec & { scalar: number },
): StageProblem[] {
  const s1 = stage1.target
  const s2 = stage2.target
  const s3 = stage3.target

  for (const id of ['delta', 'theta', 'alpha', 'beta', 'gamma'] as BandId[]) {
    assertFriendlyComplex(patient.bands[id], `${patient.name} 초기 ${id}`)
  }
  assertFriendlyComplex(stage1.answer, `${patient.name} 1단계`)
  assertFriendlyComplex(stage2.answer, `${patient.name} 2단계`)
  assertFriendlyComplex(stage3.answer, `${patient.name} 3단계`)

  return [
    {
      stage: 1,
      operation: 'addition',
      targetBand: s1,
      operandA: patient.bands[s1],
      operandB: stage1.operandB,
      correctAnswer: stage1.answer,
      description: `${BAND_META[s1].label} 대역의 신호를 보정합니다. 두 복소수를 더해 보정된 신호를 구하세요.`,
    },
    {
      stage: 2,
      operation: 'subtraction',
      targetBand: s2,
      operandA: patient.bands[s2],
      operandB: stage2.operandB,
      correctAnswer: stage2.answer,
      description: `${BAND_META[s2].label} 대역의 노이즈를 제거합니다. 원래 신호에서 노이즈를 빼세요.`,
    },
    {
      stage: 3,
      operation: 'scalar_multiplication',
      targetBand: s3,
      operandA: patient.bands[s3],
      scalar: stage3.scalar,
      correctAnswer: stage3.answer,
      description: `${BAND_META[s3].label} 대역의 신호를 증폭합니다. 복소수에 실수 ${stage3.scalar}를 곱하세요.`,
    },
  ]
}
