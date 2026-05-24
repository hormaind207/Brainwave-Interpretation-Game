import {
  type GameState,
  type Complex,
  type ComplexProblem,
  type AbsoluteValueProblem,
  type BandId,
  POINTS_PER_STAGE,
} from './types'
import { BAND_ORDER, PATIENT_A } from './patient'
import { applyStageResult, buildStage4Problem } from './problems'
import { validateComplexAnswer, validateAbsoluteValues } from './validation'
import { diagnose } from './diagnosis'
import { generateRandomGame } from './randomPatient'
import { parseMathExpression, magnitudeFromRadical } from './radicalMath'

export type GameAction =
  | { type: 'START_GAME' }
  | { type: 'SUBMIT_ANSWER'; payload: Complex | string[] }
  | { type: 'SUBMIT_DIAGNOSIS'; payload: string }
  | { type: 'GO_BACK' }
  | { type: 'RESET_GAME' }

export const initialGameState: GameState = {
  currentStage: 1,
  patient: PATIENT_A,
  problems: [],
  answers: [],
  score: 0,
  diagnosisResult: null,
  bandSnapshots: [PATIENT_A],
  playerReportedMagnitudes: null,
}

function clonePatient(p: GameState['patient']): GameState['patient'] {
  const bands = {} as GameState['patient']['bands']
  for (const id of BAND_ORDER) {
    bands[id] = { ...p.bands[id] }
  }
  return { name: p.name, bands }
}

function parsePlayerReportedMagnitudes(inputs: string[]): Record<BandId, number> {
  const reported = {} as Record<BandId, number>
  BAND_ORDER.forEach((bandId, idx) => {
    const parsed = parseMathExpression(inputs[idx] ?? '')
    reported[bandId] = parsed ? magnitudeFromRadical(parsed) : 0
  })
  return reported
}

export function gameReducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case 'START_GAME': {
      const { patient, problems } = generateRandomGame()
      return {
        ...initialGameState,
        patient,
        problems,
        bandSnapshots: [clonePatient(patient)],
      }
    }

    case 'GO_BACK': {
      if (state.currentStage <= 1) return state

      const prevStage = (state.currentStage - 1) as 1 | 2 | 3 | 4 | 5
      const snapshotIndex = prevStage - 1
      const restored = state.bandSnapshots[snapshotIndex]
      if (!restored) return state

      return {
        ...state,
        currentStage: prevStage,
        patient: clonePatient(restored),
        answers: state.answers.filter((a) => a.stage < prevStage),
        diagnosisResult: null,
        playerReportedMagnitudes: null,
        bandSnapshots: state.bandSnapshots.slice(0, prevStage),
      }
    }

    case 'SUBMIT_ANSWER': {
      if (state.currentStage === 5 || state.problems.length === 0) return state

      const currentProblem = state.problems[state.currentStage - 1]

      if (currentProblem.operation === 'absolute_value') {
        const absProblem = currentProblem as AbsoluteValueProblem
        const inputs = action.payload as string[]
        const bandResults = validateAbsoluteValues(absProblem, inputs)
        const pointsPerBand = POINTS_PER_STAGE / 5
        const pointsEarned = bandResults.filter(Boolean).length * pointsPerBand
        const allCorrect = bandResults.every(Boolean)

        const playerReportedMagnitudes = parsePlayerReportedMagnitudes(inputs)

        return {
          ...state,
          answers: [
            ...state.answers,
            {
              stage: state.currentStage,
              isCorrect: allCorrect,
              playerAnswer: inputs,
              pointsEarned,
            },
          ],
          score: state.score + pointsEarned,
          currentStage: 5,
          playerReportedMagnitudes,
          diagnosisResult: diagnose(state.patient.bands),
        }
      }

      const complexProblem = currentProblem as ComplexProblem
      const playerAnswer = action.payload as Complex
      const isCorrect = validateComplexAnswer(complexProblem, playerAnswer)
      const updatedPatient = applyStageResult(state.patient, complexProblem, playerAnswer)
      const pointsEarned = isCorrect ? POINTS_PER_STAGE : 0
      const nextStage = (state.currentStage + 1) as 2 | 3 | 4 | 5

      const newSnapshots = [...state.bandSnapshots]
      if (newSnapshots.length <= state.currentStage) {
        newSnapshots.push(clonePatient(updatedPatient))
      } else {
        newSnapshots[state.currentStage] = clonePatient(updatedPatient)
      }

      const newProblems = [...state.problems]
      if (nextStage === 4) {
        newProblems[3] = buildStage4Problem(updatedPatient.bands)
      }

      return {
        ...state,
        patient: updatedPatient,
        problems: newProblems,
        answers: [
          ...state.answers,
          {
            stage: state.currentStage,
            isCorrect,
            playerAnswer,
            pointsEarned,
          },
        ],
        score: state.score + pointsEarned,
        currentStage: nextStage,
        bandSnapshots: newSnapshots,
      }
    }

    case 'SUBMIT_DIAGNOSIS': {
      if (
        state.currentStage !== 5 ||
        !state.diagnosisResult ||
        state.diagnosisResult.playerChoice !== null
      ) {
        return state
      }

      const playerChoice = action.payload
      const isCorrect = playerChoice === state.diagnosisResult.correctDiagnosis
      const pointsEarned = isCorrect ? POINTS_PER_STAGE : 0

      return {
        ...state,
        score: state.score + pointsEarned,
        diagnosisResult: {
          ...state.diagnosisResult,
          playerChoice,
          isCorrect,
        },
      }
    }

    case 'RESET_GAME': {
      return initialGameState
    }

    default:
      return state
  }
}
