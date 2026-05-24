import { useState, useEffect, useRef, useCallback, type ReactNode } from 'react'
import { motion } from 'framer-motion'
import { ChevronRight, ChevronLeft, HelpCircle, BarChart2 } from 'lucide-react'
import type { Screen } from '../types'
import {
  useGame,
  useWaveform,
  BAND_ORDER,
  BAND_META,
  magnitude,
  formatMagnitudeRadical,
  parseMathExpression,
  magnitudeFromRadical,
  validateComplexAnswer,
  validateAbsoluteValues,
  type AbsoluteValueProblem,
  type BandId,
  type Complex,
  type StageProblem,
  type ComplexProblem,
} from '../game'
import {
  btnOption,
  chipSoft,
  inputSurface,
  panelSurface,
  problemBox,
  progressTrack,
  shellHeader,
  textBody,
  textMuted,
  textTitle,
} from '../lib/themeClasses'
import { useSound } from '../audio'

interface Props {
  onNavigate: (screen: Screen) => void
  game: ReturnType<typeof useGame>
}

const BANDS_UI = BAND_ORDER.map((id) => ({
  id,
  label: BAND_META[id].label,
  color: BAND_META[id].color,
}))

const STAGE_HINTS: Record<number, string> = {
  1: '실수부끼리, 허수부끼리 따로 더하세요.',
  2: '각 성분에서 해당 성분을 빼세요.',
  3: '실수 k를 곱하면 a+bi → ka+kbi',
  4: '|z| = √(a²+b²). √ 표기로 정확히 입력하세요. (소수 불가)',
}

const DIAGNOSIS_OPTIONS = BAND_ORDER.map((id) => ({
  bandId: id,
  label: BAND_META[id].diagnosisId,
  color: BAND_META[id].color,
  greek: BAND_META[id].greekLetter,
}))

const EMPTY_STAGE4_INPUTS = Object.fromEntries(
  BAND_ORDER.map((id) => [id, '']),
) as Record<BandId, string>

const CANVAS_CLASS =
  'relative mx-4 lg:mx-6 mt-3 lg:mt-4 rounded-2xl bg-[#16121e] border border-[#2e2848] shadow-xl overflow-hidden shrink-0 h-[clamp(9rem,22vh,13rem)] lg:h-[clamp(10rem,24vh,14rem)]'

const CANVAS_DIAGNOSIS_CLASS =
  'relative mx-4 lg:mx-6 mt-3 lg:mt-4 rounded-2xl bg-[#16121e] border border-[#2e2848] shadow-xl overflow-hidden shrink-0 h-[clamp(13rem,34vh,20rem)] sm:h-[clamp(15rem,38vh,22rem)] lg:h-[clamp(17rem,42vh,26rem)]'

const PANEL_WRAP_CLASS = 'mx-4 lg:mx-6 mt-2 lg:mt-3 rounded-2xl p-3 lg:p-4 shadow-sm'

interface AnswerInputsProps {
  problem: StageProblem
  patient: ReturnType<typeof useGame>['state']['patient']
  feedback: { isCorrect: boolean } | null
  disabled: boolean
  onSubmit: (answer: Complex | string[]) => void
  onStage4InputChange?: (values: Record<BandId, string>) => void
}

function AnswerInputs({
  problem,
  patient,
  feedback,
  disabled,
  onSubmit,
  onStage4InputChange,
}: AnswerInputsProps) {
  const { play } = useSound()
  const [reStr, setReStr] = useState('')
  const [imStr, setImStr] = useState('')
  const [absValues, setAbsValues] = useState(() => ({ ...EMPTY_STAGE4_INPUTS }))

  const isStage4 = problem.operation === 'absolute_value'

  useEffect(() => {
    onStage4InputChange?.(absValues)
  }, [absValues, onStage4InputChange])

  const insertSqrt = (bandId: BandId) => {
    play('click')
    setAbsValues((prev) => {
      const cur = prev[bandId] ?? ''
      const next = cur.includes('√') ? cur : cur ? `${cur}√` : '√'
      return { ...prev, [bandId]: next }
    })
  }

  const handleSubmit = () => {
    if (isStage4) {
      onSubmit(BAND_ORDER.map((id) => absValues[id] ?? ''))
    } else {
      onSubmit({ re: parseInt(reStr, 10) || 0, im: parseInt(imStr, 10) || 0 })
    }
  }

  return (
    <motion.div className="flex flex-col gap-3">
      {!isStage4 ? (
        <div className="flex flex-col gap-2 sm:flex-row sm:items-stretch">
          <div className="flex min-w-0 items-center gap-1.5 sm:flex-1">
            <input
              type="number"
              placeholder="실수부 a"
              value={reStr}
              disabled={disabled}
              onChange={(e) => setReStr(e.target.value)}
              className={`min-w-0 flex-1 px-3 sm:px-4 py-2.5 rounded-xl text-sm font-mono focus:outline-none focus:ring-2 focus:ring-[#8b68d4]/25 disabled:opacity-50 ${inputSurface}`}
            />
            <span className={`${textMuted} font-bold text-lg select-none shrink-0`}>+</span>
            <input
              type="number"
              placeholder="허수부 b"
              value={imStr}
              disabled={disabled}
              onChange={(e) => setImStr(e.target.value)}
              className={`min-w-0 flex-1 px-3 sm:px-4 py-2.5 rounded-xl text-sm font-mono focus:outline-none focus:ring-2 focus:ring-[#8b68d4]/25 disabled:opacity-50 ${inputSurface}`}
            />
            <span className={`${textMuted} font-bold text-sm select-none shrink-0`}>i</span>
          </div>
          <button
            onClick={handleSubmit}
            disabled={disabled}
            className="flex w-full shrink-0 items-center justify-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#8b68d4] text-white font-semibold text-sm hover:bg-[#7558c4] transition-colors disabled:opacity-50 sm:w-auto"
          >
            제출
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2">
            {BAND_ORDER.map((bandId) => {
              const c = patient.bands[bandId]
              return (
                <div key={bandId} className="flex flex-col gap-1.5">
                  <span
                    className="text-[10px] text-center font-bold font-mono"
                    style={{ color: BAND_META[bandId].color }}
                  >
                    {BAND_META[bandId].greekLetter} ({c.re}{c.im >= 0 ? '+' : ''}
                    {c.im}i)
                  </span>
                  <div className="flex gap-1">
                    <input
                      type="text"
                      placeholder="|z|"
                      value={absValues[bandId]}
                      disabled={disabled}
                      onChange={(e) =>
                        setAbsValues((prev) => ({ ...prev, [bandId]: e.target.value }))
                      }
                      className={`flex-1 min-w-0 px-1 py-2 rounded-lg text-center text-sm font-mono focus:outline-none focus:ring-2 focus:ring-[#8b68d4]/25 disabled:opacity-50 ${inputSurface}`}
                    />
                    <button
                      type="button"
                      disabled={disabled}
                      onClick={() => insertSqrt(bandId)}
                      className="px-2 py-2 rounded-lg border border-[#d8cdf8] bg-[#f4f0ff] text-[#8b68d4] font-bold text-sm hover:bg-[#ede5f8] disabled:opacity-50"
                      title="√ 입력"
                    >
                      √
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
          <p className={`text-xs text-center ${textMuted}`}>
            예: 5, √25, √12, 2√3 — 소수(3.46 등)는 오답 처리됩니다
          </p>
          <button
            onClick={handleSubmit}
            disabled={disabled}
            className="flex items-center justify-center gap-1.5 px-5 py-3 rounded-xl bg-[#8b68d4] text-white font-semibold text-sm hover:bg-[#7558c4] transition-colors w-full disabled:opacity-50"
          >
            전체 제출
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {feedback && !isStage4 && (
        <p
          className={`text-sm rounded-xl px-4 py-2.5 text-center font-medium ${
            feedback.isCorrect
              ? 'text-[#2a7a68] bg-[#eefaf6] border border-[#b8e8da]'
              : 'text-[#a03858] bg-[#fff0f5] border border-[#d880a0]/40'
          }`}
        >
          {feedback.isCorrect ? '정답입니다!' : '오답입니다! 파형이 왜곡됩니다.'}
        </p>
      )}
    </motion.div>
  )
}

function ProblemPanel({
  stage,
  problem,
  patient,
  feedback,
  inputDisabled,
  onSubmit,
  onStage4InputChange,
}: {
  stage: number
  problem: StageProblem
  patient: ReturnType<typeof useGame>['state']['patient']
  feedback: { isCorrect: boolean } | null
  inputDisabled: boolean
  onSubmit: (answer: Complex | string[]) => void
  onStage4InputChange?: (values: Record<BandId, string>) => void
}) {
  const { play } = useSound()
  const [showHint, setShowHint] = useState(false)
  const isStage4 = problem.operation === 'absolute_value'

  return (
    <motion.div
      className={`${PANEL_WRAP_CLASS} ${panelSurface}`}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.15, duration: 0.4 }}
    >
      <div className="flex justify-end mb-1 lg:mb-2">
        <button
          onClick={() => {
            play('click')
            setShowHint((v) => !v)
          }}
          className={`flex items-center gap-1 px-2 py-1 rounded-lg text-xs transition-colors ${
            showHint
              ? 'bg-[#f4f0ff] dark:bg-[#2a2438] text-[#8b68d4]'
              : `${textMuted} hover:bg-[#f4f0ff] dark:hover:bg-[#2a2438]`
          }`}
        >
          <HelpCircle className="w-3.5 h-3.5" />
          힌트
        </button>
      </div>

      {showHint && (
        <motion.div
          className={`mb-2 lg:mb-3 rounded-xl px-4 py-3 ${chipSoft}`}
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
        >
          <p className="text-xs font-semibold text-[#8b68d4] mb-1">힌트</p>
          <p className={`text-sm ${textBody}`}>{STAGE_HINTS[stage]}</p>
        </motion.div>
      )}

      <div className="flex items-center gap-2 mb-2 lg:mb-3">
        <span className="text-xs font-semibold tracking-widest text-[#8b68d4]">문제</span>
        <span
          className={`text-xs rounded-full px-2.5 py-0.5 border font-medium text-[#5040a0] dark:text-[#c4b5dc] ${chipSoft}`}
        >
          {isStage4 ? '절댓값' : '복소수 연산'}
        </span>
      </div>

      <div className={`rounded-xl px-4 py-3 lg:px-5 lg:py-4 mb-2 lg:mb-3 ${problemBox}`}>
        <p className={`text-sm text-center mb-2 lg:mb-3 ${textBody}`}>{problem.description}</p>
        {!isStage4 && (
          <div
            className={`min-h-8 rounded-lg bg-[#ede5f8]/50 dark:bg-[#3d3558]/50 flex items-center justify-center p-2 text-center font-mono font-bold text-sm ${textBody}`}
          >
            {problem.operation === 'addition' &&
              `(${problem.operandA.re} + ${problem.operandA.im}i) + (${problem.operandB?.re} + ${problem.operandB?.im}i) = ?`}
            {problem.operation === 'subtraction' &&
              `(${problem.operandA.re} + ${problem.operandA.im}i) - (${problem.operandB?.re} + ${problem.operandB?.im}i) = ?`}
            {problem.operation === 'scalar_multiplication' &&
              `${problem.scalar} × (${problem.operandA.re} + ${problem.operandA.im}i) = ?`}
          </div>
        )}
      </div>

      <AnswerInputs
        problem={problem}
        patient={patient}
        feedback={feedback}
        disabled={inputDisabled}
        onSubmit={onSubmit}
        onStage4InputChange={onStage4InputChange}
      />
    </motion.div>
  )
}

function DiagnosisPanel({
  onSelect,
}: {
  onSelect: (diagnosis: string) => void
}) {
  return (
    <motion.div
      className={`${PANEL_WRAP_CLASS} ${panelSurface}`}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <h3 className={`text-sm font-semibold mb-2 ${textTitle}`}>최종 진단</h3>
      <p className={`text-xs mb-2 lg:mb-3 leading-relaxed ${textMuted}`}>
        분리된 뇌파를 보고 환자의 뇌 상태를 선택하세요. 파형과 대역 세기를 참고하세요.
      </p>
      <div className="flex flex-col gap-2">
        {DIAGNOSIS_OPTIONS.map((opt) => (
          <button
            key={opt.bandId}
            onClick={() => onSelect(opt.label)}
            className={`w-full py-3.5 px-4 rounded-xl text-sm font-semibold flex items-center gap-3 ${btnOption} ${textTitle}`}
          >
            <span className="w-6 text-center font-mono font-bold" style={{ color: opt.color }}>
              {opt.greek}
            </span>
            {opt.label}
          </button>
        ))}
      </div>
    </motion.div>
  )
}

function GameHeader({
  onBack,
  backLabel,
  progressPercent,
  children,
  trailing,
}: {
  onBack: () => void
  backLabel: string
  progressPercent?: number
  children: ReactNode
  trailing?: ReactNode
}) {
  return (
    <div className={`shrink-0 px-4 lg:px-6 py-3 lg:py-4 ${shellHeader}`}>
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2 lg:gap-3">
          <button
            onClick={onBack}
            className={`flex shrink-0 items-center gap-1 text-sm ${textBody} hover:opacity-80`}
          >
            <ChevronLeft className="w-4 h-4" />
            {backLabel}
          </button>
          {children}
        </div>
        {trailing}
      </div>
      {progressPercent !== undefined && (
        <div className={`mt-2 h-1.5 rounded-full overflow-hidden ${progressTrack}`}>
          <motion.div
            className="h-full bg-[#8b68d4]"
            animate={{ width: `${progressPercent}%` }}
            transition={{ duration: 0.5 }}
          />
        </div>
      )}
    </div>
  )
}

export default function GameScreen({ onNavigate, game }: Props) {
  const { state, submitAnswer, submitDiagnosis, goBack } = game
  const { play } = useSound()
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [localFeedback, setLocalFeedback] = useState<{ isCorrect: boolean } | null>(null)
  const [inputDisabled, setInputDisabled] = useState(false)
  const [stage4Inputs, setStage4Inputs] = useState(() => ({ ...EMPTY_STAGE4_INPUTS }))

  useWaveform({
    canvasRef,
    patient: state.patient,
    currentStage: state.currentStage,
    displayMagnitudes:
      state.currentStage >= 5 ? state.playerReportedMagnitudes : null,
  })

  const handleBack = () => {
    if (state.currentStage === 1) {
      onNavigate('home')
      return
    }
    goBack()
  }

  const handleSubmitWithFeedback = useCallback(
    (answer: Complex | string[]) => {
      const problem = state.problems[state.currentStage - 1]
      if (!problem) return

      play('submit')

      if (problem.operation === 'absolute_value') {
        const absProblem = problem as AbsoluteValueProblem
        const inputs = answer as string[]
        const bandResults = validateAbsoluteValues(absProblem, inputs)
        const allCorrect = bandResults.every(Boolean)
        play(allCorrect ? 'correct' : 'wrong')
        if (allCorrect) setTimeout(() => play('stage'), 280)
        submitAnswer(answer)
        return
      }

      const isCorrect = validateComplexAnswer(problem as ComplexProblem, answer as Complex)
      play(isCorrect ? 'correct' : 'wrong')
      if (isCorrect) setTimeout(() => play('stage'), 280)
      setLocalFeedback({ isCorrect })
      setInputDisabled(true)

      setTimeout(() => {
        submitAnswer(answer)
        setLocalFeedback(null)
        setInputDisabled(false)
      }, 800)
    },
    [state.problems, state.currentStage, submitAnswer, play],
  )

  const handleDiagnosis = (choice: string) => {
    play('click')
    play('submit')
    submitDiagnosis(choice)
    onNavigate('result')
  }

  const handleBackWithSound = () => {
    play('click')
    handleBack()
  }

  if (state.currentStage === 5) {
    if (!state.diagnosisResult) return null

    return (
      <div className="h-svh max-h-svh flex flex-col overflow-hidden">
        <GameHeader
          onBack={handleBackWithSound}
          backLabel="뒤로"
          trailing={
            <span className={`text-xs font-bold shrink-0 ${textTitle}`}>점수 {state.score}</span>
          }
        >
          <span className={`text-sm lg:text-base font-bold truncate ${textTitle}`}>
            뇌파 해독 게임
          </span>
          <span className="text-xs bg-[#f4f0ff] dark:bg-[#2a2438] text-[#8b68d4] rounded-full px-2.5 py-0.5 font-semibold shrink-0">
            진단
          </span>
        </GameHeader>

        <div className="flex-1 min-h-0 overflow-y-auto">
          <div className="flex flex-col lg:flex-row gap-0 pb-6">
            <div className="flex-1 flex flex-col min-w-0">
              <motion.div className={CANVAS_DIAGNOSIS_CLASS}>
                <canvas ref={canvasRef} className="absolute inset-0 block w-full h-full" />
                <div className="absolute top-3 left-4 flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-[#9888d0]/50" />
                  <span className="text-[10px] font-mono text-[#9888d0]/45 tracking-wide">
                    뇌파 모니터
                  </span>
                </div>
              </motion.div>
              <DiagnosisPanel onSelect={handleDiagnosis} />
            </div>

            <BandPanel
              patient={state.patient}
              currentStage={5}
              reportedMags={state.playerReportedMagnitudes}
            />
          </div>
        </div>
      </div>
    )
  }

  const problem = state.problems[state.currentStage - 1]
  if (!problem) return null

  const progressPercent = ((state.currentStage - 1) / 4) * 100

  return (
    <div className="h-svh max-h-svh flex flex-col overflow-hidden">
      <GameHeader
        onBack={handleBackWithSound}
        backLabel={state.currentStage === 1 ? '홈' : '뒤로'}
        progressPercent={progressPercent}
        trailing={
          <div className={`flex shrink-0 items-center gap-1.5 rounded-full px-2.5 lg:px-3 py-1 border ${chipSoft}`}>
            <span className={`text-xs ${textMuted}`}>점수</span>
            <span className={`text-xs font-bold ${textTitle}`}>{state.score}</span>
          </div>
        }
      >
        <span className={`text-sm lg:text-base font-bold truncate ${textTitle}`}>뇌파 해독 게임</span>
        <div className={`flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 ${chipSoft}`}>
          <span className={`text-xs font-semibold ${textBody}`}>스테이지</span>
          <span className="text-xs font-bold text-[#8b68d4]">{state.currentStage} / 4</span>
        </div>
      </GameHeader>

      <div className="flex-1 min-h-0 flex flex-col lg:flex-row overflow-hidden">
        <div className="flex-1 min-h-0 flex flex-col min-w-0 overflow-y-auto lg:overflow-hidden">
          <motion.div className={CANVAS_CLASS}>
            <canvas ref={canvasRef} className="absolute inset-0 block w-full h-full" />
            <div className="absolute top-3 left-4 flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-[#9888d0]/50" />
              <span className="text-[10px] font-mono text-[#9888d0]/45 tracking-wide">
                뇌파 모니터
              </span>
            </div>
          </motion.div>

          <div className="flex-1 min-h-0 lg:overflow-y-auto">
            <ProblemPanel
              key={state.currentStage}
              stage={state.currentStage}
              problem={problem}
              patient={state.patient}
              feedback={localFeedback}
              inputDisabled={inputDisabled}
              onSubmit={handleSubmitWithFeedback}
              onStage4InputChange={state.currentStage === 4 ? setStage4Inputs : undefined}
            />
          </div>
        </div>

        <BandPanel
          patient={state.patient}
          currentStage={state.currentStage}
          stage4Inputs={stage4Inputs}
        />
      </div>
    </div>
  )
}

function BandPanel({
  patient,
  currentStage,
  stage4Inputs = EMPTY_STAGE4_INPUTS,
  reportedMags = null,
}: {
  patient: ReturnType<typeof useGame>['state']['patient']
  currentStage: number
  stage4Inputs?: Record<BandId, string>
  reportedMags?: Record<BandId, number> | null
}) {
  const isStage4 = currentStage === 4
  const isDiagnosis = currentStage >= 5

  const getDisplayMag = (bandId: BandId): { label: string; value: number } => {
    if (isDiagnosis && reportedMags) {
      const v = reportedMags[bandId as keyof typeof reportedMags] ?? 0
      return { label: formatMagnitudeRadical(v), value: v }
    }
    if (isStage4) {
      const raw = stage4Inputs[bandId]?.trim()
      if (!raw) return { label: '—', value: 0 }
      const parsed = parseMathExpression(raw)
      if (parsed) {
        return { label: raw, value: magnitudeFromRadical(parsed) }
      }
      return { label: raw, value: 0 }
    }
    const mag = magnitude(patient.bands[bandId as keyof typeof patient.bands])
    return { label: formatMagnitudeRadical(mag), value: mag }
  }

  const displayMags = BAND_ORDER.map((id) => getDisplayMag(id))
  const panelMax = Math.max(...displayMags.map((d) => d.value), 1)

  return (
    <motion.div
      className={`mx-4 lg:mx-0 lg:w-64 lg:mr-6 mb-4 lg:mb-0 lg:mt-0 shrink-0 rounded-2xl p-3 lg:p-4 shadow-sm flex flex-col gap-2 lg:gap-3 ${panelSurface}`}
      initial={{ opacity: 0, x: 16 }}
      animate={{ opacity: 1, x: 0 }}
    >
      <div className="flex items-center gap-2">
        <BarChart2 className="w-4 h-4 text-[#8b68d4]" />
        <span className={`text-sm font-semibold ${textTitle}`}>대역 세기 (|z|)</span>
      </div>
      <p className={`text-xs -mt-2 ${textMuted}`}>
        {isDiagnosis
          ? 'Stage 4에 입력한 |z| 값 (진단 참고용)'
          : isStage4
            ? '입력한 값만 표시됩니다 (정답 미표시)'
            : '각 대역의 현재 절댓값 크기'}
      </p>

      <div className="flex flex-col gap-2 lg:gap-3">
        {BANDS_UI.map((band, i) => {
          const { label, value } = displayMags[i]
          return (
            <div key={band.id} className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <div className="w-2 h-2 rounded-full" style={{ backgroundColor: band.color }} />
                  <span className={`text-xs font-semibold font-mono ${textTitle}`}>
                    {band.label}
                  </span>
                </div>
                <span className={`text-[10px] font-mono font-bold ${textBody}`}>|z| = {label}</span>
              </div>
              <div className={`h-2 rounded-full overflow-hidden ${progressTrack}`}>
                <motion.div
                  className="h-full rounded-full"
                  style={{ backgroundColor: band.color }}
                  animate={{ width: `${(value / panelMax) * 100}%` }}
                  transition={{ duration: 0.35 }}
                />
              </div>
            </div>
          )
        })}
      </div>
    </motion.div>
  )
}
