import {
  createContext,
  useCallback,
  useContext,
  useLayoutEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { getIsMobileViewport, useIsMobile } from '../lib/useIsMobile'

export type Theme = 'light' | 'dark'

interface ThemeContextValue {
  theme: Theme
  setTheme: (theme: Theme) => void
  toggleTheme: () => void
}

const ThemeContext = createContext<ThemeContextValue | null>(null)

function getInitialTheme(): Theme {
  if (getIsMobileViewport()) return 'light'
  const stored = localStorage.getItem('theme')
  if (stored === 'light' || stored === 'dark') return stored
  return 'light'
}

function applyDocumentTheme(theme: Theme, isMobile: boolean) {
  const root = document.documentElement
  const useDark = !isMobile && theme === 'dark'
  root.classList.remove('dark')
  if (useDark) root.classList.add('dark')
  root.style.colorScheme = useDark ? 'dark' : 'light'
  if (isMobile) {
    root.dataset.mobile = 'true'
    root.dataset.theme = 'light'
    try {
      localStorage.setItem('theme', 'light')
    } catch {
      /* ignore */
    }
  } else {
    delete root.dataset.mobile
    delete root.dataset.theme
  }
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<Theme>(() => getInitialTheme())
  const isMobile = useIsMobile()
  const effectiveTheme: Theme = isMobile ? 'light' : theme

  useLayoutEffect(() => {
    applyDocumentTheme(theme, isMobile)
    if (!isMobile) {
      localStorage.setItem('theme', theme)
    }
  }, [theme, isMobile])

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
