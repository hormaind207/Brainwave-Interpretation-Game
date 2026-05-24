import { useEffect, useRef } from 'react'
import type { Patient, BandId } from './types'
import { BAND_ORDER, BAND_META } from './patient'
import { magnitude } from './validation'

interface UseWaveformProps {
  canvasRef: React.RefObject<HTMLCanvasElement | null>
  patient: Patient
  currentStage: number
  /** Stage 5/결과: 플레이어가 Stage 4에 입력한 |z| (없으면 patient.bands 기준) */
  displayMagnitudes?: Record<BandId, number> | null
}

const FREQ_MAP: Record<BandId, number> = {
  delta: 1.5,
  theta: 3,
  alpha: 5,
  beta: 8,
  gamma: 13,
}

const PHASE_SEED: Record<BandId, number> = {
  delta: 0.0,
  theta: 0.9,
  alpha: 1.8,
  beta: 2.7,
  gamma: 3.6,
}

const REF_MAG = 25
const AMP_LERP_MS = 600
const SEP_LERP_MS = 700
const SEPARATION_MS = 800
const SEPARATED_ALPHA = 0.9

/** 스테이지별 분리 목표 (점진적으로 벌어짐) */
function separationTargetForStage(stage: number): number {
  if (stage <= 1) return 0
  if (stage === 2) return 0.18
  if (stage === 3) return 0.38
  if (stage === 4) return 0.58
  return 1.0
}

function hexToRgb(hex: string) {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex)
  return result
    ? {
        r: parseInt(result[1], 16),
        g: parseInt(result[2], 16),
        b: parseInt(result[3], 16),
      }
    : { r: 0, g: 0, b: 0 }
}

function lerp(start: number, end: number, t: number) {
  return start * (1 - t) + end * t
}

function clamp01(t: number) {
  return Math.max(0, Math.min(1, t))
}

function magsFromPatient(patient: Patient): Record<BandId, number> {
  return BAND_ORDER.reduce(
    (acc, id) => {
      acc[id] = magnitude(patient.bands[id])
      return acc
    },
    {} as Record<BandId, number>,
  )
}

/**
 * Stage 1~4: Tangled (점진 분리) / Stage 5: 완전 분리
 * 진폭: displayMagnitudes 우선, 없으면 patient.bands |z|
 */
export function useWaveform({
  canvasRef,
  patient,
  currentStage,
  displayMagnitudes = null,
}: UseWaveformProps) {
  const initialMags = magsFromPatient(patient)
  const displayMagsRef = useRef<Record<BandId, number>>(initialMags)
  const targetMagsRef = useRef<Record<BandId, number>>({ ...initialMags })
  const magLerpFromRef = useRef<Record<BandId, number>>({ ...initialMags })
  const magLerpStartRef = useRef(0)
  const separationDisplayRef = useRef(0)
  const separationTargetRef = useRef(separationTargetForStage(currentStage))
  const separationLerpStartRef = useRef(0)

  const separationBoostStartRef = useRef<number | null>(null)
  const prevStageRef = useRef(currentStage)
  const patientKeyRef = useRef('')
  const displayMagsKeyRef = useRef('')

  useEffect(() => {
    const key = JSON.stringify(patient.bands)
    const dmKey = displayMagnitudes ? JSON.stringify(displayMagnitudes) : ''
    const sourceMags = displayMagnitudes ?? magsFromPatient(patient)

    if (key !== patientKeyRef.current || dmKey !== displayMagsKeyRef.current) {
      patientKeyRef.current = key
      displayMagsKeyRef.current = dmKey
      magLerpFromRef.current = { ...displayMagsRef.current }
      targetMagsRef.current = { ...sourceMags }
      magLerpStartRef.current = performance.now()
    }
  }, [patient, displayMagnitudes])

  useEffect(() => {
    separationTargetRef.current = separationTargetForStage(currentStage)
    separationLerpStartRef.current = performance.now()

    if (currentStage === 5 && prevStageRef.current !== 5) {
      separationBoostStartRef.current = performance.now()
    } else if (currentStage !== 5) {
      separationBoostStartRef.current = null
    }
    prevStageRef.current = currentStage
  }, [currentStage])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let animationId: number
    const animStartTime = performance.now()
    if (magLerpStartRef.current === 0) {
      magLerpStartRef.current = animStartTime
      separationLerpStartRef.current = animStartTime
    }

    const resize = () => {
      const rect = canvas.parentElement?.getBoundingClientRect()
      if (rect) {
        canvas.width = rect.width * 2
        canvas.height = rect.height * 2
        canvas.style.width = `${rect.width}px`
        canvas.style.height = `${rect.height}px`
      }
    }

    resize()
    window.addEventListener('resize', resize)

    const bandColorsRgb = Object.fromEntries(
      BAND_ORDER.map((id) => [id, hexToRgb(BAND_META[id].color)]),
    ) as Record<BandId, { r: number; g: number; b: number }>

    const render = (time: number) => {
      const elapsed = (time - animStartTime) * 0.001

      const magT = clamp01((time - magLerpStartRef.current) / AMP_LERP_MS)
      for (const id of BAND_ORDER) {
        displayMagsRef.current[id] = lerp(
          magLerpFromRef.current[id],
          targetMagsRef.current[id],
          magT,
        )
      }

      const sepStageT = clamp01((time - separationLerpStartRef.current) / SEP_LERP_MS)
      let separationProgress = lerp(
        separationDisplayRef.current,
        separationTargetRef.current,
        sepStageT,
      )

      if (currentStage === 5 && separationBoostStartRef.current !== null) {
        const boost = clamp01((time - separationBoostStartRef.current) / SEPARATION_MS)
        separationProgress = Math.max(separationProgress, boost)
      }
      separationDisplayRef.current = separationProgress

      const width = canvas.width
      const height = canvas.height
      ctx.clearRect(0, 0, width, height)

      const centerY = height / 2
      const laneHeight = height / 5
      const tangledScale = (height * 0.38) / REF_MAG
      const separatedScale = (laneHeight * 0.38) / REF_MAG

      ctx.lineJoin = 'round'
      ctx.globalCompositeOperation =
        separationProgress < 0.25 ? 'screen' : 'source-over'

      if (separationProgress < 0.95) {
        ctx.beginPath()
        ctx.lineWidth = 1.5
        ctx.strokeStyle = 'rgba(196,168,248,0.2)'
        ctx.moveTo(0, centerY)
        ctx.lineTo(width, centerY)
        ctx.stroke()
      }

      BAND_ORDER.forEach((bandId, i) => {
        const complex = patient.bands[bandId]
        const mag = displayMagsRef.current[bandId]
        const phaseOffset = Math.atan2(complex.im, complex.re) + PHASE_SEED[bandId]
        const freq = FREQ_MAP[bandId]
        const laneCenterY = laneHeight * i + laneHeight / 2

        ctx.beginPath()
        ctx.lineWidth = lerp(2.5, 3, separationProgress)

        for (let x = 0; x < width; x += 4) {
          const t = elapsed * 0.35 + x * 0.0012
          const wave = Math.sin(freq * Math.PI * 2 * t + phaseOffset)

          const yTangled = centerY - mag * tangledScale * wave
          const ySeparated = laneCenterY - mag * separatedScale * wave
          const y = lerp(yTangled, ySeparated, separationProgress)

          if (x === 0) ctx.moveTo(x, y)
          else ctx.lineTo(x, y)
        }

        const color = bandColorsRgb[bandId]
        const alpha = lerp(0.72, SEPARATED_ALPHA, separationProgress)
        ctx.strokeStyle = `rgba(${color.r}, ${color.g}, ${color.b}, ${alpha})`
        ctx.stroke()

        if (separationProgress > 0.55) {
          const labelAlpha = clamp01((separationProgress - 0.55) / 0.45)
          ctx.fillStyle = `rgba(${color.r}, ${color.g}, ${color.b}, ${labelAlpha})`
          ctx.font = 'bold 24px monospace'
          ctx.fillText(BAND_META[bandId].label, 30, laneCenterY - laneHeight * 0.28)
          ctx.font = '20px monospace'
          ctx.fillText(`|z| = ${Math.round(mag)}`, 30, laneCenterY - laneHeight * 0.12)
        }
      })

      animationId = requestAnimationFrame(render)
    }

    animationId = requestAnimationFrame(render)

    return () => {
      cancelAnimationFrame(animationId)
      window.removeEventListener('resize', resize)
    }
  }, [canvasRef, patient, currentStage, displayMagnitudes])
}
