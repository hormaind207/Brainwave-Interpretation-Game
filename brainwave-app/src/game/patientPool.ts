// ─────────────────────────────────────────────
// 프리셋 환자 풀 — |z|가 정수(≤25)인 피타고라스형만 사용
// ─────────────────────────────────────────────

import type { BandId, Complex, Patient, StageProblem } from './types'
import { BAND_ORDER } from './patient'
import { assertFriendlyComplex } from './friendlyMath'
import { buildStageProblems } from './problemBuilder'

export interface PresetGameConfig {
  patient: Patient
  problems: StageProblem[]
}

function c(re: number, im: number): Complex {
  return { re, im }
}

function buildConfig(
  name: string,
  bands: Record<BandId, Complex>,
  stage1: {
    target: BandId
    operandB: Complex
    answer: Complex
  },
  stage2: {
    target: BandId
    operandB: Complex
    answer: Complex
  },
  stage3: {
    target: BandId
    scalar: number
    answer: Complex
  },
): PresetGameConfig {
  const patient: Patient = { name, bands }
  const s1 = stage1.target
  const s2 = stage2.target
  const s3 = stage3.target

  const finalBands: Record<BandId, Complex> = {
    ...bands,
    [s1]: stage1.answer,
    [s2]: stage2.answer,
    [s3]: stage3.answer,
  }

  for (const id of BAND_ORDER) {
    assertFriendlyComplex(bands[id], `${name} 초기 ${id}`)
    assertFriendlyComplex(finalBands[id], `${name} 최종 ${id}`)
  }
  assertFriendlyComplex(stage1.answer, `${name} 1단계`)
  assertFriendlyComplex(stage2.answer, `${name} 2단계`)
  assertFriendlyComplex(stage3.answer, `${name} 3단계`)

  const problems = buildStageProblems(
    patient,
    { target: s1, operandB: stage1.operandB, answer: stage1.answer },
    { target: s2, operandB: stage2.operandB, answer: stage2.answer },
    { target: s3, answer: stage3.answer, scalar: stage3.scalar },
  )

  return { patient, problems }
}

/** 15개 프리셋 — 5가지 진단 × 3 (모든 |z|는 5·10·13·15·20·25 등) */
export const PATIENT_POOL: PresetGameConfig[] = [
  // α 우세 (이완 집중)
  buildConfig(
    '환자 A',
    { delta: c(3, 4), theta: c(5, 12), alpha: c(5, 12), beta: c(4, 3), gamma: c(12, 16) },
    { target: 'alpha', operandB: c(10, 8), answer: c(15, 20) },
    { target: 'gamma', operandB: c(3, 4), answer: c(9, 12) },
    { target: 'beta', scalar: 2, answer: c(8, 6) },
  ),
  buildConfig(
    '환자 B',
    { delta: c(3, 4), theta: c(6, 8), alpha: c(8, 15), beta: c(4, 3), gamma: c(9, 12) },
    { target: 'alpha', operandB: c(7, 5), answer: c(15, 20) },
    { target: 'gamma', operandB: c(3, 4), answer: c(6, 8) },
    { target: 'beta', scalar: 2, answer: c(8, 6) },
  ),
  buildConfig(
    '환자 C',
    { delta: c(3, 4), theta: c(5, 12), alpha: c(12, 5), beta: c(4, 3), gamma: c(12, 16) },
    { target: 'alpha', operandB: c(3, 15), answer: c(15, 20) },
    { target: 'gamma', operandB: c(3, 4), answer: c(9, 12) },
    { target: 'beta', scalar: 2, answer: c(8, 6) },
  ),

  // γ 우세 (스트레스)
  buildConfig(
    '환자 D',
    { delta: c(3, 4), theta: c(5, 12), alpha: c(6, 8), beta: c(4, 3), gamma: c(9, 12) },
    { target: 'gamma', operandB: c(6, 8), answer: c(15, 20) },
    { target: 'alpha', operandB: c(3, 4), answer: c(3, 4) },
    { target: 'beta', scalar: 2, answer: c(8, 6) },
  ),
  buildConfig(
    '환자 E',
    { delta: c(3, 4), theta: c(5, 12), alpha: c(6, 8), beta: c(4, 3), gamma: c(5, 12) },
    { target: 'gamma', operandB: c(10, 8), answer: c(15, 20) },
    { target: 'alpha', operandB: c(3, 4), answer: c(3, 4) },
    { target: 'beta', scalar: 3, answer: c(12, 9) },
  ),
  buildConfig(
    '환자 F',
    { delta: c(3, 4), theta: c(6, 8), alpha: c(8, 6), beta: c(9, 12), gamma: c(12, 16) },
    { target: 'gamma', operandB: c(3, 4), answer: c(15, 20) },
    { target: 'beta', operandB: c(6, 8), answer: c(3, 4) },
    { target: 'alpha', scalar: 2, answer: c(16, 12) },
  ),

  // β 우세 (고도 집중)
  buildConfig(
    '환자 G',
    { delta: c(3, 4), theta: c(5, 12), alpha: c(6, 8), beta: c(5, 12), gamma: c(9, 12) },
    { target: 'beta', operandB: c(10, 8), answer: c(15, 20) },
    { target: 'gamma', operandB: c(3, 4), answer: c(6, 8) },
    { target: 'alpha', scalar: 2, answer: c(12, 16) },
  ),
  buildConfig(
    '환자 H',
    { delta: c(3, 4), theta: c(5, 12), alpha: c(4, 3), beta: c(5, 12), gamma: c(12, 16) },
    { target: 'beta', operandB: c(10, 8), answer: c(15, 20) },
    { target: 'gamma', operandB: c(3, 4), answer: c(9, 12) },
    { target: 'alpha', scalar: 2, answer: c(8, 6) },
  ),
  buildConfig(
    '환자 I',
    { delta: c(3, 4), theta: c(6, 8), alpha: c(4, 3), beta: c(5, 12), gamma: c(9, 12) },
    { target: 'beta', operandB: c(10, 8), answer: c(15, 20) },
    { target: 'gamma', operandB: c(3, 4), answer: c(6, 8) },
    { target: 'theta', scalar: 2, answer: c(12, 16) },
  ),

  // θ 우세 (정상 각성)
  buildConfig(
    '환자 J',
    { delta: c(3, 4), theta: c(5, 12), alpha: c(12, 16), beta: c(4, 3), gamma: c(9, 12) },
    { target: 'theta', operandB: c(10, 8), answer: c(15, 20) },
    { target: 'alpha', operandB: c(3, 4), answer: c(9, 12) },
    { target: 'beta', scalar: 2, answer: c(8, 6) },
  ),
  buildConfig(
    '환자 K',
    { delta: c(3, 4), theta: c(6, 8), alpha: c(8, 15), beta: c(4, 3), gamma: c(12, 16) },
    { target: 'theta', operandB: c(9, 12), answer: c(15, 20) },
    { target: 'gamma', operandB: c(3, 4), answer: c(9, 12) },
    { target: 'beta', scalar: 2, answer: c(8, 6) },
  ),
  buildConfig(
    '환자 L',
    { delta: c(3, 4), theta: c(5, 12), alpha: c(9, 12), beta: c(8, 6), gamma: c(12, 16) },
    { target: 'theta', operandB: c(10, 8), answer: c(15, 20) },
    { target: 'gamma', operandB: c(3, 4), answer: c(9, 12) },
    { target: 'beta', scalar: 2, answer: c(16, 12) },
  ),

  // δ 우세 (수면 직전)
  buildConfig(
    '환자 M',
    { delta: c(3, 4), theta: c(5, 12), alpha: c(12, 16), beta: c(8, 6), gamma: c(9, 12) },
    { target: 'delta', operandB: c(12, 16), answer: c(15, 20) },
    { target: 'alpha', operandB: c(3, 4), answer: c(9, 12) },
    { target: 'beta', scalar: 2, answer: c(16, 12) },
  ),
  buildConfig(
    '환자 N',
    { delta: c(3, 4), theta: c(6, 8), alpha: c(9, 12), beta: c(4, 3), gamma: c(12, 16) },
    { target: 'delta', operandB: c(12, 16), answer: c(15, 20) },
    { target: 'gamma', operandB: c(3, 4), answer: c(9, 12) },
    { target: 'theta', scalar: 2, answer: c(12, 16) },
  ),
  buildConfig(
    '환자 O',
    { delta: c(3, 4), theta: c(5, 12), alpha: c(8, 15), beta: c(4, 3), gamma: c(9, 12) },
    { target: 'delta', operandB: c(12, 16), answer: c(15, 20) },
    { target: 'gamma', operandB: c(3, 4), answer: c(6, 8) },
    { target: 'beta', scalar: 2, answer: c(8, 6) },
  ),
]

export function pickRandomPreset(): PresetGameConfig {
  const idx = Math.floor(Math.random() * PATIENT_POOL.length)
  return PATIENT_POOL[idx]
}
