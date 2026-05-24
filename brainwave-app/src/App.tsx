import { useCallback, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import type { Screen } from './types'
import HomeScreen from './screens/HomeScreen'
import TutorialScreen from './screens/TutorialScreen'
import GameScreen from './screens/GameScreen'
import ResultScreen from './screens/ResultScreen'
import ThemeToggle from './components/ThemeToggle'
import SoundToggle from './components/SoundToggle'
import { ThemeProvider } from './theme/ThemeProvider'
import { SoundProvider, useSound } from './audio'
import { useGame } from './game'

function AppContent() {
  const [screen, setScreen] = useState<Screen>('home')
  const game = useGame()
  const { play } = useSound()

  const onNavigate = useCallback(
    (next: Screen) => {
      if (next !== screen) play('transition')
      setScreen(next)
    },
    [screen, play],
  )

  return (
    <>
      <ThemeToggle />
      <SoundToggle />
      <AnimatePresence mode="wait">
        <motion.div
          key={screen}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0, transition: { duration: 0.35 } }}
          exit={{ opacity: 0, y: -8, transition: { duration: 0.2 } }}
          className="flex-1 flex flex-col min-h-0 overflow-hidden"
        >
          {screen === 'home' && <HomeScreen onNavigate={onNavigate} game={game} />}
          {screen === 'tutorial' && <TutorialScreen onNavigate={onNavigate} game={game} />}
          {screen === 'game' && <GameScreen onNavigate={onNavigate} game={game} />}
          {screen === 'result' && <ResultScreen onNavigate={onNavigate} game={game} />}
        </motion.div>
      </AnimatePresence>
    </>
  )
}

export default function App() {
  return (
    <ThemeProvider>
      <SoundProvider>
        <AppContent />
      </SoundProvider>
    </ThemeProvider>
  )
}
