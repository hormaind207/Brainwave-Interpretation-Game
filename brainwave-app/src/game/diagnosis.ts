import type { BandId, Complex, DiagnosisResult } from './types'
import { BAND_ORDER, getDiagnosisId } from './patient'
import { magnitude } from './validation'

/** 복소수 밴드 값에서 진단 */
export function diagnose(bands: Record<BandId, Complex>): DiagnosisResult {
  const magnitudes = BAND_ORDER.map((bandId) => ({
    bandId,
    magnitude: magnitude(bands[bandId]),
  }))
  return buildDiagnosisFromMagnitudes(magnitudes)
}

function buildDiagnosisFromMagnitudes(
  magnitudes: { bandId: BandId; magnitude: number }[],
): DiagnosisResult {
  let dominantBand: BandId = magnitudes[0].bandId
  let maxMag = magnitudes[0].magnitude

  for (const item of magnitudes) {
    if (item.magnitude > maxMag) {
      maxMag = item.magnitude
      dominantBand = item.bandId
    }
  }

  return {
    magnitudes,
    dominantBand,
    correctDiagnosis: getDiagnosisId(dominantBand),
    playerChoice: null,
    isCorrect: false,
  }
}
