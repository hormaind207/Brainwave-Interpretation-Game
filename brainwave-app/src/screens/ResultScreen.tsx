import { useRef, useEffect } from 'react'
import { motion } from 'framer-motion'
import { RotateCcw, Home, Brain, CheckCircle, XCircle } from 'lucide-react'
import type { Screen } from '../types'
import {
  useGame,
  useWaveform,
  BAND_ORDER,
  BAND_META,
  formatMagnitudeRadical,
  type DiagnosisResult,
  type Patient,
} from '../game'
import { useTheme } from '../theme/ThemeProvider'
import { useSound } from '../audio'
import {
  btnGhost,
  panelSurface,
  shellHeader,
  textBody,
  textMuted,
  textTitle,
} from '../lib/themeClasses'

interface Props {
  onNavigate: (screen: Screen) => void
  game: ReturnType<typeof useGame>
}

function buildResultCards(diag: DiagnosisResult, patient: Patient, isDark: boolean) {
  const dominantMeta = BAND_META[diag.dominantBand]
  const dominantComplex = patient.bands[diag.dominantBand]
  const dominantMag = Math.round(
    diag.magnitudes.find((m) => m.bandId === diag.dominantBand)!.magnitude,
  )
  const imSign = dominantComplex.im >= 0 ? '+' : ''

  return [
    {
      title: '진단 요약',
      content: `이 환자의 신경파를 분석한 결과, 가장 강한 신호는 ${dominantMeta.label}(|z|=${dominantMag})이며, 이는 「${dominantMeta.diagnosisId}」 상태를 나타냅니다.`,
      color: '#5bb8a2',
      bg: isDark ? '#1a2824' : '#eefaf6',
      border: isDark ? '#2a5048' : '#b8e8da',
    },
    {
      title: '복소수 해석',
      content: `우세 대역 ${dominantMeta.label}의 최종 신호는 ${dominantComplex.re}${imSign}${dominantComplex.im}i이고 |z|=${dominantMag}입니다. 4단계 연산으로 신경파를 분리했습니다.`,
      color: '#70b8d8',
      bg: isDark ? '#1a2428' : '#f0f8fb',
      border: isDark ? '#2a4050' : '#c4dff0',
    },
    {
      title: '신경 활동 상태',
      content: `이 환자의 신경 활동은 「${dominantMeta.brainState}」 상태와 유사합니다. 「${dominantMeta.diagnosisId}」 진단을 통해 집중·휴식 패턴을 추론할 수 있습니다.`,
      color: '#8b68d4',
      bg: isDark ? '#221e2e' : '#f4f0ff',
      border: isDark ? '#4a4060' : '#d8cdf8',
    },
  ]
}

export default function ResultScreen({ onNavigate, game }: Props) {
  const { state, resetGame, startGame } = game
  const { theme } = useTheme()
  const { play } = useSound()
  const isDark = theme === 'dark'
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const resultSoundPlayed = useRef(false)

  useWaveform({ canvasRef, patient: state.patient, currentStage: 5 })

  const diag = state.diagnosisResult

  useEffect(() => {
    if (!diag || diag.playerChoice === null) onNavigate('game')
  }, [diag, onNavigate])

  useEffect(() => {
    if (!diag || resultSoundPlayed.current) return
    resultSoundPlayed.current = true
    play(diag.isCorrect ? 'success' : 'fail')
  }, [diag, play])

  if (!diag || diag.playerChoice === null) return null

  const resultCards = buildResultCards(diag, state.patient, isDark)

  return (
    <motion.div className="h-svh max-h-svh flex flex-col overflow-hidden">
      <motion.div className={`shrink-0 px-3 sm:px-4 md:px-8 py-3 md:py-5 ${shellHeader}`}>
        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
          <div className="flex min-w-0 items-center gap-1.5 sm:gap-2">
            <Brain className="w-4 h-4 sm:w-5 sm:h-5 shrink-0 text-[#8b68d4]" />
            <span className={`text-sm sm:text-base font-bold whitespace-nowrap shrink-0 ${textTitle}`}>
              해독 결과
            </span>
            <span className="text-[11px] sm:text-xs bg-[#eefaf6] dark:bg-[#1a2824] border border-[#b8e8da] dark:border-[#2a5048] text-[#2a7a68] dark:text-[#6ec4b0] rounded-full px-2 py-0.5 sm:px-2.5 font-semibold truncate max-w-[min(11rem,42vw)] sm:max-w-[14rem]">
              {diag.playerChoice}
            </span>
            {diag.isCorrect ? (
              <CheckCircle className="w-4 h-4 sm:w-5 sm:h-5 shrink-0 text-[#5bb8a2]" />
            ) : (
              <XCircle className="w-4 h-4 sm:w-5 sm:h-5 shrink-0 text-[#d880a0]" />
            )}
          </div>
          <div className="flex gap-2 shrink-0">
            <button
              onClick={() => {
                play('click')
                resetGame()
                startGame()
                play('stage')
                onNavigate('game')
              }}
              className={`flex flex-1 sm:flex-none items-center justify-center gap-1 px-3 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-medium whitespace-nowrap transition-colors ${btnGhost}`}
            >
              <RotateCcw className="w-3.5 h-3.5 shrink-0" />
              다시 도전
            </button>
            <button
              onClick={() => {
                play('click')
                resetGame()
                onNavigate('home')
              }}
              className="flex flex-1 sm:flex-none items-center justify-center gap-1 px-3 sm:px-4 py-2 rounded-xl bg-[#8b68d4] hover:bg-[#7558c4] text-white text-xs sm:text-sm font-medium whitespace-nowrap transition-colors shadow-md shadow-[#8b68d4]/20"
            >
              <Home className="w-3.5 h-3.5 shrink-0" />
              홈으로
            </button>
          </div>
        </div>
      </motion.div>

      <div className="flex-1 min-h-0 overflow-y-auto">
        <div className="px-4 md:px-8 py-6 md:py-8 pb-10 max-w-6xl mx-auto w-full flex flex-col gap-6 md:gap-8">
          <motion.div
            className="relative rounded-2xl bg-[#16121e] border border-[#2e2848] shadow-xl overflow-hidden min-h-[300px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <canvas ref={canvasRef} className="absolute inset-0 block w-full h-full min-h-[300px]" />
            <div className="absolute top-3 left-4 flex items-center gap-1.5">
              <div className="w-2 h-2 rounded-full bg-[#6ec4b0]/70" />
              <span className="text-[10px] font-mono text-[#6ec4b0]/50">5채널 신경파 분리 완료</span>
            </div>
          </motion.div>

          <div className={`flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 rounded-2xl px-6 md:px-8 py-6 shadow-sm ${panelSurface}`}>
            <div className="flex flex-col gap-1">
              <span className="text-xs font-semibold tracking-widest text-[#8b68d4]">
                최종 점수 (100점 만점)
              </span>
              <span className={`text-5xl font-bold font-mono ${textTitle}`}>{state.score}</span>
              <span className={`text-sm mt-1 ${textMuted}`}>
                {diag.isCorrect
                  ? '정답입니다! 보너스 20점 획득'
                  : '오답입니다. 정답: ' + diag.correctDiagnosis}
              </span>
            </div>

            <div className="flex flex-col items-start sm:items-end gap-2.5">
              <div className="flex gap-2">
                {state.answers.map((ans, i) => (
                  <div
                    key={i}
                    className={`w-8 h-8 rounded-full flex items-center justify-center shadow-sm ${ans.isCorrect ? 'bg-[#5bb8a2]' : 'bg-[#d880a0]'}`}
                    title={`${ans.stage}단계`}
                  >
                    <span className="text-white text-sm font-bold">{ans.isCorrect ? 'O' : 'X'}</span>
                  </div>
                ))}
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center shadow-sm ${diag.isCorrect ? 'bg-[#5bb8a2]' : 'bg-[#d880a0]'}`}
                  title="최종 진단"
                >
                  <span className="text-white text-sm font-bold">{diag.isCorrect ? 'O' : 'X'}</span>
                </div>
              </div>
              <span className={`text-xs font-medium ${textMuted}`}>단계 4개 + 최종 진단</span>
            </div>
          </div>

          <div>
            <h3 className={`text-sm font-semibold mb-3 ${textTitle}`}>각 대역별 |z|</h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
              {BAND_ORDER.map((bandId) => {
                const mag = diag.magnitudes.find((m) => m.bandId === bandId)!.magnitude
                const meta = BAND_META[bandId]
                const isDominant = bandId === diag.dominantBand
                return (
                  <motion.div
                    key={bandId}
                    className={`rounded-xl border p-4 shadow-sm text-center ${isDominant ? 'ring-2 ring-[#8b68d4]/30' : ''}`}
                    style={{
                      backgroundColor: `${meta.color}15`,
                      borderColor: isDominant ? meta.color : isDark ? '#3d3558' : '#ede5f8',
                    }}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                  >
                    <span
                      className="text-2xl font-bold font-mono block mb-1"
                      style={{ color: meta.color }}
                    >
                      {meta.greekLetter}
                    </span>
                    <span className={`text-xs font-semibold block mb-1 ${textTitle}`}>
                      {meta.label}
                    </span>
                    <span className={`text-xs block mb-2 ${textBody}`}>{meta.brainState}</span>
                    <span className={`text-lg font-bold font-mono ${textTitle}`}>
                      |z| = {formatMagnitudeRadical(mag)}
                    </span>
                    {isDominant && (
                      <span className="text-[10px] text-[#8b68d4] font-semibold block mt-1">
                        우세
                      </span>
                    )}
                  </motion.div>
                )
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {resultCards.map((card, i) => (
              <motion.div
                key={card.title}
                className="rounded-2xl border p-5 shadow-sm"
                style={{ backgroundColor: card.bg, borderColor: card.border }}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.15 + i * 0.1 }}
              >
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: card.color }} />
                  <span className={`text-sm font-bold ${textTitle}`}>{card.title}</span>
                </div>
                <p className={`text-sm leading-relaxed opacity-85 ${textBody}`}>{card.content}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </motion.div>
  )
}
