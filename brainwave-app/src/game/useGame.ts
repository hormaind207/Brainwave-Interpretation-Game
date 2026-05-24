import { useReducer, useCallback } from 'react'
import { gameReducer, initialGameState } from './gameReducer'
import type { Complex } from './types'

export function useGame() {
  const [state, dispatch] = useReducer(gameReducer, initialGameState)

  const startGame = useCallback(() => {
    dispatch({ type: 'START_GAME' })
  }, [])

  const submitAnswer = useCallback((answer: Complex | string[]) => {
    dispatch({ type: 'SUBMIT_ANSWER', payload: answer })
  }, [])

  const submitDiagnosis = useCallback((choice: string) => {
    dispatch({ type: 'SUBMIT_DIAGNOSIS', payload: choice })
  }, [])

  const goBack = useCallback(() => {
    dispatch({ type: 'GO_BACK' })
  }, [])

  const resetGame = useCallback(() => {
    dispatch({ type: 'RESET_GAME' })
  }, [])

  return {
    state,
    startGame,
    submitAnswer,
    submitDiagnosis,
    goBack,
    resetGame,
  }
}
