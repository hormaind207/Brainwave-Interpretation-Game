import { Moon, Sun } from 'lucide-react'
import { useSound } from '../audio'
import { useTheme } from '../theme/ThemeProvider'

export default function ThemeToggle() {
  const { theme, toggleTheme } = useTheme()
  const { play } = useSound()
  const isDark = theme === 'dark'

  return (
    <button
      type="button"
      onClick={() => {
        play('click')
        toggleTheme()
      }}
      aria-label={isDark ? '라이트 모드로 전환' : '다크 모드로 전환'}
      className="hidden md:flex fixed top-4 right-4 z-50 items-center gap-2 px-3 py-2 rounded-xl border border-[#ede5f8] dark:border-[#3d3558] bg-white/85 dark:bg-[#1a1625]/90 text-[#6d5a8a] dark:text-[#c4b5dc] text-xs font-semibold shadow-md backdrop-blur-sm hover:bg-[#f4f0ff] dark:hover:bg-[#2a2438] transition-colors"
    >
      {isDark ? <Sun className="w-4 h-4 text-[#e8c878]" /> : <Moon className="w-4 h-4 text-[#8b68d4]" />}
      {isDark ? '라이트' : '다크'}
    </button>
  )
}
