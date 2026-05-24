// START_GAME 시 피타고라스형 복소수로 매 판 절차적 랜덤 생성 (프리셋·정답 유도 없음)

import type { BandId, Complex, Patient, StageProblem } from './types'
import { BAND_ORDER } from './patient'
import {
  dominantBandFromBands,
  FRIENDLY_MAX_MAGNITUDE,
  hasZeroComponent,
  isNonZeroFriendlyComplex,
  pickNonZeroFriendlyInMagRange,
  randomInt,
  scalarMultComplex,
  subComplex,
} from './friendlyMath'
import { buildStageProblems } from './problemBuilder'

export interface RandomGameData {
  patient: Patient
  problems: StageProblem[]
}

const MAX_ATTEMPTS = 5000
const SCALARS = [2, 3, 4, 5] as const

function pickDistinctBands(): [BandId, BandId, BandId] {
  const shuffled = [...BAND_ORDER].sort(() => Math.random() - 0.5)
  return [shuffled[0]!, shuffled[1]!, shuffled[2]!]
}

function allProblemValuesHaveNoZero(
  initial: Record<BandId, Complex>,
  operandB1: Complex,
  operandB2: Complex,
  answer1: Complex,
  answer2: Complex,
  answer3: Complex,
): boolean {
  const values = [
    ...BAND_ORDER.map((id) => initial[id]),
    operandB1,
    operandB2,
    answer1,
    answer2,
    answer3,
  ]
  return !values.some(hasZeroComponent)
}

function tryGenerateRandomGame(): RandomGameData | null {
  const [s1, s2, s3] = pickDistinctBands()

  const initial = {} as Record<BandId, Complex>
  for (const id of BAND_ORDER) {
    const picked = pickNonZeroFriendlyInMagRange(5, 22)
    if (!picked) return null
    initial[id] = picked
  }

  const answer1 = pickNonZeroFriendlyInMagRange(8, FRIENDLY_MAX_MAGNITUDE)
  if (!answer1) return null
  const operandB1 = subComplex(answer1, initial[s1])
  if (!isNonZeroFriendlyComplex(operandB1)) return null

  const answer2 = pickNonZeroFriendlyInMagRange(5, FRIENDLY_MAX_MAGNITUDE)
  if (!answer2) return null
  const operandB2 = subComplex(initial[s2], answer2)
  if (!isNonZeroFriendlyComplex(operandB2)) return null

  const scalar = SCALARS[randomInt(0, SCALARS.length - 1)]!
  const answer3 = scalarMultComplex(scalar, initial[s3])
  if (!isNonZeroFriendlyComplex(answer3)) return null

  const finalBands: Record<BandId, Complex> = {
    ...initial,
    [s1]: answer1,
    [s2]: answer2,
    [s3]: answer3,
  }

  if (!dominantBandFromBands(finalBands)) return null

  if (!allProblemValuesHaveNoZero(initial, operandB1, operandB2, answer1, answer2, answer3)) {
    return null
  }

  const patient: Patient = {
    name: `\ucf00\uc774\uc2a4 ${randomInt(1000, 9999)}`,
    bands: initial,
  }

  const problems = buildStageProblems(
    patient,
    { target: s1, operandB: operandB1, answer: answer1 },
    { target: s2, operandB: operandB2, answer: answer2 },
    { target: s3, answer: answer3, scalar },
  )

  return { patient, problems }
}

export function generateRandomGame(): RandomGameData {
  for (let i = 0; i < MAX_ATTEMPTS * 2; i++) {
    const game = tryGenerateRandomGame()
    if (game) return game
  }
  throw new Error('랜덤 게임 생성에 실패했습니다. 게임 시작을 다시 눌러 주세요.')
}
