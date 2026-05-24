// START_GAME 시 프리셋 풀에서 무작위 선택

import type { Patient, StageProblem } from './types'
import { pickRandomPreset } from './patientPool'

export interface RandomGameData {
  patient: Patient
  problems: StageProblem[]
}

export function generateRandomGame(): RandomGameData {
  const preset = pickRandomPreset()
  return {
    patient: preset.patient,
    problems: preset.problems,
  }
}
