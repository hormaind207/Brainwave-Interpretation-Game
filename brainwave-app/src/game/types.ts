// ─────────────────────────────────────────────
// 게임 데이터 레이어 — 타입 정의
// ─────────────────────────────────────────────

/** 복소수 a + bi */
export interface Complex {
  re: number // 실수부
  im: number // 허수부
}

/** 뇌파 대역 식별자 (5종) */
export type BandId = 'delta' | 'theta' | 'alpha' | 'beta' | 'gamma'

/** 뇌파 대역의 고정 메타데이터 */
export interface BandInfo {
  id: BandId
  label: string       // 'δ 델타'
  greekLetter: string  // 'δ'
  hzRange: string      // '0.5–4 Hz'
  brainState: string   // '깊은 수면' — 이 대역이 우세할 때의 뇌 상태
  diagnosisId: string  // UI의 진단 버튼과 매핑되는 ID
  color: string        // UI 색상 코드
}

/** 환자 데이터 — 5개 밴드의 복소수 값 집합 */
export interface Patient {
  name: string
  bands: Record<BandId, Complex>
}

// ─── 연산 / 문제 관련 ───

/** 복소수 연산 유형 */
export type OperationType =
  | 'addition'
  | 'subtraction'
  | 'scalar_multiplication'
  | 'absolute_value'

/** Stage 1~3 문제: 결과가 복소수인 연산 */
export interface ComplexProblem {
  stage: 1 | 2 | 3
  operation: Exclude<OperationType, 'absolute_value'>
  targetBand: BandId              // 이 연산이 영향을 주는 밴드
  operandA: Complex               // 첫 번째 피연산자
  operandB?: Complex              // 두 번째 피연산자 (덧셈/뺄셈용)
  scalar?: number                 // 스칼라 계수 (실수배용)
  correctAnswer: Complex          // 정답 복소수
  description: string             // 문제 설명 텍스트 (한국어)
}

/** Stage 4 문제: 5개 밴드의 절댓값을 모두 계산 */
export interface AbsoluteValueProblem {
  stage: 4
  operation: 'absolute_value'
  bands: AbsoluteValueEntry[]
  description: string
}

/** 절댓값 문제의 개별 항목 */
export interface AbsoluteValueEntry {
  bandId: BandId
  value: Complex                  // 해당 밴드의 현재 복소수 값
  correctAnswer: number           // |z| 정답 (정수)
}

/** 스테이지 문제 통합 타입 */
export type StageProblem = ComplexProblem | AbsoluteValueProblem

// ─── 답변 / 점수 관련 ───

/** 플레이어의 스테이지별 답변 기록 */
export interface StageAnswer {
  stage: number
  isCorrect: boolean
  playerAnswer: Complex | string[] // 복소수(1~3) 또는 √ 입력 문자열 배열(4)
  pointsEarned: number
}

/** 점수 배분 상수 */
export const POINTS_PER_STAGE = 20
export const MAX_SCORE = 100

// ─── 진단 관련 ───

/** 진단 결과 */
export interface DiagnosisResult {
  /** 각 밴드의 최종 |z| 값 */
  magnitudes: { bandId: BandId; magnitude: number }[]
  /** 가장 큰 |z|를 가진 밴드 */
  dominantBand: BandId
  /** 우세 밴드에 매핑된 정답 진단명 */
  correctDiagnosis: string
  /** 플레이어가 선택한 진단 (선택 전이면 null) */
  playerChoice: string | null
  /** 정답 여부 */
  isCorrect: boolean
}

// ─── 게임 전체 상태 ───

/** 게임의 전체 상태를 나타내는 인터페이스 */
export interface GameState {
  /** 현재 스테이지 (1~4: 연산, 5: 진단) */
  currentStage: 1 | 2 | 3 | 4 | 5
  /** 환자 데이터 (밴드 값이 스테이지마다 갱신됨) */
  patient: Patient
  /** 4개 스테이지의 문제 목록 */
  problems: StageProblem[]
  /** 플레이어의 답변 기록 */
  answers: StageAnswer[]
  /** 누적 점수 (0~100) */
  score: number
  /** 최종 진단 결과 (Stage 4 완료 후 설정) */
  diagnosisResult: DiagnosisResult | null
  /** 스테이지 시작 시점의 patient 스냅샷 (뒤로가기용) */
  bandSnapshots: Patient[]
  /** Stage 4 제출 시 플레이어가 입력한 |z| (최종 판별·파형용) */
  playerReportedMagnitudes: Record<BandId, number> | null
}
