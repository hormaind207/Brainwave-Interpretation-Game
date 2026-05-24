import { useRef } from 'react'
import { motion } from 'framer-motion'
import type { Screen } from '../types'
import { useSound } from '../audio'
import { useGame, useWaveform, PATIENT_A } from '../game'
import { btnSecondary, textMuted, textTitle } from '../lib/themeClasses'

interface Props {
  onNavigate: (screen: Screen) => void
  game: ReturnType<typeof useGame>
}

export default function HomeScreen({ onNavigate, game }: Props) {
  const { play } = useSound()
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useWaveform({ canvasRef, patient: PATIENT_A, currentStage: 1 })

  return (
    <div className="relative h-svh max-h-svh flex flex-col items-center justify-center px-6 overflow-hidden">
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-20 -left-20 w-[480px] h-[480px] rounded-full bg-[#ffd6e8] dark:bg-[#5a2848] opacity-30 dark:opacity-20 blur-3xl" />
        <div className="absolute top-1/3 -right-24 w-[400px] h-[400px] rounded-full bg-[#dcd0ff] dark:bg-[#3a2860] opacity-25 dark:opacity-20 blur-3xl" />
        <div className="absolute -bottom-16 left-1/4 w-[360px] h-[360px] rounded-full bg-[#c8f0e4] dark:bg-[#1e4840] opacity-25 dark:opacity-20 blur-3xl" />
      </div>

      <motion.div
        className="relative z-10 flex flex-col items-center gap-6 md:gap-8 text-center max-w-2xl"
        initial={{ opacity: 0, y: 32 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7 }}
      >
        <div className="flex flex-col gap-3">
          <h1 className={`text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold tracking-tight leading-none ${textTitle}`}>
            뇌파 해독 게임
          </h1>
          <p className={`text-base leading-relaxed mt-2 ${textMuted}`}>
            복소수 연산으로 뒤섞인 뇌파를 분리하고
            <br />
            환자의 뇌 상태를 진단하세요.
          </p>
        </div>

        <motion.div
          className="relative w-full h-24 md:h-32 rounded-2xl bg-[#16121e] border border-[#2e2848] shadow-xl overflow-hidden"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4, duration: 0.6 }}
        >
          <div
            className="absolute inset-0 opacity-[0.07]"
            style={{
              backgroundImage:
                'linear-gradient(#c4a8f8 1px, transparent 1px), linear-gradient(90deg, #c4a8f8 1px, transparent 1px)',
              backgroundSize: '36px 36px',
            }}
          />
          <canvas ref={canvasRef} className="absolute inset-0 block w-full h-full" />
        </motion.div>

        <div className="flex flex-col gap-4 w-full max-w-xs">
          <motion.button
            onClick={() => {
              play('click')
              onNavigate('tutorial')
            }}
            className="w-full py-4 rounded-2xl bg-[#8b68d4] hover:bg-[#7558c4] text-white font-semibold text-lg shadow-lg shadow-[#8b68d4]/25 transition-colors"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            설명 시작
          </motion.button>

          <motion.button
            onClick={() => {
              play('click')
              game.startGame()
              play('stage')
              onNavigate('game')
            }}
            className={`w-full py-3.5 rounded-2xl font-semibold text-base shadow-sm transition-colors ${btnSecondary}`}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            설명 건너뛰기
          </motion.button>
        </div>

        <motion.div
          className={`flex items-center gap-2 text-xs ${textMuted} opacity-70`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
        >
          <span className="w-1.5 h-1.5 rounded-full bg-[#6ec4b0]" />
          <span>복소수 연산</span>
          <span className="w-1.5 h-1.5 rounded-full bg-[#9888d0]" />
          <span>EEG 뇌파 분석</span>
        </motion.div>
      </motion.div>
    </div>
  )
}
