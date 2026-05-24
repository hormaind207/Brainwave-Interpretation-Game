// ─────────────────────────────────────────────
// 문제 생성 함수
// ─────────────────────────────────────────────

import type { Patient, StageProblem, Complex, BandId } from './types'
import { BAND_ORDER } from './patient'
import { magnitude } from './validation'

/**
 * Stage 4 진입 시점의 밴드 값에서 절댓값 문제를 동적으로 생성합니다.
 */
export function buildStage4Problem(finalBands: Record<BandId, Complex>): StageProblem {
  return {
    stage: 4,
    operation: 'absolute_value',
    bands: BAND_ORDER.map((bandId) => {
      const value = finalBands[bandId]
      return {
        bandId,
        value,
        correctAnswer: Math.round(magnitude(value)),
      }
    }),
    description: '5개 뇌파 대역의 최종 절댓값을 각각 구하여 진폭을 계산하세요.',
  }
}

/** 스테이지 완료 시 해당 연산 결과를 환자 데이터에 적용하여 새 환자 객체를 반환 */
export function applyStageResult(patient: Patient, problem: StageProblem, answer: Complex): Patient {
  if (problem.operation === 'absolute_value') {
    return patient
  }

  return {
    ...patient,
    bands: {
      ...patient.bands,
      [problem.targetBand]: answer,
    },
  }
}
