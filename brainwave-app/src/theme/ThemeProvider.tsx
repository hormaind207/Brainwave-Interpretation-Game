import {
  createContext,
  useCallback,
  useContext,
  useLayoutEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { MOBILE_MEDIA_QUERY, useIsMobile } from '../lib/useIsMobile'

export type Theme = 'light' | 'dark'

interface ThemeContextValue {
  theme: Theme
  setTheme: (theme: Theme) => void
  toggleTheme: () => void
}

const ThemeContext = createContext<ThemeContextValue | null>(null)

function getInitialTheme(): Theme {
  const stored = localStorage.getItem('theme')
  if (stored === 'light' || stored === 'dark') return stored
  return 'light'
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<Theme>(() => getInitialTheme())
  const isMobile = useIsMobile()
  const effectiveTheme: Theme = isMobile ? 'light' : theme

  useLayoutEffect(() => {
    document.documentElement.classList.toggle('dark', effectiveTheme === 'dark')
    if (!isMobile) {
      localStorage.setItem('theme', theme)
    }
  }, [effectiveTheme, theme, isMobile])

  useLayoutEffect(() => {
    const mq = window.matchMedia(MOBILE_MEDIA_QUERY)
    const onChange = () => {
      const mobile = mq.matches
      document.documentElement.classList.toggle('dark', !mobile && theme === 'dark')
    }
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [theme])

  const setTheme = useCallback((next: Theme) => {
    setThemeState(next)
  }, [])

  const toggleTheme = useCallback(() => {
    setThemeState((t) => (t === 'dark' ? 'light' : 'dark'))
  }, [])

  const value = useMemo(
    () => ({ theme: effectiveTheme, setTheme, toggleTheme }),
    [effectiveTheme, setTheme, toggleTheme],
  )

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}

export function useTheme() {
  const ctx = useContext(ThemeContext)
  if (!ctx) throw new Error('useTheme must be used within ThemeProvider')
  return ctx
}
