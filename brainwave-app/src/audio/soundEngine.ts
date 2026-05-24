export type SoundId =
  | 'click'
  | 'transition'
  | 'submit'
  | 'correct'
  | 'wrong'
  | 'stage'
  | 'success'
  | 'fail'

let audioCtx: AudioContext | null = null
let masterGain: GainNode | null = null

const MASTER_VOLUME = 0.32

function getContext(): AudioContext {
  if (!audioCtx) {
    audioCtx = new AudioContext()
    masterGain = audioCtx.createGain()
    masterGain.gain.value = MASTER_VOLUME
    masterGain.connect(audioCtx.destination)
  }
  return audioCtx
}

export async function resumeAudioContext(): Promise<void> {
  const ctx = getContext()
  if (ctx.state === 'suspended') await ctx.resume()
}

function playTone(
  frequency: number,
  duration: number,
  options: {
    type?: OscillatorType
    gain?: number
    delay?: number
    detune?: number
  } = {},
): void {
  const ctx = getContext()
  const gainNode = ctx.createGain()
  const osc = ctx.createOscillator()

  const { type = 'sine', gain = 0.14, delay = 0, detune = 0 } = options
  const start = ctx.currentTime + delay

  osc.type = type
  osc.frequency.value = frequency
  osc.detune.value = detune

  gainNode.gain.setValueAtTime(0.0001, start)
  gainNode.gain.exponentialRampToValueAtTime(gain, start + 0.012)
  gainNode.gain.exponentialRampToValueAtTime(0.0001, start + duration)

  osc.connect(gainNode)
  gainNode.connect(masterGain!)
  osc.start(start)
  osc.stop(start + duration + 0.04)
}

function playChord(notes: number[], duration: number, spacing: number, gain = 0.1): void {
  notes.forEach((freq, i) => {
    playTone(freq, duration, { gain, delay: i * spacing })
  })
}

export function playSound(id: SoundId): void {
  try {
    switch (id) {
      case 'click':
        playTone(880, 0.05, { gain: 0.1 })
        break
      case 'transition':
        playTone(330, 0.08, { gain: 0.09 })
        playTone(494, 0.1, { gain: 0.1, delay: 0.06 })
        playTone(660, 0.12, { gain: 0.08, delay: 0.14 })
        break
      case 'submit':
        playTone(620, 0.07, { gain: 0.11 })
        playTone(740, 0.09, { gain: 0.1, delay: 0.05 })
        break
      case 'correct':
        playChord([523.25, 659.25, 783.99], 0.14, 0.07, 0.11)
        playTone(1046.5, 0.16, { gain: 0.09, delay: 0.22 })
        break
      case 'wrong':
        playTone(196, 0.18, { type: 'sawtooth', gain: 0.07 })
        playTone(165, 0.22, { type: 'triangle', gain: 0.08, delay: 0.1 })
        break
      case 'stage':
        playTone(440, 0.09, { gain: 0.1 })
        playTone(554.37, 0.1, { gain: 0.1, delay: 0.08 })
        playTone(659.25, 0.12, { gain: 0.09, delay: 0.16 })
        break
      case 'success':
        playChord([523.25, 659.25, 783.99, 987.77], 0.16, 0.06, 0.1)
        playTone(1318.51, 0.2, { gain: 0.08, delay: 0.28 })
        break
      case 'fail':
        playTone(311, 0.14, { type: 'triangle', gain: 0.09 })
        playTone(247, 0.18, { type: 'triangle', gain: 0.08, delay: 0.12 })
        playTone(196, 0.22, { type: 'sawtooth', gain: 0.06, delay: 0.24 })
        break
      default:
        break
    }
  } catch {
    // 오디오 미지원 환경 무시
  }
}
