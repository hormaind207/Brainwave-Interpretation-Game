// ─────────────────────────────────────────────
// 고정 환자 데이터 및 밴드 메타데이터
// ─────────────────────────────────────────────

import type { BandId, BandInfo, Patient } from './types'

/** 뇌파 5개 대역의 순서 (UI·계산에서 일관된 순서 보장) */
export const BAND_ORDER: BandId[] = ['delta', 'theta', 'alpha', 'beta', 'gamma']

/**
 * 밴드 메타데이터 — 각 대역의 이름, 주파수 범위, 뇌 상태, UI 색상
 * diagnosisId는 GameScreen의 DIAGNOSES 배열과 매핑됨
 */
export const BAND_META: Record<BandId, BandInfo> = {
  delta: {
    id: 'delta',
    label: 'δ 델타',
    greekLetter: 'δ',
    hzRange: '0.5–4 Hz',
    brainState: '깊은 수면',
    diagnosisId: '수면 직전',
    color: '#6ec4b0',
  },
  theta: {
    id: 'theta',
    label: 'θ 세타',
    greekLetter: 'θ',
    hzRange: '4–8 Hz',
    brainState: '졸음·명상',
    diagnosisId: '정상 각성',
    color: '#9888d0',
  },
  alpha: {
    id: 'alpha',
    label: 'α 알파',
    greekLetter: 'α',
    hzRange: '8–13 Hz',
    brainState: '이완된 각성',
    diagnosisId: '이완 집중',
    color: '#e89878',
  },
  beta: {
    id: 'beta',
    label: 'β 베타',
    greekLetter: 'β',
    hzRange: '13–30 Hz',
    brainState: '집중·사고',
    diagnosisId: '고도 집중',
    color: '#70b8d8',
  },
  gamma: {
    id: 'gamma',
    label: 'γ 감마',
    greekLetter: 'γ',
    hzRange: '30+ Hz',
    brainState: '고도 인지',
    diagnosisId: '스트레스',
    color: '#d880a0',
  },
}

/**
 * 고정 환자 "환자 A"
 *
 * 설계 의도:
 *   - 초기 |z| 분포: δ=5, θ=13, α≈8.1, β=5, γ≈24.8
 *     → γ가 가장 커 보이지만 실제로는 노이즈가 섞인 것
 *   - Stage 1(덧셈) → α가 7+4i에서 15+20i로 증가 (|z|=25)
 *   - Stage 2(뺄셈) → γ가 16+19i에서 9+12i로 감소 (노이즈 제거)
 *   - Stage 3(실수배) → β가 4+3i에서 8+6i로 증폭
 *   - 최종 |z|: δ=5, θ=13, α=25, β=10, γ=15
 *     → α가 우세 → 정답: "이완 집중"
 *
 * 모든 최종값은 피타고라스 트리플이므로 |z|가 정수
 */
export const PATIENT_A: Patient = {
  name: '환자 A',
  bands: {
    delta: { re: 3, im: 4 },    // |z|=5,   변경 없음
    theta: { re: 5, im: 12 },   // |z|=13,  변경 없음
    alpha: { re: 5, im: 12 },   // |z|=13,  Stage 1에서 15+20i로 변경
    beta:  { re: 4, im: 3 },    // |z|=5,   Stage 3에서 8+6i로 변경
    gamma: { re: 12, im: 16 },  // |z|=20,  Stage 2에서 9+12i로 변경
  },
}

/**
 * 밴드ID로부터 해당 밴드가 우세할 때의 진단명을 반환
 * (diagnosis.ts에서도 사용)
 */
export function getDiagnosisId(bandId: BandId): string {
  return BAND_META[bandId].diagnosisId
}
