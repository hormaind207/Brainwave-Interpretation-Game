import { useState, useEffect, type JSX } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import type { Screen } from '../types'
import { useSound } from '../audio'
import { useGame, BAND_ORDER, BAND_META } from '../game'
import {
  btnGhost,
  cardHighlight,
  cardSurface,
  shellFooter,
  shellHeader,
  textBody,
  textMuted,
  textTitle,
} from '../lib/themeClasses'

interface Props {
  onNavigate: (screen: Screen) => void
  game: ReturnType<typeof useGame>
}

function ComplexPlaneDiagram() {
  const ox = 160
  const oy = 140
  const u = 22
  const px = ox + 3 * u
  const py = oy - 4 * u

  return (
    <svg viewBox="0 0 320 280" className="w-full h-full" aria-label="복소평면">
      <defs>
        <filter id="complexPointGlow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="3" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      <line x1="40" y1={oy} x2="300" y2={oy} stroke="#9888d0" strokeWidth="1.5" opacity="0.5" />
      <line x1={ox} y1="20" x2={ox} y2="260" stroke="#9888d0" strokeWidth="1.5" opacity="0.5" />
      <polygon points={`295,${oy} 285,${oy - 5} 285,${oy + 5}`} fill="#9888d0" opacity="0.6" />
      <polygon points={`${ox},25 ${ox - 5},35 ${ox + 5},35`} fill="#9888d0" opacity="0.6" />
      <text x="302" y={oy + 8} fill="#c4a8f8" fontSize="11" fontFamily="monospace">
        Re
      </text>
      <text x={ox + 8} y="22" fill="#c4a8f8" fontSize="11" fontFamily="monospace">
        Im
      </text>

      <line x1={ox} y1={oy} x2={px} y2={py} stroke="#e89878" strokeWidth="2.5" />
      <line x1={ox} y1={oy} x2={px} y2={oy} stroke="#6ec4b0" strokeWidth="1.5" strokeDasharray="4" />
      <line x1={px} y1={oy} x2={px} y2={py} stroke="#e89878" strokeWidth="1.5" strokeDasharray="4" />

      <text x={(ox + px) / 2} y={oy + 18} fill="#6ec4b0" fontSize="12" fontFamily="monospace" textAnchor="middle">
        a = 3
      </text>
      <text x={px + 12} y={(oy + py) / 2 + 4} fill="#e89878" fontSize="12" fontFamily="monospace">
        b = 4
      </text>
      <text x={px + 10} y={py - 8} fill="#e89878" fontSize="11" fontFamily="monospace">
        z = a + bi
      </text>

      <motion.circle
        cx={px}
        cy={py}
        fill="#e89878"
        filter="url(#complexPointGlow)"
        animate={{ r: [5, 8, 5], opacity: [0.55, 1, 0.55] }}
        transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
      />
      <circle cx={px} cy={py} r="4" fill="#e89878" />
    </svg>
  )
}

function MagnitudeDiagram() {
  const ox = 50
  const oy = 200
  const u = 22
  const ax = ox + 3 * u
  const ay = oy - 4 * u

  return (
    <svg viewBox="0 0 320 280" className="w-full h-full" aria-label="절댓값">
      <line x1={ox} y1={oy} x2={ax} y2={oy} stroke="#6ec4b0" strokeWidth="2" />
      <line x1={ax} y1={oy} x2={ax} y2={ay} stroke="#e89878" strokeWidth="2" />
      <line x1={ox} y1={oy} x2={ax} y2={ay} stroke="#9888d0" strokeWidth="2.5" />

      <polyline
        points={`${ax - 8},${oy} ${ax - 8},${oy - 8} ${ax},${oy - 8}`}
        fill="none"
        stroke="#c4a8f8"
        strokeWidth="1.5"
      />

      <text x={(ox + ax) / 2} y={oy + 18} fill="#6ec4b0" fontSize="12" fontFamily="monospace" textAnchor="middle">
        a = 3
      </text>
      <text x={ax + 10} y={(oy + ay) / 2 + 4} fill="#e89878" fontSize="12" fontFamily="monospace">
        b = 4
      </text>
      <text x={(ox + ax) / 2 - 28} y={(oy + ay) / 2 - 10} fill="#9888d0" fontSize="12" fontFamily="monospace" fontWeight="bold">
        |z| = 5
      </text>

      <text x="160" y="262" fill="#c4a8f8" fontSize="12" fontFamily="monospace" textAnchor="middle">
        |z| = √(a² + b²)
      </text>
    </svg>
  )
}

const EEG_WAVE_PARAMS: Record<
  (typeof BAND_ORDER)[number],
  { freq: number; amp: number }
> = {
  delta: { freq: 0.08, amp: 22 },
  theta: { freq: 0.22, amp: 16 },
  alpha: { freq: 0.35, amp: 12 },
  beta: { freq: 0.55, amp: 8 },
  gamma: { freq: 0.95, amp: 5 },
}

const EEG_LANE_LAYOUT = (() => {
  const laneHeight = 48
  const startY = 32
  const waveX0 = 44
  const waveX1 = 268
  const steps = 72

  return BAND_ORDER.map((bandId, i) => {
    const cy = startY + i * laneHeight
    const { freq, amp } = EEG_WAVE_PARAMS[bandId]
    const pathD = Array.from({ length: steps }, (_, idx) => {
      const t = idx / (steps - 1)
      const px = waveX0 + t * (waveX1 - waveX0)
      const py = cy + Math.sin(idx * freq) * amp
      return `${idx === 0 ? 'M' : 'L'}${px},${py}`
    }).join(' ')

    return { bandId, cy, laneHeight, pathD }
  })
})()

/** 정확한 계산 vs 오답 입력 — 우세 파형 대비 */
const CORRECT_LANE_AMP: Record<(typeof BAND_ORDER)[number], number> = {
  delta: 4,
  theta: 6,
  alpha: 20,
  beta: 5,
  gamma: 7,
}

const WRONG_LANE_AMP: Record<(typeof BAND_ORDER)[number], number> = {
  delta: 11,
  theta: 12,
  alpha: 13,
  beta: 12,
  gamma: 11,
}

function buildAnimatedWavePath(
  x0: number,
  x1: number,
  cy: number,
  freq: number,
  amp: number,
  phase: number,
  steps = 48,
): string {
  return Array.from({ length: steps }, (_, idx) => {
    const t = idx / (steps - 1)
    const px = x0 + t * (x1 - x0)
    const py = cy + Math.sin(idx * freq + phase) * amp
    return `${idx === 0 ? 'M' : 'L'}${px.toFixed(1)},${py.toFixed(1)}`
  }).join(' ')
}

function GameRulesCompareDiagram() {
  const [phase, setPhase] = useState(0)

  useEffect(() => {
    let frame = 0
    const loop = (time: number) => {
      setPhase(time * 0.0025)
      frame = requestAnimationFrame(loop)
    }
    frame = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(frame)
  }, [])

  const laneHeight = 44
  const startY = 36
  const leftX0 = 28
  const leftX1 = 158
  const rightX0 = 202
  const rightX1 = 332
  const midX = 180

  return (
    <svg viewBox="0 0 360 280" className="w-full h-full" aria-label="정확한 계산과 오답 입력 파형 비교">
      <line
        x1={midX}
        y1="24"
        x2={midX}
        y2="248"
        stroke="#9888d0"
        strokeWidth="1"
        strokeDasharray="4 4"
        opacity="0.35"
      />

      <text x="93" y="18" fill="#6ec4b0" fontSize="10" fontFamily="sans-serif" textAnchor="middle" fontWeight="600">
        정확한 계산
      </text>
      <text x="267" y="18" fill="#d880a0" fontSize="10" fontFamily="sans-serif" textAnchor="middle" fontWeight="600">
        오답 입력
      </text>

      {BAND_ORDER.map((bandId, i) => {
        const cy = startY + i * laneHeight
        const meta = BAND_META[bandId]
        const { freq } = EEG_WAVE_PARAMS[bandId]
        const correctPath = buildAnimatedWavePath(
          leftX0,
          leftX1,
          cy,
          freq,
          CORRECT_LANE_AMP[bandId],
          phase,
        )
        const wrongPath = buildAnimatedWavePath(
          rightX0,
          rightX1,
          cy,
          freq,
          WRONG_LANE_AMP[bandId],
          phase + 0.4,
        )

        return (
          <g key={bandId}>
            <path d={correctPath} fill="none" stroke={meta.color} strokeWidth="2" opacity="0.92" />
            <path d={wrongPath} fill="none" stroke={meta.color} strokeWidth="2" opacity="0.55" />
          </g>
        )
      })}

      <text x="93" y="268" fill="#6ec4b0" fontSize="9" fontFamily="sans-serif" textAnchor="middle" opacity="0.9">
        우세 파형 명확
      </text>
      <text x="267" y="268" fill="#d880a0" fontSize="9" fontFamily="sans-serif" textAnchor="middle" opacity="0.9">
        판별 어려움
      </text>
    </svg>
  )
}

function EegPreviewDiagram() {
  const waveX0 = 44
  const waveX1 = 268

  return (
    <svg viewBox="0 0 360 280" className="w-full h-full" aria-label="뇌파">
      {EEG_LANE_LAYOUT.map(({ bandId, cy, laneHeight, pathD }) => {
        const meta = BAND_META[bandId]

        return (
          <g key={bandId}>
            <line
              x1={waveX0}
              y1={cy + laneHeight / 2}
              x2={waveX1}
              y2={cy + laneHeight / 2}
              stroke="#2e2848"
              strokeWidth="1"
              opacity="0.6"
            />
            <text
              x="14"
              y={cy + 5}
              fill={meta.color}
              fontSize="14"
              fontFamily="monospace"
              fontWeight="bold"
            >
              {meta.greekLetter}
            </text>
            <path d={pathD} fill="none" stroke={meta.color} strokeWidth="2" opacity="0.9" />
            <text
              x="276"
              y={cy + 4}
              fill="#9888d0"
              fontSize="9"
              fontFamily="monospace"
              opacity="0.85"
            >
              {meta.hzRange}
            </text>
          </g>
        )
      })}
    </svg>
  )
}

interface SlideContentItem {
  label: string
  desc: string
  color: string
  highlighted?: boolean
}

const slides: {
  title: string
  subtitle: string
  content: SlideContentItem[]
  Visual: () => JSX.Element
  accentColor: string
}[] = [
  {
    title: '복소평면이란?',
    subtitle: '실수축과 허수축으로 이루어진 2차원 좌표계',
    content: [
      { label: '실수부 (Real)', desc: '수평축에 표시되는 일반적인 수', color: '#6ec4b0' },
      { label: '허수부 (Imaginary)', desc: '수직축에 표시되는 i가 곱해진 수', color: '#e89878' },
      { label: '복소수 z = a + bi', desc: '실수 a와 허수 bi의 합', color: '#9888d0' },
      {
        label: '예시: z = 3 + 4i',
        desc: '실수부 3, 허수부 4인 복소수로, 복소평면 위의 점 (3, 4)에 해당합니다.',
        color: '#e89878',
      },
    ],
    Visual: ComplexPlaneDiagram,
    accentColor: '#9888d0',
  },
  {
    title: '절댓값(크기)이란?',
    subtitle: '복소수의 크기 — 원점에서의 거리',
    content: [
      { label: '|z| = √(a² + b²)', desc: '피타고라스 정리를 이용한 크기 계산', color: '#6ec4b0' },
      {
        label: '거리의 의미',
        desc: '복소수 z의 절댓값은 원점에서 점 z까지의 거리입니다.',
        color: '#9888d0',
      },
      {
        label: '계산 예시',
        desc: '|3 + 4i| = √(3² + 4²) = √(9 + 16) = √25 = 5',
        color: '#e89878',
      },
    ],
    Visual: MagnitudeDiagram,
    accentColor: '#6ec4b0',
  },
  {
    title: '5가지 뇌파 대역',
    subtitle: '각 주파수 대역이 나타내는 뇌의 상태',
    content: [
      { label: 'δ 델타 (0.5–4 Hz)', desc: '깊은 수면 상태', color: '#6ec4b0' },
      { label: 'θ 세타 (4–8 Hz)', desc: '졸음, 명상, 창의적 상태', color: '#9888d0' },
      { label: 'α 알파 (8–13 Hz)', desc: '이완된 각성 상태', color: '#e89878' },
      { label: 'β 베타 (13–30 Hz)', desc: '집중, 사고, 문제 해결', color: '#70b8d8' },
      { label: 'γ 감마 (30+ Hz)', desc: '고도 집중, 인식 처리', color: '#d880a0' },
    ],
    Visual: EegPreviewDiagram,
    accentColor: '#d880a0',
  },
  {
    title: '계산이 뇌파를 바꾼다',
    subtitle: '당신의 연산 결과가 곧 분석 결과입니다',
    content: [
      {
        label: '정답을 입력하면',
        desc: '복소수 연산 결과가 올바르게 적용되어 각 주파수 성분이 정확히 분리됩니다. 최종 파형에서 우세한 뇌파를 명확히 구분할 수 있습니다.',
        color: '#6ec4b0',
      },
      {
        label: '오답을 입력하면',
        desc: '틀린 값이 그대로 신호에 반영되어 주파수 분리가 왜곡됩니다. 어떤 뇌파가 우세한지 판단하기 어려워지고, 오진단으로 이어질 수 있습니다.',
        color: '#d880a0',
      },
      {
        label: '뒤로 가기',
        desc: '각 단계에서 뒤로 돌아가 다시 계산할 수 있습니다. 단, 이미 왜곡된 파형은 다시 올바른 값을 입력해야 복원됩니다.',
        color: '#9888d0',
      },
      {
        label: '계산 복습 팁',
        desc: '복소수 계산에 자신이 없다면 튜토리얼 슬라이드 1~2를 다시 확인하세요. 정확한 계산이 정확한 진단을 만듭니다.',
        color: '#8b68d4',
        highlighted: true,
      },
    ],
    Visual: GameRulesCompareDiagram,
    accentColor: '#8b68d4',
  },
]

export default function TutorialScreen({ onNavigate, game }: Props) {
  const { play } = useSound()
  const [current, setCurrent] = useState(0)

  const prev = () => {
    play('click')
    setCurrent((c) => Math.max(0, c - 1))
  }
  const next = () => {
    play('click')
    if (current < slides.length - 1) setCurrent((c) => c + 1)
    else {
      game.startGame()
      play('stage')
      onNavigate('game')
    }
  }
  const goToSlide = (index: number) => {
    play('click')
    setCurrent(index)
  }

  const slide = slides[current]
  const Visual = slide.Visual

  return (
    <div className="h-svh max-h-svh flex flex-col overflow-hidden">
      <div className={`flex shrink-0 items-center justify-between px-4 md:px-8 py-4 md:py-5 pr-4 md:pr-28 ${shellHeader}`}>
        <div className="flex items-center gap-3">
          <span className="text-sm font-semibold text-[#8b68d4]">설명</span>
          <div className="flex gap-1.5">
            {slides.map((s, i) => (
              <button
                key={i}
                onClick={() => goToSlide(i)}
                className="h-2 rounded-full transition-all duration-300"
                style={{
                  width: i === current ? '24px' : '8px',
                  backgroundColor: i === current ? s.accentColor : '#dcd0ff',
                }}
              />
            ))}
          </div>
        </div>
        <button
          onClick={() => {
            play('click')
            game.startGame()
            play('stage')
            onNavigate('game')
          }}
          className={`flex items-center gap-1.5 text-sm transition-colors ${textMuted} hover:opacity-80`}
        >
          <X className="w-4 h-4" />
          건너뛰기
        </button>
      </div>

      <div className="flex-1 min-h-0 overflow-y-auto flex flex-col lg:flex-row gap-6 lg:gap-8 px-4 md:px-8 py-6 md:py-10 max-w-6xl mx-auto w-full">
        <AnimatePresence mode="wait">
          <motion.div
            key={current}
            className="flex-1 flex flex-col gap-5 lg:gap-8"
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -24 }}
            transition={{ duration: 0.32 }}
          >
            <div className="flex flex-col gap-2">
              <span
                className="text-xs font-semibold tracking-widest uppercase"
                style={{ color: slide.accentColor }}
              >
                슬라이드 {current + 1} / {slides.length}
              </span>
              <h2 className={`text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight ${textTitle}`}>{slide.title}</h2>
              <p className={`text-base lg:text-lg opacity-80 ${textBody}`}>{slide.subtitle}</p>
            </div>

            <div className="flex flex-col gap-3">
              {slide.content.map((item, i) => (
                <motion.div
                  key={i}
                  className={`flex items-start gap-4 rounded-xl px-5 py-4 shadow-sm border ${
                    item.highlighted ? cardHighlight : cardSurface
                  }`}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.07 }}
                >
                  <div className="w-3 h-3 rounded-full mt-1.5 shrink-0" style={{ backgroundColor: item.color }} />
                  <div className="flex flex-col gap-0.5">
                    <span className={`font-semibold font-mono text-sm ${textTitle}`}>{item.label}</span>
                    <span className={`text-sm opacity-80 ${textBody}`}>{item.desc}</span>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </AnimatePresence>

        <AnimatePresence mode="wait">
          <motion.div
            key={`v${current}`}
            className="lg:w-80 xl:w-96 h-56 sm:h-64 lg:h-80 shrink-0 rounded-2xl bg-[#16121e] border border-[#2e2848] p-4 shadow-xl"
            style={{ boxShadow: `0 8px 32px ${slide.accentColor}22` }}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
          >
            <Visual />
          </motion.div>
        </AnimatePresence>
      </div>

      <div className={`flex shrink-0 items-center justify-between px-4 md:px-8 py-4 md:py-6 ${shellFooter}`}>
        <button
          onClick={prev}
          disabled={current === 0}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-medium text-sm disabled:opacity-30 transition-colors ${btnGhost}`}
        >
          <ChevronLeft className="w-4 h-4" />
          이전
        </button>

        <button
          onClick={next}
          className="flex items-center gap-2 px-6 py-2.5 rounded-xl text-white font-semibold text-sm transition-colors shadow-md"
          style={{
            backgroundColor: slide.accentColor,
            boxShadow: `0 4px 14px ${slide.accentColor}40`,
          }}
        >
          {current < slides.length - 1 ? '다음' : '게임 시작'}
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  )
}
