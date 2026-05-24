import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { useIsMobile } from '../lib/useIsMobile'
import { playSound, resumeAudioContext, type SoundId } from './soundEngine'

interface SoundContextValue {
  enabled: boolean
  toggleSound: () => void
  play: (id: SoundId) => void
}

const SoundContext = createContext<SoundContextValue | null>(null)

function readEnabled(): boolean {
  const stored = localStorage.getItem('soundEnabled')
  if (stored === 'false') return false
  if (stored === 'true') return true
  return true
}

export function SoundProvider({ children }: { children: ReactNode }) {
  const [enabled, setEnabled] = useState(readEnabled)
  const isMobile = useIsMobile()
  const effectiveEnabled = isMobile ? true : enabled
  const unlockedRef = useRef(false)

  useEffect(() => {
    if (!isMobile) {
      localStorage.setItem('soundEnabled', String(enabled))
    }
  }, [enabled, isMobile])

  useEffect(() => {
    const unlock = () => {
      if (unlockedRef.current) return
      unlockedRef.current = true
      void resumeAudioContext()
    }
    window.addEventListener('pointerdown', unlock, { once: true })
    window.addEventListener('keydown', unlock, { once: true })
    return () => {
      window.removeEventListener('pointerdown', unlock)
      window.removeEventListener('keydown', unlock)
    }
  }, [])

  const play = useCallback(
    (id: SoundId) => {
      if (!effectiveEnabled) return
      void resumeAudioContext().then(() => playSound(id))
    },
    [effectiveEnabled],
  )

  const toggleSound = useCallback(() => {
    setEnabled((v) => !v)
  }, [])

  const value = useMemo(
    () => ({ enabled: effectiveEnabled, toggleSound, play }),
    [effectiveEnabled, toggleSound, play],
  )

  return <SoundContext.Provider value={value}>{children}</SoundContext.Provider>
}

export function useSound() {
  const ctx = useContext(SoundContext)
  if (!ctx) throw new Error('useSound must be used within SoundProvider')
  return ctx
}
